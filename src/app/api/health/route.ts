import { cmsConfigured } from '@/lib/cms-settings';
export const dynamic = 'force-dynamic';
export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  if (!cmsConfigured()) return Response.json({ status: 'unavailable' }, { status: 503, headers });
  try {
    const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@/payload.config')]);
    const payload = await getPayload({ config });
    // Checking a required collection detects a missing migration, not just a live DB socket.
    await payload.count({ collection: 'pages', overrideAccess: true });
    return Response.json({ status: 'ok' }, { headers });
  } catch { return Response.json({ status: 'unavailable' }, { status: 503, headers }); }
}
