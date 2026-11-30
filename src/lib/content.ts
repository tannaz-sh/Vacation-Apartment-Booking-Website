import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import type { Apartment } from './domain';
import type { Media, Page } from '../payload-types';
import { cmsConfigured } from './cms-settings';
import { contactConfigured } from './mail-settings';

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

export function publicImage(media: number | Media | null | undefined, caption = '') {
  if (!media || typeof media !== 'object' || !media.approved || !media.url || !media.alt) return null;
  // Files are delivered by the access-controlled CMS endpoint, never by a public folder.
  const expectedOrigin = process.env.SITE_URL || 'http://127.0.0.1:3000';
  try {
    const url = new URL(media.url, expectedOrigin);
    if (url.origin !== new URL(expectedOrigin).origin || !url.pathname.startsWith('/api/cms/media/file/')) return null;
    return { url: url.pathname, alt: media.alt, caption, credit: media.credit || '' };
  } catch { return null; }
}

export const getApartments = cache(async (): Promise<Apartment[]> => {
  await connection();
  if (!cmsConfigured()) return fixturesEnabled ? fixtures : [];
  const payload = await contentClient();
  const result = await payload.find({ collection: 'apartments', overrideAccess: false, user: null,
    draft: false, pagination: false, depth: 1, sort: ['-featured', 'order', 'title'],
    where: { _status: { equals: 'published' } } });
  return result.docs.map(doc => ({
    slug: doc.slug, title: doc.title, description: doc.description, capacity: doc.capacity,
    bedrooms: doc.bedrooms, amenities: (doc.amenities || []).map(item => item.label),
    smoobuApartmentId: doc.smoobuApartmentId || null, status: 'published', fixture: false,
    gallery: (doc.gallery || []).flatMap(item => { const image = publicImage(item.image, item.caption || ''); return image ? [image] : []; }),
    arrival: doc.arrival || '', houseRules: doc.houseRules || '', featured: doc.featured || false,
    seo: { title: doc.seo?.title || undefined, description: doc.seo?.description || undefined },
  }));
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
  return { title: page?.seo?.title || page?.title || fallback,
    description: page?.seo?.description || page?.intro?.slice(0, 180) || undefined };
}
