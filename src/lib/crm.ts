/**
 * CRM lead push — fire-and-forget POST to the Fitotech CRM leads endpoint.
 *
 * Env (set via docker-compose / .env on server):
 *   CRM_API_URL   — base URL of the CRM, reachable over the shared docker
 *                   network as http://crm:3000
 *   CRM_API_TOKEN — same bearer token string as the CRM's CRM_API_TOKEN
 *
 * Never throws: if the CRM is unconfigured or unreachable, the website form
 * still succeeds (the email via Resend is the source of truth). Errors are
 * logged only.
 */

import type { OrderRow, OrderItemRow } from './db';

const CRM_URL = import.meta.env.CRM_API_URL ?? process.env.CRM_API_URL;
const CRM_TOKEN = import.meta.env.CRM_API_TOKEN ?? process.env.CRM_API_TOKEN;

export interface LeadPayload {
  name: string;
  email?: string;
  phone?: string;
  venue?: string;
  segment?: string; // HOTEL | FINE_DINING | WELLNESS | INSTITUTIONAL | RETAIL | OTHER
  city?: string;
  country?: string;
  language?: string;
  source?: string;
  product?: string;
  notes?: string;
}

export async function pushLead(lead: LeadPayload): Promise<void> {
  if (!CRM_URL || !CRM_TOKEN) return; // not configured — skip silently
  try {
    const res = await fetch(`${CRM_URL.replace(/\/$/, '')}/api/external/leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${CRM_TOKEN}`,
      },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.error('[crm] lead push failed', res.status, await res.text().catch(() => ''));
    }
  } catch (e) {
    console.error('[crm] lead push error', e);
  }
}

/**
 * Push a shop order into the CRM's own Orders section.
 *
 * Before 2026-11-28 an order was mirrored as a *lead*, and the CRM's lead
 * endpoint merges by e-mail into any still-open lead — so a paid order was
 * appended as a paragraph of notes inside an unrelated enquiry and was, in
 * practice, impossible to find. Orders now have their own table there.
 *
 * The CRM keys on `id` (our `F-XXXXXX` reference) and only ever moves the
 * status forward, so calling this twice for the same order — once when it is
 * placed, once when Revolut confirms payment — updates one row instead of
 * creating two. A webhook retry is therefore harmless.
 *
 * Never throws: the website and the confirmation e-mails must not depend on
 * the CRM being reachable. Failures are logged and left to the next push.
 */
export async function pushOrder(order: OrderRow, items: OrderItemRow[]): Promise<void> {
  if (!CRM_URL || !CRM_TOKEN) return; // not configured — skip silently
  try {
    const res = await fetch(`${CRM_URL.replace(/\/$/, '')}/api/external/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${CRM_TOKEN}`,
      },
      body: JSON.stringify({
        id: order.id,
        status: order.status,
        name: order.name,
        email: order.email,
        phone: order.phone,
        address_line1: order.address_line1,
        address_line2: order.address_line2,
        city: order.city,
        postcode: order.postcode,
        country_code: order.country_code,
        country_name: order.country_name,
        note: order.note,
        subtotal_cents: order.subtotal_cents,
        shipping_cents: order.shipping_cents,
        vat_cents: order.vat_cents,
        total_cents: order.total_cents,
        currency: order.currency,
        language: order.language,
        client_ip: order.client_ip,
        revolut_order_id: order.revolut_order_id,
        revolut_checkout: order.revolut_checkout,
        created_at: order.created_at,
        // Set when the buyer came in through a module's QR page.
        device_id: order.device_id,
        device_name: order.device_name,
        device_client: order.device_client,
        order_items: items.map((i) => ({
          sku: i.sku,
          name: i.name,
          quantity: i.quantity,
          unit_price_cents: i.unit_price_cents,
          total_price_cents: i.total_price_cents,
        })),
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.error('[crm] order push failed', res.status, await res.text().catch(() => ''));
    }
  } catch (e) {
    console.error('[crm] order push error', e);
  }
}
