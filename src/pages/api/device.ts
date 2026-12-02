/**
 * GET /api/device?ref=<pass>
 *
 * The browser arrived from an M30's QR page carrying a pass. This tells it
 * which module that is, so the shop can say "Ordering for M30-1" and fill in
 * the name and e-mail. The pass is resolved server-side: the browser never
 * talks to the equipment app and never sees the service token.
 */
import type { APIRoute } from 'astro';
import { resolveDevice, isDeviceRef, deviceLookupAllowed } from '../../lib/fitoapp';

export const prerender = false;

export const GET: APIRoute = async ({ url, clientAddress }) => {
  const ref = url.searchParams.get('ref') ?? '';
  if (!isDeviceRef(ref)) return json({ error: 'bad ref' }, 400);
  if (!deviceLookupAllowed(clientAddress ?? 'unknown')) return json({ error: 'slow down' }, 429);

  const d = await resolveDevice(ref);
  if (!d) return json({ error: 'unknown' }, 404);
  return json({
    device: { name: d.device.name },
    client: { name: d.client.name, contact: d.client.contact, email: d.client.email },
  });
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
