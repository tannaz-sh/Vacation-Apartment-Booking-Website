import { siteName } from '@/lib/brand';
import type { Metadata } from 'next';
import NotFound from './(website)/not-found';
import './(website)/globals.css';

export const metadata: Metadata = {
  title: `Seite nicht gefunden | ${siteName}`,
  robots: { index: false, follow: false },
};

// Unmatched routes cannot inherit either of the application's root layouts.
export default function GlobalNotFound() {
  return <html lang="de"><body><main className="page-content">
    <p className="eyebrow">{siteName}</p>
    <NotFound />
  </main></body></html>;
}
