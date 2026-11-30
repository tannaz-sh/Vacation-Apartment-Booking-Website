import { pageMetadata } from '@/lib/content';
import { LegalNotice } from '@/components/legal-notice';

export async function generateMetadata() { return { ...await pageMetadata('impressum', 'Impressum'), robots: { index: false, follow: false } }; }
export default function Impressum() {
  return <LegalNotice title="Impressum" />;
}
