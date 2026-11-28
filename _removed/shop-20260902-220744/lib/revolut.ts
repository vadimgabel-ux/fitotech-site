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
  language?: 'en' | 'de' | 'fr';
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

  const returnUrl = `${SITE_URL}/${input.language && input.language !== 'en' ? input.language + '/' : ''}shop/order/${input.merchantOrderRef}`;

  const res = await fetch(`${BASE_URL}/api/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Revolut-Api-Version': '2024-09-01',
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      amount: input.amountCents,
      currency: input.currency ?? 'EUR',
      description: input.description,
      merchant_order_ext_ref: input.merchantOrderRef,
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
      'Revolut-Api-Version': '2024-09-01',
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
  const payload = `${timestampHeader}.${rawBody}`;
  const macBuf = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const macHex = Array.from(new Uint8Array(macBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  // Header looks like "v1=<hex>"; extract the hex bit
  const [, provided] = signatureHeader.split('=', 2);
  if (!provided || provided.length !== macHex.length) return false;
  // Constant-time compare
  let diff = 0;
  for (let i = 0; i < macHex.length; i++) diff |= macHex.charCodeAt(i) ^ provided.charCodeAt(i);
  return diff === 0;
}
