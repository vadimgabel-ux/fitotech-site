import type { APIRoute } from 'astro';
import { sendSubmission, checkRateLimit, parseFormJson } from '../../lib/email';
import { pushLead } from '../../lib/crm';

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  try {
    if (!checkRateLimit(clientAddress ?? 'unknown')) {
      return json({ error: 'Too many requests, try again later.' }, 429);
    }

    const body = await parseFormJson(request);

    if (typeof body._gotcha === 'string' && body._gotcha.length > 0) {
      return json({ ok: true });
    }

    const name = str(body.name);
    const email = str(body.email);
    const phone = str(body.phone);
    const company = str(body.company);
    const region = str(body.region);
    const network = str(body.network); // 1-5 / 5-20 / 20+
    const interest = str(body.interest); // Purchase / Subscription / Both
    const note = str(body.note);

    if (!name) return json({ error: 'Name is required' }, 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Valid email is required' }, 400);
    }
    if (!region) return json({ error: 'Region is required' }, 400);

    await sendSubmission({
      subject: 'New partner application',
      replyTo: email,
      fields: {
        Name: name,
        Email: email,
        Phone: phone,
        Company: company,
        Region: region,
        'HoReCa network': network,
        'Interested in': interest,
        Note: note,
      },
      source: 'Partner page (m60p)',
    });

    // Mirror the distributor lead into the CRM (never blocks on failure).
    await pushLead({
      name,
      email,
      phone,
      venue: company,
      segment: 'OTHER',
      city: region,
      source: 'Partner page (m60p)',
      product: 'Partner inquiry',
      notes: [
        region && `Region: ${region}`,
        network && `HoReCa network: ${network}`,
        interest && `Interested in: ${interest}`,
        note,
      ].filter(Boolean).join('\n') || undefined,
    });

    return json({ ok: true });
  } catch (e: any) {
    console.error('[/api/partner]', e);
    return json({ error: e?.message ?? 'Internal error' }, 500);
  }
};

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
