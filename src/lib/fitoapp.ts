/**
 * The link to the equipment app (app.fitotech.lu) — the server that knows the
 * modules standing in people's kitchens.
 *
 * An M30 carries a QR sticker. The page behind it has a "Buy cartridges"
 * button, which opens this shop with `?from=<ref>` in the address. The ref is
 * a random pass the app minted for that one module; it is not the sticker's
 * own token and gives no control over the module. With it we can ask the app
 * two things:
 *
 *   resolveDevice   — which module is this, and whose is it? Used to show
 *                     "Ordering for M30-1" and to pre-fill the name and e-mail.
 *   pushDeviceOrder — here is an order placed from that module. The app files
 *                     it under the module, so the kiosk, the owner's app and
 *                     the office all see what was bought from where.
 *
 * Auth is the same bearer token the CRM uses in both directions (the app
 * accepts CRM_API_TOKEN on its service routes), so there is no new secret.
 *
 * Neither function throws. A shop that cannot reach the app must still sell:
 * the order simply goes through without a module attached, or is reported on
 * the next webhook retry.
 */
import type { OrderRow, OrderItemRow } from './db';

const APP_URL = (
  import.meta.env.FITOAPP_URL ??
  process.env.FITOAPP_URL ??
  'https://app.fitotech.lu'
).replace(/\/$/, '');
const APP_TOKEN =
  import.meta.env.FITOAPP_TOKEN ??
  process.env.FITOAPP_TOKEN ??
  import.meta.env.CRM_API_TOKEN ??
  process.env.CRM_API_TOKEN;

const REF_RE = /^[a-f0-9]{24}$/;

export function isDeviceRef(v: unknown): v is string {
  return typeof v === 'string' && REF_RE.test(v);
}

export interface DeviceInfo {
  device: { id: number; name: string; model: string };
  client: {
    id: number | null;
    /** Company, or the owner's name when there is no company. */
    name: string | null;
    crm_client_id: string | null;
    /** Only while the pass is fresh — see the app's SHOP_LINK_PREFILL_HOURS. */
    contact: string | null;
    email: string | null;
  };
  fresh: boolean;
}

export async function resolveDevice(ref: string): Promise<DeviceInfo | null> {
  if (!APP_TOKEN || !isDeviceRef(ref)) return null;
  try {
    const res = await fetch(`${APP_URL}/api/shop/device/${ref}`, {
      headers: { Authorization: `Bearer ${APP_TOKEN}` },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as DeviceInfo;
    return j && j.device && typeof j.device.name === 'string' ? j : null;
  } catch (e) {
    console.error('[fitoapp] resolveDevice error', e);
    return null;
  }
}

/** Returns true when the app acknowledged the order. */
export async function pushDeviceOrder(order: OrderRow, items: OrderItemRow[]): Promise<boolean> {
  if (!APP_TOKEN || !order.device_ref) return false;
  try {
    const res = await fetch(`${APP_URL}/api/shop/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${APP_TOKEN}` },
      body: JSON.stringify({
        device_ref: order.device_ref,
        order_id: order.id,
        status: order.status,
        total_cents: order.total_cents,
        currency: order.currency,
        items: items.map((i) => ({ sku: i.sku, name: i.name, quantity: i.quantity })),
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error('[fitoapp] order push failed', res.status, await res.text().catch(() => ''));
      return false;
    }
    return true;
  } catch (e) {
    console.error('[fitoapp] order push error', e);
    return false;
  }
}

// A tiny limiter of its own: /api/device is hit on every shop page load, and
// sharing the forms' bucket would lock a browsing customer out of checkout.
const hits = new Map<string, number[]>();
export function deviceLookupAllowed(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (arr.length >= 30) return false;
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return true;
}
