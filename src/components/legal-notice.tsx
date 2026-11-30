import { getPage } from '@/lib/content';
import { EditorialContent } from './editorial-content';
export async function LegalNotice({ title }: { title: string }) {
  const slug = title === 'Impressum' ? 'impressum' : title.startsWith('Datenschutz') ? 'datenschutz' : 'buchungsbedingungen';
  const page = await getPage(slug);
  if (page) return <EditorialContent page={page}/>;
  return <><h1>{title}</h1><p>Entwurf – der freigegebene Text des Betreibers steht noch aus. Diese Vorschau ist nicht zur Veröffentlichung bestimmt.</p></>;
}
