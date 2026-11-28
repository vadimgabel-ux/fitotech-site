/**
 * POST /api/shop/checkout
 *
 * Validates the cart + address, computes VAT, stores an order row, then creates
 * a Revolut Merchant order and returns { orderId, redirectUrl }. The client
 * redirects the customer to the Revolut hosted checkout.
 */
import type { APIRoute } from 'astro';
import { checkRateLimit, parseFormJson } from '../../../lib/email';
import { CATALOG, findProduct } from '../../../lib/shop-catalog';
import { EU_COUNTRIES, isEUCountry, splitGrossForLU } from '../../../lib/vat';
import { insertOrder, insertItems, newOrderId, updateOrderStatus } from '../../../lib/db';
import { createOrder as createRevolutOrder, isConfigured as revolutConfigured } from '../../../lib/revolut';

export const prerender = false;

const MAX_ITEMS_PER_LINE = 20;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  try {
    if (!checkRateLimit(clientAddress ?? 'unknown')) {
      return json({ error: 'Too many requests, try again later.' }, 429);
    }

    if (!revolutConfigured()) {
      return json({ error: 'Payments are temporarily unavailable. Please try again later.' }, 503);
    }

    const body = await parseFormJson(request);
    if (typeof body._gotcha === 'string' && body._gotcha.length > 0) {
      // honeypot filled — pretend success without doing anything
      return json({ ok: true });
    }

    // Cart
    const rawCart = Array.isArray(body.cart) ? body.cart : [];
    if (rawCart.length === 0) return json({ error: 'Cart is empty' }, 400);

    // Normalise & validate cart items against server-side catalog
    const items: {
      sku: string;
      name: string;
      quantity: number;
      unitPriceCents: number;
      totalPriceCents: number;
    }[] = [];
    for (const entry of rawCart) {
      const sku = typeof entry?.sku === 'string' ? entry.sku : '';
      const qty = Math.max(0, Math.floor(Number(entry?.quantity) || 0));
      const p = findProduct(sku);
      if (!p) return json({ error: `Unknown product: ${sku}` }, 400);
      if (qty <= 0) continue;
      if (qty > Math.min(p.maxQuantity, MAX_ITEMS_PER_LINE)) {
        return json({ error: `Too many units of ${sku}` }, 400);
      }
      const lang = (typeof body.lang === 'string' ? body.lang : 'en') as 'en' | 'de' | 'fr';
      const nameLocalized = p.translations[lang]?.name ?? p.translations.en.name;
      items.push({
        sku: p.sku,
        name: nameLocalized,
        quantity: qty,
        unitPriceCents: p.priceCents,
        totalPriceCents: p.priceCents * qty,
      });
    }
    if (items.length === 0) return json({ error: 'Cart is empty' }, 400);

    // Buyer fields
    const name = str(body.name);
    const email = str(body.email);
    const phone = str(body.phone);
    const address1 = str(body.address_line1);
    const address2 = str(body.address_line2);
    const city = str(body.city);
    const postcode = str(body.postcode);
    const countryCode = str(body.country_code).toUpperCase();
    const note = str(body.note);
    const lang = (str(body.lang) || 'en') as 'en' | 'de' | 'fr';

    if (!name) return json({ error: 'Name is required' }, 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Valid email is required' }, 400);
    }
    if (!address1) return json({ error: 'Street address is required' }, 400);
    if (!city) return json({ error: 'City is required' }, 400);
    if (!postcode) return json({ error: 'Postcode is required' }, 400);
    if (!isEUCountry(countryCode)) return json({ error: 'We currently ship within the EU only.' }, 400);

    const subtotalGrossCents = items.reduce((s, i) => s + i.totalPriceCents, 0);
    const shippingCents = 0; // Free EU delivery for MVP
    const totalCents = subtotalGrossCents + shippingCents;
    const { netCents, vatCents } = splitGrossForLU(totalCents);
    const currency = 'EUR';

    // 1. Create local order first (status pending)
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

    // 2. Create Revolut order
    const description = items
      .map((i) => `${i.quantity} × ${i.name}`)
      .join(', ');
    const revolut = await createRevolutOrder({
      merchantOrderRef: orderId,
      amountCents: totalCents,
      currency,
      customerEmail: email,
      description: `Fitotech order ${orderId}: ${description}`,
      language: lang,
    });

    updateOrderStatus(orderId, 'pending', {
      revolut_order_id: revolut.id,
      revolut_checkout: revolut.checkoutUrl,
    });

    return json({ ok: true, orderId, redirectUrl: revolut.checkoutUrl });
  } catch (e: any) {
    console.error('[/api/shop/checkout]', e);
    return json({ error: e?.message ?? 'Internal error' }, 500);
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
