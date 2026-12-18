import { siteName } from '@/lib/brand';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookingLink } from '@/components/booking-link';
import './globals.css';
import { MobileNavigation } from '@/components/mobile-navigation';
import { SupportWidget } from '@/components/support-widget';
import { getSupportContent } from '@/lib/support-content';
import { publicOrigin } from '@/lib/publication';
export const metadata: Metadata = {
  title: { default: siteName, template: `%s | ${siteName}` },
  description: 'Ferienwohnungen und kurze Auszeiten in Winterberg im Sauerland.',
  // Only routes with published content opt in. Booking and legal pages stay private to search.
  robots: { index: false, follow: false },
};
const navigation = [{href:'/ferienwohnungen',label:'Ferienwohnungen'},{href:'/ueber-uns',label:'Über uns'},{href:'/faq',label:'FAQ'},{href:'/kontakt',label:'Kontakt'}];
export default async function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  const support = await getSupportContent();
  return <html lang="de"><body><a className="skip" href="#inhalt">Zum Inhalt</a>
    {!publicOrigin() && <div className="notice">Entwicklungsvorschau · Inhalte noch nicht freigegeben</div>}
    <header className="site-header"><div className="container header-inner"><Link className="brand" href="/" aria-label={siteName}>
      <span className="brand-name">Design Apartments</span>
      <small>Winterberg</small>
    </Link><nav className="desktop-nav" aria-label="Hauptnavigation">{navigation.map(n=><Link key={n.href} href={n.href}>{n.label}</Link>)}</nav><BookingLink className="button header-action"/><MobileNavigation items={navigation}/></div></header>
    <main className="page-content" id="inhalt">{children}</main>
    <footer className="site-footer"><div className="container"><div className="footer-grid"><div className="footer-brand"><span className="brand-name">{siteName}</span><p>Ferienwohnungen und kleine Auszeiten.<br/>Winterberg · Sauerland</p></div><div><div className="footer-label">Ihr Aufenthalt</div><nav aria-label="Unterkünfte"><Link href="/ferienwohnungen">Ferienwohnungen</Link><BookingLink/><Link href="/faq">Häufige Fragen</Link></nav></div><div><div className="footer-label">Persönlich & regional</div><nav aria-label="Über unsere Gastgeber"><Link href="/ueber-uns">Über uns</Link><Link href="/kontakt">Kontakt aufnehmen</Link></nav></div></div><div className="footer-bottom"><nav aria-label="Rechtliche Informationen"><Link href="/impressum">Impressum</Link><Link href="/datenschutz">Datenschutz</Link><Link href="/buchungsbedingungen">Buchungsbedingungen</Link></nav><p>© {siteName}</p></div></div></footer>
    <SupportWidget {...support}/>
  </body></html>;
}
