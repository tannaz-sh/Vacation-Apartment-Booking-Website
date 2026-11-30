import { pageMetadata } from '@/lib/content';
import { LegalNotice } from '@/components/legal-notice';

export async function generateMetadata() { return { ...await pageMetadata('buchungsbedingungen', 'Buchungs- und Stornierungsbedingungen'), robots: { index: false, follow: false } }; }
export default function Buchungsbedingungen() {
  return <LegalNotice title="Buchungs- und Stornierungsbedingungen" />;
}
