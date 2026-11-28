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

    // Honeypot — bots fill this hidden field; humans don't
    if (typeof body._gotcha === 'string' && body._gotcha.length > 0) {
      return json({ ok: true }, 200); // pretend success, drop silently
    }

    const name = str(body.name);
    const email = str(body.email);
    const phone = str(body.phone);
    const venue = str(body.venue);     // optional: hotel / restaurant name
    const message = str(body.message); // optional free-text note
    const product = str(body.product); // optional: "M60 — Buy", "M60 — Callback request", etc.
    const lang = str(body.lang) || 'en';

    if (!name) return json({ error: 'Name is required' }, 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Valid email is required' }, 400);
    }

    const source = str(body.page) || 'Order modal';

    await sendSubmission({
      subject: product ? `New order — ${product}` : 'New order',
      replyTo: email,
      fields: {
        Name: name,
        Venue: venue,
        Email: email,
        Phone: phone,
        Product: product,
        Message: message,
        Language: lang,
      },
      source,
    });

    // Mirror the lead into the CRM (never blocks the response on failure).
    await pushLead({ name, email, phone, venue, product, source, language: lang, notes: message || undefined });

    return json({ ok: true });
  } catch (e: any) {
    console.error('[/api/order]', e);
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
