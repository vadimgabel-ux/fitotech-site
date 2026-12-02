/**
 * POST /api/checkout
 *
 * Validates the cart + address, computes VAT, stores a pending order, then
 * creates a Revolut Merchant order and returns { orderId, redirectUrl }.
 * The browser redirects the customer to Revolut's hosted checkout.
 *
 * Prices are NEVER taken from the request — only the SKU and quantity are,
 * and the price is looked up server-side in the catalog.
 */
import type { APIRoute } from 'astro';
import { checkRateLimit, parseFormJson } from '../../lib/email';
import {
  findCartridge,
  cartridgeName,
  PRICE_CENTS,
  MIN_UNITS,
  MAX_UNITS,
  MAX_PER_VARIETY,
  M30_SKU,
  M30_PRICE_CENTS,
  M30_T,
} from '../../lib/cartridge-catalog';
import { EU_COUNTRIES, isEUCountry, splitGrossForLU } from '../../lib/vat';
import { shippingQuote, isBlocked } from '../../lib/shipping';
import { pushOrder } from '../../lib/crm';
import { resolveDevice, pushDeviceOrder, isDeviceRef } from '../../lib/fitoapp';
import {
  insertOrder,
  insertItems,
  newOrderId,
  updateOrderStatus,
  getOrder,
  getOrderItems,
} from '../../lib/db';
import { createOrder as createRevolutOrder, isConfigured as revolutConfigured } from '../../lib/revolut';

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  try {
    if (!checkRateLimit(clientAddress ?? 'unknown')) {
      return json({ error: 'Too many requests, please try again in a minute.' }, 429);
    }

    const body = await parseFormJson(request);

    // Honeypot — bots fill this hidden field; humans don't
    if (typeof body._gotcha === 'string' && body._gotcha.length > 0) {
      return json({ ok: true });
    }

    if (!revolutConfigured()) {
      return json(
        { error: 'Card payment is not switched on yet. Please contact us at i@fitotech.lu.' },
        503,
      );
    }

    // ── Cart ──────────────────────────────────────────────────────────────
    const rawCart = Array.isArray(body.cart) ? body.cart : [];
    const items: {
      sku: string;
      name: string;
      quantity: number;
      unitPriceCents: number;
      totalPriceCents: number;
    }[] = [];

    const lang0 = (str(body.lang) || 'en') as 'en' | 'de' | 'fr' | 'nl';

    let totalUnits = 0;
    let modules = 0;
    for (const entry of rawCart) {
      const sku = typeof entry?.sku === 'string' ? entry.sku : '';
      const qty = Math.max(0, Math.floor(Number(entry?.quantity) || 0));
      if (qty === 0) continue;

      // The module itself
      if (sku === M30_SKU) {
        if (qty > 5) return json({ error: 'For more than five modules, please contact us.' }, 400);
        modules += qty;
        items.push({
          sku: M30_SKU,
          name: (M30_T[lang0] ?? M30_T.en).name,
          quantity: qty,
          unitPriceCents: M30_PRICE_CENTS,
          totalPriceCents: M30_PRICE_CENTS * qty,
        });
        continue;
      }

      const c = findCartridge(sku);
      if (!c) return json({ error: `Unknown cartridge: ${sku}` }, 400);
      if (qty > MAX_PER_VARIETY) {
        return json(
          { error: `Maximum ${MAX_PER_VARIETY} cartridges of ${cartridgeName(sku, lang0)} per order.` },
          400,
        );
      }
      totalUnits += qty;
      items.push({
        sku: c.sku,
        name: cartridgeName(c.sku, lang0),
        quantity: qty,
        unitPriceCents: PRICE_CENTS,
        totalPriceCents: PRICE_CENTS * qty,
      });
    }

    if (totalUnits === 0 && modules === 0) {
      return json({ error: 'Your selection is empty.' }, 400);
    }
    // The four-cartridge minimum is about making a parcel worth posting. A
    // module is worth posting on its own, so it lifts the minimum.
    if (modules === 0 && totalUnits < MIN_UNITS) {
      return json({ error: `Minimum order is ${MIN_UNITS} cartridges.` }, 400);
    }
    if (totalUnits > MAX_UNITS) {
      return json(
        { error: `That is more than one parcel can hold. Please write to i@fitotech.lu and we will arrange it.` },
        400,
      );
    }

    // ── Buyer ─────────────────────────────────────────────────────────────
    const name = str(body.name);
    const email = str(body.email);
    const phone = str(body.phone);
    const address1 = str(body.address_line1);
    const address2 = str(body.address_line2);
    const city = str(body.city);
    const postcode = str(body.postcode);
    const countryCode = str(body.country_code).toUpperCase();
    const note = str(body.note);
    const lang = lang0;

    if (!name) return json({ error: 'Name is required.' }, 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'A valid email address is required.' }, 400);
    }
    if (!address1) return json({ error: 'Street address is required.' }, 400);
    if (!city) return json({ error: 'City is required.' }, 400);
    if (!postcode) return json({ error: 'Postcode is required.' }, 400);
    if (!isEUCountry(countryCode)) {
      return json({ error: 'We currently post within the EU only.' }, 400);
    }

    // ── Totals ────────────────────────────────────────────────────────────
    const subtotalGrossCents = items.reduce((s, i) => s + i.totalPriceCents, 0);

    // Postage is recomputed here from the country and the unit count. Whatever
    // the browser showed is ignored — this figure is the one we charge.
    const postage = shippingQuote(countryCode, totalUnits, postcode, modules);
    if (!postage) {
      return json({ error: 'We cannot post to that country yet.' }, 400);
    }
    if (isBlocked(postage)) {
      return json(
        {
          error:
            `We cannot post to ${postage.label} from this page — it sits outside the EU customs ` +
            `area, so the parcel needs export paperwork. Write to i@fitotech.lu and we will arrange it by hand.`,
        },
        400,
      );
    }
    const shippingCents = postage.cents;
    const totalCents = subtotalGrossCents + shippingCents;
    const { netCents, vatCents } = splitGrossForLU(totalCents);
    const currency = 'EUR';

    // Came in from an M30's QR page? Resolve the pass here, on the server —
    // the name of the module is never taken from the browser. An unknown or
    // unreachable pass is not an error: the order goes through untagged.
    const deviceRef = isDeviceRef(body.device_ref) ? body.device_ref : null;
    const device = deviceRef ? await resolveDevice(deviceRef) : null;

    // 1. Local order first, so a Revolut failure still leaves a trace
    const orderId = newOrderId();
    insertOrder({
      id: orderId,
      status: 'pending',
      email,
      name,
      phone: phone || null,
      address_line1: address1,
      address_line2: address2 || null,
      city,
      postcode,
      country_code: countryCode,
      country_name: EU_COUNTRIES[countryCode],
      note: note || null,
      subtotal_cents: netCents,
      shipping_cents: shippingCents,
      vat_cents: vatCents,
      total_cents: totalCents,
      currency,
      revolut_order_id: null,
      revolut_checkout: null,
      language: lang,
      client_ip: clientAddress ?? null,
      device_ref: device ? deviceRef : null,
      device_id: device ? device.device.id : null,
      device_name: device ? device.device.name : null,
      device_client: device ? device.client.name : null,
    });
    insertItems(
      items.map((i) => ({
        order_id: orderId,
        sku: i.sku,
        name: i.name,
        quantity: i.quantity,
        unit_price_cents: i.unitPriceCents,
        total_price_cents: i.totalPriceCents,
      })),
    );

    // 2. Revolut hosted checkout
    const description = items.map((i) => `${i.quantity} × ${i.name}`).join(', ');
    const revolut = await createRevolutOrder({
      merchantOrderRef: orderId,
      amountCents: totalCents,
      currency,
      customerEmail: email,
      description: `Fitotech cartridges ${orderId}: ${description}`,
      language: lang,
    });

    updateOrderStatus(orderId, 'pending', {
      revolut_order_id: revolut.id,
      revolut_checkout: revolut.checkoutUrl,
    });

    // Mirror the order into the CRM straight away, while it is still unpaid,
    // so an abandoned checkout is visible rather than invisible. The CRM keys
    // on the order reference and only moves the status forward, so the paid
    // push from the webhook later updates this same row.
    // Deliberately not awaited: the customer is waiting on the redirect, and
    // pushOrder never throws — a failure here is logged and the paid push
    // still carries the full order.
    const placed = getOrder(orderId);
    if (placed) {
      const placedItems = getOrderItems(orderId);
      void pushOrder(placed, placedItems);
      // And to the equipment app, so the module's own history has the order
      // the moment it is paid. Same fire-and-forget contract.
      if (placed.device_ref) void pushDeviceOrder(placed, placedItems);
    }

    return json({ ok: true, orderId, redirectUrl: revolut.checkoutUrl });
  } catch (e: any) {
    console.error('[/api/checkout]', e);
    return json({ error: 'Something went wrong on our side. Please try again.' }, 500);
  }
};

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
