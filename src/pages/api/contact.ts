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
    const message = str(body.message);
    const lang = str(body.lang) || 'en';

    if (!name) return json({ error: 'Name is required' }, 400);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Valid email is required' }, 400);
    }
    if (!message) return json({ error: 'Message is required' }, 400);

    await sendSubmission({
      subject: 'New contact message',
      replyTo: email,
      fields: {
        Name: name,
        Email: email,
        Message: message,
        Language: lang,
      },
      source: 'Contacts page',
    });

    // Mirror the enquiry into the CRM (never blocks on failure).
    await pushLead({ name, email, source: 'Contacts page', language: lang, notes: message });

    return json({ ok: true });
  } catch (e: any) {
    console.error('[/api/contact]', e);
    return json({ error: e?.message ?? 'Internal error' }, 500);
  }
};

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
