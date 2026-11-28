/**
 * Revolut Merchant API client.
 *
 * Docs: https://developer.revolut.com/docs/merchant/
 *
 * Env (from docker-compose):
 *   REVOLUT_API_KEY       — secret from Revolut Business → Merchant → API keys
 *   REVOLUT_ENV           — 'sandbox' | 'production'  (default: 'sandbox')
 *   REVOLUT_WEBHOOK_SECRET — signing secret for webhook verification
 *   PUBLIC_SITE_URL       — https://fitotech.lu (used for return/webhook URLs)
 *
 * Flow (hosted checkout):
 *   1. We call POST /orders with amount + metadata → get { id, token, checkout_url }
 *   2. Redirect the customer to checkout_url
 *   3. Revolut redirects back to our return_url after payment
 *   4. Revolut also calls our webhook — that's the source of truth
 */

const RAW_ENV = (process.env.REVOLUT_ENV ?? 'sandbox').toLowerCase();
const ENV: 'sandbox' | 'production' = RAW_ENV === 'production' ? 'production' : 'sandbox';

const BASE_URL =
  ENV === 'production'
    ? 'https://merchant.revolut.com'
    : 'https://sandbox-merchant.revolut.com';

const API_KEY = process.env.REVOLUT_API_KEY;
const WEBHOOK_SECRET = process.env.REVOLUT_WEBHOOK_SECRET;
const SITE_URL = process.env.PUBLIC_SITE_URL ?? 'https://fitotech.lu';

/**
 * Pinned request-header version. Revolut's docs call for this header and
 * return an error on the operations where it is required.
 * Current as of 2026-11-27: https://developer.revolut.com/docs/api/merchant
 */
const REVOLUT_API_VERSION = '2026-10-06';

export function isConfigured(): boolean {
  return typeof API_KEY === 'string' && API_KEY.length > 0;
}

export interface CreateOrderInput {
  /** Our internal order ID — sent as metadata and used as merchant_order_ext_ref. */
  merchantOrderRef: string;
  /** Amount in the SMALLEST currency unit (cents). */
  amountCents: number;
  currency?: string; // default EUR
  customerEmail?: string;
  description?: string;
  language?: 'en' | 'de' | 'fr' | 'nl';
}

export interface CreatedOrder {
  id: string;
  token: string;
  checkoutUrl: string;
  state: string;
}

/**
 * Create a Revolut Merchant order and return the hosted-checkout URL.
 *
 * Uses Merchant API v2 (https://developer.revolut.com/api-reference/merchant/merchant-api/orders).
 */
export async function createOrder(input: CreateOrderInput): Promise<CreatedOrder> {
  if (!API_KEY) throw new Error('REVOLUT_API_KEY is not set');

  const returnUrl = `${SITE_URL}/${input.language && input.language !== 'en' ? input.language + '/' : ''}order/${input.merchantOrderRef}`;

  const res = await fetch(`${BASE_URL}/api/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Revolut-Api-Version': REVOLUT_API_VERSION,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      amount: input.amountCents,
      currency: input.currency ?? 'EUR',
      description: input.description,
      // Our own order id. Since the 2026 versions this is set through
      // merchant_order_data.reference, and Revolut echoes it back on webhooks
      // as `merchant_order_ext_ref`. A top-level merchant_order_ext_ref on the
      // request is no longer the documented shape.
      merchant_order_data: {
        reference: input.merchantOrderRef,
        order_confirmation_url: returnUrl,
      },
      customer: input.customerEmail ? { email: input.customerEmail } : undefined,
      redirect_url: returnUrl,
      capture_mode: 'automatic',
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Revolut createOrder failed ${res.status}: ${body}`);
  }
  const data = (await res.json()) as any;
  return {
    id: data.id,
    token: data.token,
    checkoutUrl: data.checkout_url,
    state: data.state,
  };
}

/**
 * Fetch order status from Revolut (used as a fallback when we need to
 * double-check payment state, e.g. on the return page before the webhook
 * has arrived).
 */
export async function getOrderState(revolutOrderId: string): Promise<string> {
  if (!API_KEY) throw new Error('REVOLUT_API_KEY is not set');
  const res = await fetch(`${BASE_URL}/api/orders/${revolutOrderId}`, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Revolut-Api-Version': REVOLUT_API_VERSION,
      Accept: 'application/json',
    },
  });
  if (!res.ok) throw new Error(`Revolut getOrder failed ${res.status}`);
  const data = (await res.json()) as any;
  return data.state; // pending | processing | completed | authorised | cancelled | failed
}

/**
 * Verify webhook signature. Revolut sends a header
 *   Revolut-Signature: v1=<hex_hmac_sha256(secret, timestamp + '.' + rawBody)>
 * and a timestamp header Revolut-Request-Timestamp. See
 * https://developer.revolut.com/docs/guides/accept-payments/webhooks/verify-signature
 */
export async function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  timestampHeader: string | null,
): Promise<boolean> {
  if (!WEBHOOK_SECRET) return false;
  if (!signatureHeader || !timestampHeader) return false;

  // Reject old timestamps (5 min tolerance) to prevent replay
  const tsMs = Number(timestampHeader);
  if (!Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) {
    return false;
  }

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(WEBHOOK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  // payload_to_sign = {version}.{Revolut-Request-Timestamp}.{raw-payload}
  // The leading "v1." is part of the signed string — omitting it makes every
  // signature mismatch, which silently drops every paid order.
  const payload = `v1.${timestampHeader}.${rawBody}`;
  const macBuf = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const macHex = Array.from(new Uint8Array(macBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  /*
   * The header is "v1=<hex>", and while a rotated secret is still valid it
   * carries several, comma-separated:
   *   Revolut-Signature: v1=<hex>,v1=<hex>
   * A match against any one of them is a pass.
   */
  const provided = signatureHeader
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.startsWith('v1='))
    .map((part) => part.slice(3));

  let matched = false;
  for (const candidate of provided) {
    if (candidate.length !== macHex.length) continue;
    let diff = 0;
    for (let i = 0; i < macHex.length; i++) {
      diff |= macHex.charCodeAt(i) ^ candidate.charCodeAt(i);
    }
    if (diff === 0) matched = true; // no early return — keep the timing flat
  }
  return matched;
}
