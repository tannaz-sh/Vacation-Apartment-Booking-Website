import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingEmbed } from '@/components/booking-embed';
import { configuredBookingEmbed, smoobuApartmentEmbedUrl, smoobuEmbedUrl } from '@/lib/booking-embed';
import { bookingMappings } from '@/lib/content';
import { listingGuestCount } from '@/lib/booking-intent';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Buchung' };
export default async function Booking({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { unterkunft, gaeste } = await searchParams;
  const guests = listingGuestCount(gaeste);
  let apartment = null;
  let duplicate = false;
  if (unterkunft !== undefined) {
    if (typeof unterkunft !== 'string' || !unterkunft) notFound();
    const inventory = await bookingMappings();
    apartment = inventory.find(item => item.slug === unterkunft) ?? null;
    if (!apartment) notFound();
    const selected = apartment;
    duplicate = inventory.some(other => other.slug !== selected.slug && other.smoobuApartmentId === selected.smoobuApartmentId);
  }
  const configuredUrl = process.env.SMOOBU_EMBED_URL ?? configuredBookingEmbed;
  const url = duplicate ? null : apartment
    ? smoobuApartmentEmbedUrl(configuredUrl, apartment.smoobuApartmentId, process.env.SMOOBU_SINGLE_EMBEDS)
    : smoobuEmbedUrl(configuredUrl);
  return <><div className="breadcrumbs">{apartment
    ? <Link href={`/ferienwohnungen/${apartment.slug}${guests ? '?gaeste=' + guests : ''}`}>Zurück zur Wohnung</Link>
    : <Link href="/">Startseite</Link>} / Buchung</div>
    <h1>{apartment ? apartment.title + ' buchen' : 'Verfügbarkeit & Buchung'}</h1>
    {url ? <>
      <p>{apartment ? 'Wählen Sie Ihre Reisedaten und die Gästezahl für diese Wohnung.'
        : 'Wählen Sie Ihre Unterkunft, Reisedaten und Gästezahl.'} Den Gesamtpreis und die Bedingungen sehen Sie vor dem Abschluss.</p>
      <BookingEmbed key={url} url={url} slug={apartment?.slug} title={apartment?.title}/>
    </> : <div id="buchungsformular" className="status-panel" role="status"><h2>Online-Buchung derzeit nicht verfügbar</h2>
      <p>Bitte nehmen Sie Kontakt auf. Es wurde keine Reservierung vorgenommen.</p><Link href="/kontakt">Zum Kontakt</Link></div>}
  </>;
}
