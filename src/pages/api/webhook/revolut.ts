/**
 * POST /api/webhook/revolut
 *
 * Revolut Merchant posts order state changes here. The signature is verified
 * before anything else; an unverified call is rejected outright. This webhook —
 * not the browser's return trip — is the source of truth for "paid".
 *
 * Idempotent: a repeated ORDER_COMPLETED for an order already marked paid
 * returns 200 and sends no second email.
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
  markDone,
  type OrderStatus,
} from '../../../lib/db';
import { sendSubmission } from '../../../lib/email';
import { pushOrder } from '../../../lib/crm';
import { pushDeviceOrder } from '../../../lib/fitoapp';
import { formatEUR } from '../../../lib/vat';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const raw = await request.text();

    const verified = await verifyWebhookSignature(
      raw,
      request.headers.get('revolut-signature'),
      request.headers.get('revolut-request-timestamp'),
    );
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

    const order = ref ? getOrder(ref) : revolutId ? getOrderByRevolutId(revolutId) : undefined;
    if (!order) {
      console.error('[revolut webhook] order not found', { ref, revolutId });
      return new Response('order not found', { status: 404 });
    }

    const nextStatus = mapEventToStatus(event);
    if (!nextStatus) return new Response('ignored', { status: 200 });

    /*
     * Idempotency has two halves. The status is written once; the follow-ups
     * (CRM, emails) each carry their own timestamp. A retry after a failed
     * email therefore re-sends the email without re-pushing to the CRM, and a
     * genuine duplicate does nothing at all.
     */
    if (order.status !== nextStatus) {
      updateOrderStatus(order.id, nextStatus);
    } else if (
      nextStatus !== 'paid' ||
      (order.crm_pushed_at && order.notified_at && (!order.device_ref || order.device_pushed_at))
    ) {
      return new Response('already', { status: 200 });
    }

    if (nextStatus === 'paid') {
      const items = getOrderItems(order.id);
      const units = items.reduce((s, i) => s + i.quantity, 0);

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

      // Mirror into the CRM over HTTP — never touches the CRM database directly.
      // pushOrder swallows its own errors, so this cannot throw.
      if (!order.crm_pushed_at) {
        await pushOrder({ ...order, status: 'paid' }, items);
        markDone(order.id, 'crm_pushed_at');
      }

      // Report the paid order to the equipment app, under the module it was
      // placed from. Tracked on its own so a failure here is retried without
      // re-sending the e-mails.
      let deviceReported = true;
      if (order.device_ref && !order.device_pushed_at) {
        deviceReported = await pushDeviceOrder({ ...order, status: 'paid' }, items);
        if (deviceReported) markDone(order.id, 'device_pushed_at');
      }
      const moduleLine = order.device_name
        ? `${order.device_name}${order.device_client ? ` — ${order.device_client}` : ''}`
        : '';

      if (!order.notified_at) {
        try {
          // Internal notification
          await sendSubmission({
            subject: `Cartridges paid — ${order.id} · ${units} pcs · ${formatEUR(order.total_cents)}`,
            replyTo: order.email,
            fields: {
              Order: order.id,
              Customer: order.name,
              ...(moduleLine ? { 'Bought from module': `${moduleLine} (QR page of the module)` } : {}),
              Email: order.email,
              Phone: order.phone || '',
              Cartridges: `${units} × 15 × 10 cm`,
              Items: itemsList,
              Postage: order.shipping_cents > 0 ? formatEUR(order.shipping_cents) : 'Free',
              'Post to': addr,
              Total: `${formatEUR(order.total_cents)} (incl. ${formatEUR(order.vat_cents)} VAT)`,
              Note: order.note || '',
              Language: order.language,
            },
            source: '/api/webhook/revolut',
          });

          // Customer confirmation, with an internal archive copy
          await sendSubmission({
            subject: `Your Fitotech cartridges are confirmed — ${order.id}`,
            to: order.email,
            bcc: 'i@fitotech.lu',
            replyTo: 'i@fitotech.lu',
            fields: {
              'Order number': order.id,
              ...(order.device_name ? { 'For your module': order.device_name } : {}),
              Cartridges: itemsList,
              Postage: order.shipping_cents > 0 ? formatEUR(order.shipping_cents) : 'Free',
              Total: `${formatEUR(order.total_cents)} (incl. VAT)`,
              'Posted to': addr,
              'What happens next':
                'We seal your cartridges fresh and post them within 2 working days. ' +
                'Drop each one into the module and the seeds wake up on their own — nothing to measure or mix.',
              Contact: 'i@fitotech.lu · +352 691-192-129',
            },
            source: 'Fitotech',
          });

          markDone(order.id, 'notified_at');
        } catch (mailErr) {
          /*
           * The money is in and the order is marked paid — that part is safe.
           * Only the notifications failed, and notified_at is still unset, so
           * a 500 asks Revolut to retry and the retry sends just the emails.
           */
          console.error('[revolut webhook] order paid but notification failed', order.id, mailErr);
          return new Response('notification failed', { status: 500 });
        }
      }

      // Everything the customer needs is done. A 500 here only asks Revolut to
      // call again, and the retry does nothing but the report that failed.
      if (!deviceReported) {
        console.error('[revolut webhook] order paid but not reported to the equipment app', order.id);
        return new Response('device report failed', { status: 500 });
      }
    }

    return new Response('ok', { status: 200 });
  } catch (e: any) {
    console.error('[/api/webhook/revolut]', e);
    return new Response('internal error', { status: 500 });
  }
};

/**
 * Event names as the Merchant API defines them, checked against
 * https://developer.revolut.com/docs/api/merchant/operations/create-webhook
 * on 2026-11-27. Anything not listed returns null and is acknowledged with a
 * 200 so Revolut stops retrying it.
 */
function mapEventToStatus(event: string): OrderStatus | null {
  switch (event) {
    // Capture is automatic, so COMPLETED is the one that normally arrives.
    case 'ORDER_COMPLETED':
    case 'ORDER_AUTHORISED':
      return 'paid';
    case 'ORDER_FAILED':
    case 'ORDER_PAYMENT_FAILED':
    case 'ORDER_PAYMENT_DECLINED':
      return 'failed';
    case 'ORDER_CANCELLED':
      return 'cancelled';
    default:
      return null;
  }
}
