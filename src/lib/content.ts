import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import type { Apartment } from './domain';
import type { Media, Page } from '../payload-types';
import { cmsConfigured } from './cms-settings';
import { contactConfigured } from './mail-settings';
import { combinedFacts, propertyReader } from './smoobu-apartments';
import { searchMetadata } from './publication';

export const fixturesEnabled = process.env.DEVELOPMENT_FIXTURES === 'true' && process.env.NODE_ENV !== 'production';
// Explicit development fixtures; never real accommodation inventory.
const fixtures: Apartment[] = [
  { slug: 'demo-bergzeit', title: 'Demo: Bergzeit', description: 'Entwicklungsbeispiel für eine Ferienwohnung. Kein buchbares Angebot.', capacity: 2, bedrooms: 1, amenities: ['WLAN', 'Küche'], smoobuApartmentId: null, status: 'published', fixture: true },
  { slug: 'demo-waldblick', title: 'Demo: Waldblick', description: 'Entwicklungsbeispiel für die Filterfunktion. Kein buchbares Angebot.', capacity: 4, bedrooms: 2, amenities: ['WLAN', 'Küche', 'Balkon'], smoobuApartmentId: null, status: 'published', fixture: true },
];
async function contentClient() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('../payload.config')]);
  return getPayload({ config });
}

function mediaPath(raw: string | null | undefined) {
  if (!raw) return null;
  // Files are delivered by the access-controlled CMS endpoint, never by a public folder.
  const expectedOrigin = process.env.SITE_URL || 'http://127.0.0.1:3000';
  try {
    const url = new URL(raw, expectedOrigin);
    if (url.origin !== new URL(expectedOrigin).origin || !url.pathname.startsWith('/api/cms/media/file/')) return null;
    return url.pathname;
  } catch { return null; }
}
export function publicImage(media: number | Media | null | undefined, caption = '') {
  if (!media || typeof media !== 'object' || !media.approved || !media.alt) return null;
  const url = mediaPath(media.url);
  if (!url) return null;
  return { url, thumbnail: mediaPath(media.sizes?.card?.url) ?? url, alt: media.alt, caption, credit: media.credit || '' };
}

const publishedApartments = cache(async () => {
  await connection();
  if (!cmsConfigured()) return [];
  const payload = await contentClient();
  const result = await payload.find({ collection: 'apartments', overrideAccess: false, user: null,
    draft: false, pagination: false, depth: 1, sort: ['-featured', 'order', 'title'],
    where: { _status: { equals: 'published' } } });
  return result.docs;
});

// Booking only needs the approved ID and name. Do not wait for the detail API
// or allow a transient provider outage to change which unit opens.
export const bookingMappings = cache(async () => {
  const docs = await publishedApartments();
  return docs.map(doc => ({
    slug: doc.slug, title: doc.title || 'Ferienwohnung', smoobuApartmentId: doc.smoobuApartmentId || null,
  }));
});

export const getApartments = cache(async (): Promise<Apartment[]> => {
  const docs = await publishedApartments();
  if (!cmsConfigured()) return fixturesEnabled ? fixtures : [];
  // Ambiguous mappings must not put another unit's facts or prices on a card.
  const counts = new Map<string, number>();
  for (const { smoobuApartmentId: id } of docs) {
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const records = await Promise.all(docs.map(async (doc): Promise<Apartment | null> => {
    const id = doc.smoobuApartmentId;
    const smoobuApartmentId = id && counts.get(id) === 1 ? id : null;
    const remote = await propertyReader.facts(smoobuApartmentId);
    const facts = combinedFacts({ capacity: doc.capacity, bedrooms: doc.bedrooms,
      amenities: (doc.amenities || []).map(item => item.label) }, remote);
    if (!doc.title || facts.capacity == null || facts.bedrooms == null) return null;
    return {
      slug: doc.slug, title: doc.title, description: doc.description,
      ...facts, capacity: facts.capacity, bedrooms: facts.bedrooms,
      areaSqm: doc.areaSqm && doc.areaSqm > 0 ? doc.areaSqm : undefined,
      smoobuApartmentId, status: 'published', fixture: false,
      gallery: (doc.gallery || []).flatMap(item => { const image = publicImage(item.image, item.caption || ''); return image ? [image] : []; }),
      arrival: doc.arrival || '', houseRules: doc.houseRules || '', featured: doc.featured || false,
      seo: { title: doc.seo?.title || undefined, description: doc.seo?.description || undefined },
    };
  }));
  return records.filter((r): r is Apartment => r !== null);
});

export const getPage = cache(async (slug: Page['slug']): Promise<Page | null> => {
  await connection();
  if (!cmsConfigured()) return null;
  const payload = await contentClient();
  const result = await payload.find({ collection: 'pages', overrideAccess: false, user: null,
    draft: false, depth: 1, limit: 1, where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] } });
  return result.docs[0] || null;
});

export const contactAvailable = cache(async () => cmsConfigured() && contactConfigured() && Boolean(await getPage('datenschutz')));

export async function pageMetadata(slug: Page['slug'], fallback: string) {
  const page = await getPage(slug);
  const path = slug === 'home' ? '/' : slug === 'kontakt' || slug === 'ueber-uns' ? '/' + slug : null;
  return { title: page?.seo?.title || page?.title || fallback,
    ...searchMetadata(page ? path : null),
    description: page?.seo?.description || page?.intro?.slice(0, 180) || undefined };
}
