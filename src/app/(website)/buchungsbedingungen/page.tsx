import { LegalNotice } from '@/components/legal-notice';

export const metadata = { title: 'Buchungs- und Stornierungsbedingungen', robots: { index: false, follow: false } };
export default function Buchungsbedingungen() {
  return <LegalNotice title="Buchungs- und Stornierungsbedingungen" />;
}
