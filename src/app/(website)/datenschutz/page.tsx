import { LegalNotice } from '@/components/legal-notice';

export const metadata = { title: 'Datenschutzerklärung', robots: { index: false, follow: false } };
export default function Datenschutz() {
  return <LegalNotice title="Datenschutzerklärung" />;
}
