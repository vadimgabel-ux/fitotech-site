/**
 * Email helper — sends submissions to Fitotech via Resend.
 *
 * Env: RESEND_API_KEY  (set via docker-compose env or .env on server)
 * Domain fitotech.lu is verified in Resend (DKIM via TXT record), so we send
 * from forms@fitotech.lu — replies go to the customer (Reply-To).
 */
import { Resend } from 'resend';

const FROM = 'Fitotech <forms@fitotech.lu>';
const TO = ['i@fitotech.lu'];

let _client: Resend | null = null;
function client() {
  if (_client) return _client;
  const key = import.meta.env.RESEND_API_KEY ?? process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY is not set');
  _client = new Resend(key);
  return _client;
}

export interface EmailPayload {
  /** Subject prefix, e.g. 'New M60 order' */
  subject: string;
  /** Replies to the customer go directly to them (one-click) */
  replyTo?: string;
  /** Form fields shown in the email body */
  fields: Record<string, string | undefined>;
  /** Where the submission came from — added to the email for context */
  source?: string;
  /**
   * Override recipient(s). Defaults to i@fitotech.lu (business inbox).
   * For customer confirmations pass the customer email; the Bcc is used for
   * an internal copy.
   */
  to?: string | string[];
  bcc?: string | string[];
}

export async function sendSubmission(payload: EmailPayload) {
  const rows = Object.entries(payload.fields)
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;color:#666;font-size:13px;vertical-align:top">${escape(k)}</td><td style="padding:8px 0;font-size:14px;color:#111;font-weight:500">${escape(v as string)}</td></tr>`)
    .join('');

  const html = `<!DOCTYPE html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;background:#f6f6f6;margin:0;padding:24px">
  <table style="max-width:560px;margin:0 auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06)" cellpadding="0" cellspacing="0">
    <tr><td style="background:linear-gradient(135deg,#16a34a,#10b981);padding:24px 32px;color:white">
      <div style="font-size:12px;opacity:0.85;letter-spacing:1px;text-transform:uppercase">Fitotech</div>
      <div style="font-size:22px;font-weight:700;margin-top:4px">${escape(payload.subject)}</div>
    </td></tr>
    <tr><td style="padding:24px 32px">
      <table cellpadding="0" cellspacing="0" style="width:100%">${rows}</table>
      ${payload.source ? `<div style="margin-top:24px;padding-top:16px;border-top:1px solid #eee;color:#888;font-size:12px">Source: ${escape(payload.source)}</div>` : ''}
    </td></tr>
  </table>
</body></html>`;

  const text = Object.entries(payload.fields)
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n') + (payload.source ? `\n\n--\nSource: ${payload.source}` : '');

  const to = payload.to ? (Array.isArray(payload.to) ? payload.to : [payload.to]) : TO;
  const bcc = payload.bcc ? (Array.isArray(payload.bcc) ? payload.bcc : [payload.bcc]) : undefined;

  const result = await client().emails.send({
    from: FROM,
    to,
    bcc,
    replyTo: payload.replyTo,
    subject: payload.to ? payload.subject : `[Fitotech] ${payload.subject}`,
    html,
    text,
  });

  if (result.error) {
    throw new Error(`Resend: ${result.error.message ?? JSON.stringify(result.error)}`);
  }
  return result.data;
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c] as string));
}

/** Basic in-process rate limit: max N requests per IP in the window. */
const buckets = new Map<string, number[]>();
const WINDOW_MS = 60_000; // 1 minute
const MAX_PER_WINDOW = 5;

export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const arr = (buckets.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (arr.length >= MAX_PER_WINDOW) return false;
  arr.push(now);
  buckets.set(ip, arr);
  return true;
}

/** Simple JSON validator with descriptive errors. Returns parsed body or throws. */
export async function parseFormJson(request: Request) {
  const ct = request.headers.get('content-type') ?? '';
  if (!ct.includes('application/json')) {
    throw new Error('Expected application/json');
  }
  const body = await request.json();
  if (!body || typeof body !== 'object') throw new Error('Empty body');
  return body as Record<string, unknown>;
}
