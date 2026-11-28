/**
 * POST /api/webhook/revolut
 *
 * Revolut Merchant sends a JSON body describing order state changes:
 *   { event: 'ORDER_COMPLETED', order_id: '...', merchant_order_ext_ref: '...' }
 *
 * We verify the HMAC signature, look up the local order by merchant ref, update
 * its status, mirror to CRM, and send confirmation emails. Idempotent — a
 * duplicate ORDER_COMPLETED just re-writes the same status and is a no-op for
 * emails (we short-circuit if already paid).
 *
 * Docs: https://developer.revolut.com/docs/guides/accept-payments/webhooks/verify-signature
 */
import type { APIRoute } from 'astro';
import { verifyWebhookSignature } from '../../../lib/revolut';
import {
  getOrder,
  getOrderByRevolutId,
  getOrderItems,
  updateOrderStatus,
  type OrderStatus,
} from '../../../lib/db';
import { sendSubmission } from '../../../lib/email';
import { pushOrder } from '../../../lib/crm';
import { formatEUR } from '../../../lib/vat';
import { CATALOG } from '../../../lib/shop-catalog';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const raw = await request.text();

    const signatureHeader = request.headers.get('revolut-signature');
    const timestampHeader = request.headers.get('revolut-request-timestamp');
    const verified = await verifyWebhookSignature(raw, signatureHeader, timestampHeader);
    if (!verified) {
      console.error('[revolut webhook] invalid signature');
      return new Response('invalid signature', { status: 400 });
    }

    const body = JSON.parse(raw) as {
      event?: string;
      order_id?: string;
      merchant_order_ext_ref?: string;
    };

    const event = body.event ?? '';
    const ref = body.merchant_order_ext_ref;
    const revolutId = body.order_id;

    // Locate our order (prefer external ref, fall back to Revolut ID)
    const order = ref ? getOrder(ref) : revolutId ? getOrderByRevolutId(revolutId) : undefined;
    if (!order) {
      console.error('[revolut webhook] order not found', { ref, revolutId });
      return new Response('order not found', { status: 404 });
    }

    const nextStatus: OrderStatus | null = mapEventToStatus(event);
    if (!nextStatus) {
      // Unhandled event → 200 ok so Revolut doesn't retry forever
      return new Response('ignored', { status: 200 });
    }

    // Idempotency: if already paid and event says paid again — do nothing
    if (order.status === nextStatus) {
      return new Response('already', { status: 200 });
    }

    updateOrderStatus(order.id, nextStatus);

    if (nextStatus === 'paid') {
      const items = getOrderItems(order.id);

      // Mirror to CRM (fire-and-forget, safe)
      await pushOrder({
        orderId: order.id,
        name: order.name,
        email: order.email,
        phone: order.phone ?? undefined,
        addressLine1: order.address_line1,
        addressLine2: order.address_line2,
        city: order.city,
        postcode: order.postcode,
        countryCode: order.country_code,
        countryName: order.country_name,
        language: order.language,
        totalCents: order.total_cents,
        currency: order.currency,
        items: items.map((i) => ({ sku: i.sku, name: i.name, quantity: i.quantity })),
        status: 'paid',
        note: order.note,
      });

      // Notify Vadim
      const itemsList = items
        .map((i) => `${i.quantity} × ${i.name} (${i.sku}) — ${formatEUR(i.total_price_cents)}`)
        .join('\n');
      const addr = [
        order.address_line1,
        order.address_line2,
        `${order.postcode} ${order.city}`,
        order.country_name,
      ]
        .filter(Boolean)
        .join('\n');

      await sendSubmission({
        subject: `New paid order ${order.id} — ${formatEUR(order.total_cents)}`,
        replyTo: order.email,
        fields: {
          Order: order.id,
          Customer: order.name,
          Email: order.email,
          Phone: order.phone || '',
          Items: itemsList,
          'Shipping address': addr,
          Total: `${formatEUR(order.total_cents)} (incl. ${formatEUR(order.vat_cents)} VAT)`,
          Note: order.note || '',
          Language: order.language,
        },
        source: 'Shop /api/webhook/revolut',
      });

      // Confirmation email to the customer (Bcc i@fitotech.lu for archive)
      await sendSubmission({
        subject: `Your Fitotech order ${order.id} is confirmed`,
        to: order.email,
        bcc: 'i@fitotech.lu',
        replyTo: 'i@fitotech.lu',
        fields: {
          'Order number': order.id,
          Items: itemsList,
          Total: formatEUR(order.total_cents),
          'Ships to': addr,
          'What happens next':
            'We will pick, pack and ship your order within 2 business days. ' +
            'You will receive a tracking link by email as soon as it leaves us.',
          Contact: 'i@fitotech.lu · +352 691-192-129',
        },
        source: 'Fitotech Shop',
      });
    }

    return new Response('ok', { status: 200 });
  } catch (e: any) {
    console.error('[/api/webhook/revolut]', e);
    return new Response(e?.message ?? 'internal error', { status: 500 });
  }
};

function mapEventToStatus(event: string): OrderStatus | null {
  switch (event) {
    case 'ORDER_COMPLETED':
    case 'ORDER_PAYMENT_COMPLETED':
      return 'paid';
    case 'ORDER_AUTHORISED':
      return 'paid';
    case 'ORDER_PAYMENT_FAILED':
    case 'ORDER_FAILED':
      return 'failed';
    case 'ORDER_CANCELLED':
      return 'cancelled';
    default:
      return null;
  }
}
