import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getApartments } from '@/lib/content';
export async function generateMetadata({ params }: { params: Promise<{slug: string}> }) {
  const { slug } = await params;
  const apartment = (await getApartments()).find(a => a.slug === slug);
  return { title: apartment?.seo?.title || apartment?.title || 'Unterkunft nicht gefunden',
    description: apartment?.seo?.description || apartment?.description.slice(0, 180) };
}
export default async function Apartment({params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  const apartment = (await getApartments()).find(a => a.slug === slug);
  if (!apartment) notFound();
  return <><Link href="/ferienwohnungen">Alle Ferienwohnungen</Link><h1>{apartment.title}</h1>
    {apartment.fixture && <p role="note">Entwicklungsbeispiel · Kein buchbares Angebot</p>}
    {!!apartment.gallery?.length && <div className="apartment-gallery">{apartment.gallery.map((image, index) => <figure key={`${image.url}-${index}`}><Image src={image.url} alt={image.alt} width={1200} height={800} unoptimized className="content-image"/>{(image.caption || image.credit) && <figcaption>{[image.caption, image.credit].filter(Boolean).join(' · ')}</figcaption>}</figure>)}</div>}
    <p className="preserve-lines">{apartment.description}</p><h2>Ausstattung</h2><ul>{apartment.amenities.map(a => <li key={a}>{a}</li>)}</ul><p>Bis zu {apartment.capacity} Gäste · {apartment.bedrooms} Schlafzimmer</p>
    {apartment.arrival && <><h2>Anreise</h2><p className="preserve-lines">{apartment.arrival}</p></>}
    {apartment.houseRules && <><h2>Hausregeln</h2><p className="preserve-lines">{apartment.houseRules}</p></>}
    <h2>Buchung</h2>{apartment.fixture ? <p>Dieses Entwicklungsbeispiel kann nicht gebucht werden.</p> : <><p>Verfügbarkeit, verbindliche Preise und Bedingungen finden Sie im Buchungsformular für diese Unterkunft.</p><Link href={{ pathname: '/buchen', query: { unterkunft: apartment.slug } }} className="button">Verfügbarkeit prüfen</Link></>}</>;
}
