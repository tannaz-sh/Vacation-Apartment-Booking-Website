import { NextResponse, type NextRequest } from 'next/server';
import { stagingAccess } from './lib/staging-access';

export function proxy(request: NextRequest) {
  const status = stagingAccess(request.headers.get('authorization'));
  if (status === 'unavailable') return new NextResponse('Die Testumgebung wird eingerichtet.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  if (status === 'required') return new NextResponse('Zugang zur Testumgebung erforderlich.', {
    status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Website-Vorschau", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
  if (process.env.STAGING_MODE === 'true') {
    const headers = new Headers(request.headers);
    headers.delete('authorization');
    const response = NextResponse.next({ request: { headers } });
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  }
  return NextResponse.next();
}
// Only the anonymous health result is exempt; APIs, uploads and admin are gated.
export const config = { matcher: ['/((?!api/health$|_next/static|_next/image|favicon.ico).*)'] };
