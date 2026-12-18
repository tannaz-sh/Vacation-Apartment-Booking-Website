import 'server-only';
import { Suspense } from 'react';
import { createPriceLookup } from '@/lib/smoobu-prices';
import type { Apartment } from '@/lib/domain';

const lookup = createPriceLookup(process.env, (url, init) => fetch(url, init));
const currency = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const day = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC',
});
const date = (iso: string) => day.format(new Date(iso + 'T00:00:00Z'));
type Props = { apartment: Apartment; guests: number };

async function Price({ apartment, guests }: Props) {
  const stay = await lookup(apartment, guests);
  if (!stay) return <p className="rate-note">Den Preis für Ihre Reisedaten sehen Sie im Buchungsformular.</p>;
  const { nights, total, departure } = stay;
  const flat = nights.every(n => n.rate === nights[0].rate);
  return <section className="stay-price" aria-label="Preisbeispiel">
    <div className="stay-dates">Beispiel · {date(nights[0].date)} – {date(departure)}</div>
    <div className="stay-total"><strong>{currency.format(total)}</strong> gesamt</div>
    <div>{nights.length === 1 ? '1 Nacht' : nights.length + ' Nächte'} · {guests === 1 ? '1 Gast' : guests + ' Gäste'}</div>
    {flat ? <div className="stay-base">Basispreis pro Nacht <strong>{currency.format(nights[0].rate)}</strong></div>
      : <details className="stay-base"><summary>Basispreis der ersten Nacht <strong>{currency.format(nights[0].rate)}</strong></summary>
        <ul>{nights.map(n => <li key={n.date}>{date(n.date)} · {currency.format(n.rate)}</li>)}</ul>
      </details>}
    {stay.minimumStay && <small>Bei dieser Anreise mindestens {stay.minimumStay === 1 ? '1 Nacht' : stay.minimumStay + ' Nächte'}.</small>}
    <small>Der Gesamtpreis kann weitere Kosten enthalten. Für Ihren Zeitraum gilt das Angebot im Buchungsformular.</small>
  </section>;
}

export function NightlyPrice(props: Props) {
  if (props.apartment.fixture) return null;
  return <Suspense fallback={<p className="rate-note" role="status">Preis wird geladen …</p>}>
    <Price {...props}/>
  </Suspense>;
}
