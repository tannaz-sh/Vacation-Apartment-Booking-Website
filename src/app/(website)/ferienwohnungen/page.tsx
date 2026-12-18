import Link from 'next/link';
import { ApartmentGallery } from '@/components/apartment-gallery';
import { ApartmentFacts } from '@/components/apartment-facts';
import { NightlyPrice } from '@/components/nightly-price';
import { getApartments, fixturesEnabled } from '@/lib/content';
import { filterApartments } from '@/lib/domain';
import { listingFilters } from '@/lib/listing-filters';
import { listingPath, searchMetadata } from '@/lib/publication';

export async function generateMetadata() {
  const listings = await getApartments();
  return { title: 'Ferienwohnungen', ...searchMetadata(listings.some(listingPath) ? '/ferienwohnungen' : null) };
}
export default async function Apartments({searchParams}: {searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const params = await searchParams;
  const guests = typeof params.gaeste === 'string' && /^[1-9]\d?$/.test(params.gaeste) ? Number(params.gaeste) : 1;
  const amenity = typeof params.ausstattung === 'string' ? params.ausstattung : '';
  const all = await getApartments();
  const apartments = filterApartments(all, guests, amenity);
  const { amenities } = listingFilters(all);
  return <><div className="breadcrumbs"><Link href="/">Startseite</Link> / Ferienwohnungen</div><div className="eyebrow">FERIENDOMIZILE IM SAUERLAND</div><h1>Ferienwohnungen in Winterberg</h1><p className="lead">Finden Sie die passende Unterkunft für Ihre Auszeit.</p>{fixturesEnabled && <p role="note">Demodaten: Alle angezeigten Wohnungen sind Entwicklungsbeispiele und nicht buchbar.</p>}
    <form className="filters"><label>Gäste<input name="gaeste" type="number" min="1" max="99" defaultValue={guests}/></label><label><span id="listing-amenity-label">Ausstattung</span><select aria-labelledby="listing-amenity-label" name="ausstattung" defaultValue={amenity}><option value="">Alle</option>{amenities.map(item => <option key={item}>{item}</option>)}</select></label><button>Filtern</button><Link href="/ferienwohnungen">Zurücksetzen</Link></form>
    {apartments.length ? <div className="rental-grid">{apartments.map(a => <article className="rental-card" key={a.slug}>
      <ApartmentGallery title={a.title} images={a.gallery ?? []} compact/>
      <div className="rental-summary">
        <h2><Link href={`/ferienwohnungen/${a.slug}?gaeste=${guests}`}>{a.title}</Link></h2>
        <ApartmentFacts apartment={a}/>
        <p className="rental-excerpt">{a.description}</p>
        {!!a.amenities.length && <p>{a.amenities.join(' · ')}</p>}
        <NightlyPrice apartment={a} guests={guests}/>
        <Link className="button" href={`/ferienwohnungen/${a.slug}?gaeste=${guests}`}>Unterkunft ansehen</Link>
      </div>
    </article>)}</div> : <p className="status-panel" role="status">{all.length ? 'Keine passende Unterkunft gefunden. Bitte ändern Sie Ihre Filter.' : 'Unsere Unterkünfte werden gerade vorbereitet. Bitte schauen Sie später wieder vorbei.'}</p>}</>;
}
