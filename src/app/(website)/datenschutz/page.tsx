import { pageMetadata } from '@/lib/content';
import { LegalNotice } from '@/components/legal-notice';

export async function generateMetadata() { return { ...await pageMetadata('datenschutz', 'Datenschutzerklärung'), robots: { index: false, follow: false } }; }
export default function Datenschutz() {
  return <LegalNotice title="Datenschutzerklärung" />;
}
