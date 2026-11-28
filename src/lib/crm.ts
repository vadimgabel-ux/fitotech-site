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

export interface OrderMirrorInput {
  orderId: string;
  name: string;
  email: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  postcode: string;
  countryCode: string;
  countryName: string;
  language?: string;
  totalCents: number;
  currency: string;
  items: { sku: string; name: string; quantity: number }[];
  status: 'pending' | 'paid';
  note?: string | null;
}

/**
 * Mirror an order into the CRM as a lead so Vadim sees it in one place.
 * Uses segment=RETAIL and product="Order #<id>". Never throws.
 */
export async function pushOrder(input: OrderMirrorInput): Promise<void> {
  const itemsSummary = input.items
    .map((i) => `${i.quantity} × ${i.name} [${i.sku}]`)
    .join('\n');
  const notes = [
    `Order ${input.orderId} — ${input.status.toUpperCase()}`,
    `Total: ${(input.totalCents / 100).toFixed(2)} ${input.currency} (incl. VAT)`,
    '',
    'Items:',
    itemsSummary,
    '',
    'Shipping address:',
    input.addressLine1,
    input.addressLine2 ?? '',
    `${input.postcode} ${input.city}, ${input.countryName}`,
    input.note ? `\nNote: ${input.note}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  await pushLead({
    name: input.name,
    email: input.email,
    phone: input.phone,
    segment: 'RETAIL',
    city: input.city,
    country: input.countryName,
    language: input.language,
    source: 'Shop checkout',
    product: `Order ${input.orderId}`,
    notes,
  });
}
