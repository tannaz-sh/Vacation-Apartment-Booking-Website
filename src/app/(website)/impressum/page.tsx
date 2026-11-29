import { LegalNotice } from '@/components/legal-notice';

export const metadata = { title: 'Impressum', robots: { index: false, follow: false } };
export default function Impressum() {
  return <LegalNotice title="Impressum" />;
}
