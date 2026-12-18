import Link from 'next/link';
import { getPage } from '@/lib/content';
import { EditorialContent } from './editorial-content';
export async function LegalNotice({ title }: { title: string }) {
  const slug = title === 'Impressum' ? 'impressum' : title.startsWith('Datenschutz') ? 'datenschutz' : 'buchungsbedingungen';
  const page = await getPage(slug);
  if (page) return <EditorialContent page={page}/>;
  if (slug === 'buchungsbedingungen') return <article className="editorial-content">
    <h1>{title}</h1>
    <p>Die Zahlungs- und Stornierungsbedingungen für Ihren Aufenthalt finden Sie im Buchungsformular von Smoobu.</p>
    <p>Wählen Sie Ihre Ferienwohnung aus und klicken Sie auf „Buchen“. Geben Sie Ihre Reisedaten und die Gästezahl ein.
      Bitte lesen Sie die Bedingungen des Angebots vor dem Abschluss der Buchung.</p>
    <Link className="button" href="/ferienwohnungen">Ferienwohnungen ansehen</Link>
  </article>;
  return <><h1>{title}</h1><p>Entwurf – der freigegebene Text des Betreibers steht noch aus. Diese Vorschau ist nicht zur Veröffentlichung bestimmt.</p></>;
}
