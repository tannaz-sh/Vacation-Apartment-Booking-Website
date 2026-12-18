import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ApartmentGallery } from '@/components/apartment-gallery';
import { ApartmentFacts } from '@/components/apartment-facts';
import { BookingLink } from '@/components/booking-link';
import { NightlyPrice } from '@/components/nightly-price';
import { getApartments } from '@/lib/content';
import { listingPath, searchMetadata } from '@/lib/publication';
export async function generateMetadata({ params }: { params: Promise<{slug: string}> }) {
  const { slug } = await params;
  const apartment = (await getApartments()).find(a => a.slug === slug);
  return { title: apartment?.seo?.title || apartment?.title || 'Unterkunft nicht gefunden',
    ...searchMetadata(apartment ? listingPath(apartment) : null),
    description: apartment?.seo?.description || apartment?.description.slice(0, 180) };
}
export default async function Apartment({params, searchParams}: {
  params: Promise<{slug: string}>;
  searchParams: Promise<{gaeste?: string | string[]}>;
}) {
  const {slug} = await params;
  const apartment = (await getApartments()).find(a => a.slug === slug);
  if (!apartment) notFound();
  const { gaeste } = await searchParams;
  const requested = typeof gaeste === 'string' && /^[1-9]\d?$/.test(gaeste) ? Number(gaeste) : 1;
  const guests = requested <= apartment.capacity ? requested : 1;
  return <><Link href={`/ferienwohnungen?gaeste=${guests}`}>Alle Ferienwohnungen</Link><h1>{apartment.title}</h1>
    {apartment.fixture && <p role="note">Entwicklungsbeispiel · Kein buchbares Angebot</p>}
    <div className="rental-detail">
      <ApartmentGallery key={apartment.slug} title={apartment.title} images={apartment.gallery ?? []}/>
      <aside className="rental-booking">
        <h2>Ihr Aufenthalt</h2>
        <ApartmentFacts apartment={apartment}/>
        {apartment.fixture ? <p>Dieses Entwicklungsbeispiel kann nicht gebucht werden.</p> : <>
          {requested > apartment.capacity
            ? <p>Die gewünschte Gästezahl übersteigt die Kapazität dieser Wohnung.</p>
            : <NightlyPrice apartment={apartment} guests={guests}/>}
          <BookingLink slug={apartment.slug} className="button"/>
          <small className="booking-disclosure">Mit „Buchen“ laden Sie das Formular von Smoobu. <Link href="/datenschutz">Datenschutz</Link></small>
        </>}
      </aside>
      <div className="rental-copy">
        <p className="preserve-lines">{apartment.description}</p>
        {!!apartment.beds?.length && <><h2>Schlafmöglichkeiten</h2><ul>{apartment.beds.map(item => <li key={item}>{item}</li>)}</ul></>}
        {!!apartment.amenities.length && <><h2>Ausstattung</h2><ul>{apartment.amenities.map(a => <li key={a}>{a}</li>)}</ul></>}
        {apartment.arrival && <><h2>Anreise</h2><p className="preserve-lines">{apartment.arrival}</p></>}
        {apartment.houseRules && <><h2>Hausregeln</h2><p className="preserve-lines">{apartment.houseRules}</p></>}
      </div>
    </div>
    {!apartment.fixture && <section className="rental-booking-end">
      <div><h2>{apartment.title}</h2>
        <small>Mit „Buchen“ öffnen Sie das Smoobu-Formular für diese Wohnung. <Link href="/datenschutz">Datenschutz</Link></small>
      </div>
      <BookingLink slug={apartment.slug} className="button"/>
    </section>}
  </>;
}
