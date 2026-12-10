import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingEmbed } from '@/components/booking-embed';
import { configuredBookingEmbed, smoobuApartmentEmbedUrl, smoobuEmbedUrl } from '@/lib/booking-embed';
import { getApartments } from '@/lib/content';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Buchung' };
export default async function Booking({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { unterkunft } = await searchParams;
  let apartment = null;
  if (unterkunft !== undefined) {
    if (typeof unterkunft !== 'string' || !unterkunft) notFound();
    apartment = (await getApartments()).find(item => item.slug === unterkunft && !item.fixture) ?? null;
    if (!apartment) notFound();
  }
  const configuredUrl = process.env.SMOOBU_EMBED_URL ?? configuredBookingEmbed;
  const url = apartment
    ? smoobuApartmentEmbedUrl(configuredUrl, apartment.smoobuApartmentId)
    : smoobuEmbedUrl(configuredUrl);
  return <><div className="breadcrumbs"><Link href="/">Startseite</Link> / Buchung</div><div className="eyebrow">IHRE REISE BEGINNT HIER</div><h1>Verfügbarkeit & Buchung</h1>
    {apartment ? <><h2>{apartment.title}</h2><p>Prüfen Sie die Verfügbarkeit dieser Unterkunft für Ihre Reisedaten im Formular auf dieser Seite. Preise, Bedingungen und Buchungsbestätigung werden von Smoobu bereitgestellt.</p><p><Link href="/buchen">Alle Unterkünfte durchsuchen</Link></p></>
      : <p>Wählen Sie Ihre Unterkunft und Reisedaten im Formular auf dieser Seite. Preise, Bedingungen und Buchungsbestätigung werden von Smoobu bereitgestellt.</p>}
    {url ? <BookingEmbed key={url} url={url}/> : <div className="status-panel" role="status"><h2>Online-Buchung derzeit nicht verfügbar</h2>
      <p>{apartment ? 'Das Buchungsformular für diese Unterkunft ist derzeit nicht verfügbar. Nutzen Sie die Suche über alle Unterkünfte oder nehmen Sie Kontakt auf.' : 'Bitte nehmen Sie Kontakt auf.'} Es wurde keine Reservierung vorgenommen.</p><Link href="/kontakt">Zum Kontakt</Link></div>}
  </>;
}
