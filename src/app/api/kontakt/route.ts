import { contactSchema } from '@/lib/domain';
import { cmsConfigured } from '@/lib/cms-settings';
import { contactConfigured } from '@/lib/mail-settings';
import { deliverContact } from '@/lib/contact-delivery';
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const expectedOrigin = process.env.SITE_URL || (process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:3000' : null);
  if (!origin || !expectedOrigin || origin !== expectedOrigin) return Response.json({error: 'origin'}, {status:403});
  // Match the complete, case-insensitive media type; JSONP is not JSON.
  const mediaType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (mediaType !== 'application/json') return Response.json({error:'content-type'}, {status:415});
  // Enforce actual streamed bytes; Content-Length alone is attacker-controlled.
  const reader = request.body?.getReader();
  if (!reader) return Response.json({error:'body'}, {status:400});
  const chunks: Uint8Array[] = []; let size = 0;
  let data;
  try {
    while (true) {
      const {done, value} = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > 24000) { await reader.cancel(); return Response.json({error:'size'}, {status:413}); }
      chunks.push(value);
    }
    // Reject malformed UTF-8 instead of silently replacing bytes in guest messages.
    const body = new TextDecoder('utf-8', {fatal:true}).decode(Buffer.concat(chunks));
    const parsed = contactSchema.safeParse(JSON.parse(body));
    if (!parsed.success) return Response.json({error:'validation'}, {status:400});
    data = parsed.data;
  } catch { return Response.json({error:'body'}, {status:400}); }
  if (!cmsConfigured() || !contactConfigured()) return Response.json({ error: 'delivery_unavailable' }, { status: 503 });
  try {
    const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@/payload.config')]);
    const result = await deliverContact(data, await getPayload({ config }));
    if (result === 'limited') return Response.json({ error: 'rate_limit' }, { status: 429, headers: { 'Retry-After': '900' } });
    if (result === 'unavailable') return Response.json({ error: 'delivery_unavailable' }, { status: 503 });
    return Response.json({ status: 'accepted' });
  } catch {
    // Never include guest content, addresses, transport credentials or reset tokens in logs.
    console.error('Contact message delivery failed.');
    return Response.json({ error: 'delivery_failed' }, { status: 503 });
  }
}
