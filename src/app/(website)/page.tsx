import { siteInitials, siteName } from '@/lib/brand';
import Image from 'next/image';
import Link from 'next/link';
import { BookingLink } from '@/components/booking-link';
import { ContactForm } from '@/components/contact-form';
import { getApartments, getPage, contactAvailable, pageMetadata } from '@/lib/content';
import { listingFilters } from '@/lib/listing-filters';
import { publicOrigin } from '@/lib/publication';
import { EditorialContent } from '@/components/editorial-content';

export async function generateMetadata() {
  // The layout's title template only applies to child routes.
  const metadata = await pageMetadata('home', `${siteName} | Ferienwohnungen im Sauerland`);
  const title = metadata.title.includes(siteName) ? metadata.title : `${metadata.title} | ${siteName}`;
  return { ...metadata, title };
}

function HomeHero({ title, intro }: { title?: string; intro?: string | null }) {
  return <section className="hero">
    <div className="container">
      <h1>{title ?? <>Ferienwohnungen im Sauerland. <em>Zeit für Ihre Auszeit.</em></>}</h1>
      {intro && <p className="preserve-lines">{intro}</p>}
      <div className="actions">
        <Link className="button button-light" href="/ferienwohnungen">Ferienwohnungen entdecken</Link>
        <BookingLink className="button"/>
      </div>
    </div>
  </section>;
}

async function ApartmentSearch() {
  const { amenities, maxGuests } = listingFilters(await getApartments(), !publicOrigin());
  if (!maxGuests) return <div className="container"><p className="status-panel" role="status">
    Derzeit sind keine Ferienwohnungen veröffentlicht. <Link href="/kontakt">Zum Kontakt</Link>
  </p></div>;
  return <div className="container">
    <form action="/ferienwohnungen" className="search-panel">
      <div className="panel-top"><span>Ihre Auszeit beginnt hier</span><span>Winterberg & Sauerland</span></div>
      <div className="search-fields">
        <label><span id="home-guests-label">Gäste</span>
          <select aria-labelledby="home-guests-label" name="gaeste" defaultValue="1">
            {Array.from({ length: maxGuests }, (_, i) =>
              <option value={i + 1} key={i}>{i + 1} {i === 0 ? 'Gast' : 'Gäste'}</option>)}
          </select>
        </label>
        <label><span id="home-amenity-label">Ausstattung</span>
          <select aria-labelledby="home-amenity-label" name="ausstattung" defaultValue="">
            <option value="">Alle Ausstattungen</option>
            {amenities.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <button>Unterkünfte finden</button>
      </div>
      <p className="search-note">Reisedaten, Verfügbarkeit und verbindliche Preise prüfen Sie anschließend im Buchungsformular.</p>
    </form>
  </div>;
}

async function ApartmentSpotlight() {
  // getApartments shares the search data and applies publication order and media approval.
  const apartment = (await getApartments()).find(unit => !unit.fixture && unit.gallery?.length);
  const cover = apartment?.gallery?.[0];
  if (!apartment || !cover) return null;
  return <section className="section soft-section"><div className="container">
    <div className="eyebrow">FERIENWOHNUNGEN · KURZE AUSZEITEN</div>
    <h2>Ihr Rückzugsort im Sauerland.</h2>
    <div className="feature-panel">
      <figure className="feature-photo">
        <Image src={cover.url} alt={cover.alt} fill unoptimized style={{ objectFit: 'cover' }}/>
        {cover.credit && <figcaption>{cover.credit}</figcaption>}
      </figure>
      <div className="feature-copy">
        <div className="eyebrow">WINTERBERG & UMGEBUNG</div>
        <h3>{apartment.title}</h3>
        <p>Entdecken Sie die Ausstattung der Wohnung. Im Buchungsformular sehen Sie, ob Ihr Wunschtermin frei ist und wie viel der Aufenthalt kostet.</p>
        <div className="feature-links">
          <Link className="button" href={`/ferienwohnungen/${apartment.slug}`}>Wohnung ansehen</Link>
          <Link href="/ferienwohnungen">Alle Ferienwohnungen</Link>
        </div>
      </div>
    </div>
  </div></section>;
}

export default async function Home() {
  const [page, available] = await Promise.all([getPage('home'), contactAvailable()]);
  if (page) return <div className="home">
    <HomeHero title={page.title} intro={page.intro}/>
    <ApartmentSearch/>
    <div className="container section"><EditorialContent page={{...page, intro: null}} heading={false}/></div>
    <section className="section soft-section"><div className="container"><h2>Kontakt aufnehmen</h2><ContactForm available={available}/></div></section>
  </div>;
  return <div className="home">
    <HomeHero intro="Ein paar Tage zur Ruhe kommen. Die Natur entdecken. Und einen Ort finden, an dem sich Ihr Urlaub zu Hause anfühlt."/>
    <ApartmentSearch/>
    <section className="section container"><div className="section-heading"><div><div className="eyebrow">URLAUB IN WINTERBERG</div><h2>Ein Ort zum Ankommen.<br/>Raum zum Durchatmen.</h2></div><p>Ob eine kurze Pause vom Alltag oder ein längerer Aufenthalt: Entdecken Sie das Sauerland in Ihrem eigenen Tempo.</p></div><div className="grid"><article className="card soft-card"><div className="card-mark" aria-hidden="true">{siteInitials}</div><h3>Ihre passende Unterkunft</h3><p>Kapazität und Ausstattung helfen Ihnen bei der Auswahl einer Ferienwohnung für Ihre Reisegruppe.</p><Link href="/ferienwohnungen">Unterkünfte entdecken</Link></article><article className="card soft-card"><div className="card-mark" aria-hidden="true">{siteInitials}</div><h3>Ihr Aufenthalt im Blick</h3><p>Prüfen Sie Reisedaten, Preise und Buchungsbedingungen direkt im Buchungsformular.</p><BookingLink/></article><article className="card soft-card"><div className="card-mark" aria-hidden="true">{siteInitials}</div><h3>Ihre Fragen zur Reise</h3><p>Informationen zur Unterkunft und zum Aufenthalt finden Sie in unseren häufigen Fragen.</p><Link href="/faq">Antworten finden</Link></article></div></section>
    <ApartmentSpotlight/>
    <section className="section container center"><div className="eyebrow">WINTERBERG & HOCHSAUERLAND</div><h2>Wo Wald, Weite und Auszeit eins werden.</h2><p>Neue Wege entdecken, gemeinsam Zeit verbringen und den Alltag für einen Moment hinter sich lassen.</p><div className="grid" style={{textAlign:'left'}}><article className="card"><h3>Ruhe & Natur</h3><p>Raum für einen entspannten Urlaub und Zeit, die ganz Ihnen gehört.</p></article><article className="card"><h3>Sommer & Winter</h3><p>Eine Auszeit zu Ihrer Lieblingsjahreszeit – mit Winterberg als Ausgangspunkt.</p></article><article className="card"><h3>Gemeinsam unterwegs</h3><p>Wählen Sie die passende Unterkunft für Ihre Reisegruppe und Ihre Wünsche.</p></article></div></section>
    <section className="section dark-section"><div className="container split"><div><div className="eyebrow">{siteName}</div><h2>Eine kleine Pause.<br/>Ein neues Lieblingsgefühl.</h2><p>Unser Angebot richtet sich an Gäste, die eine Ferienwohnung für ihren Aufenthalt in Winterberg suchen.</p><Link className="button button-light" href="/ueber-uns">Mehr über uns</Link></div><div><h3>Alles für Ihre Reiseplanung</h3><p>Unterkunft auswählen, Verfügbarkeit im Buchungsformular prüfen und die dort angezeigten Bedingungen vor der Buchung lesen.</p><BookingLink className="button button-soft"/></div></div></section>
    <section className="section soft-section"><div className="container"><div className="eyebrow">FRAGEN ZU IHREM AUFENTHALT</div><h2>Lassen Sie uns ins Gespräch kommen.</h2><div className="contact-layout"><aside><div className="card"><div className="brand-card-title"><span className="brand-circle" aria-hidden="true">{siteInitials}</span><div><h3>{siteName}</h3><p>WINTERBERG · SAUERLAND</p></div></div><p>Sie möchten mehr über eine Ferienwohnung oder Ihren Aufenthalt erfahren?</p><Link href="/faq">Häufige Fragen ansehen</Link></div></aside><div className="card"><ContactForm available={available}/></div></div></div></section>
  </div>;
}
