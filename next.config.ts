import type { NextConfig } from 'next';
import { withPayload } from '@payloadcms/next/withPayload';
import { photoRequestBytes } from './src/lib/photo-upload.ts';
const config: NextConfig = {
  poweredByHeader: false,
  // The public site and Payload have separate root layouts.
  experimental: { globalNotFound: true, proxyClientMaxBodySize: photoRequestBytes },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
    ] }, { source: '/api/:path*', headers: [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
    ] }];
  },
};
export default withPayload(config);
