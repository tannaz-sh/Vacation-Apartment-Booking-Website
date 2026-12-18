import type { MetadataRoute } from 'next';
import { getApartments, getPage } from '@/lib/content';
import { publicOrigin, publishedPaths } from '@/lib/publication';
import { getSupportContent } from '@/lib/support-content';

export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = publicOrigin();
  if (!origin) return [];
  const [home, about, contact, support, listings] = await Promise.all([
    getPage('home'), getPage('ueber-uns'), getPage('kontakt'), getSupportContent(), getApartments(),
  ]);
  return publishedPaths({
    home: !!home, about: !!about, contact: !!contact, faq: support.topics.length > 0, listings,
  }).map(path => ({ url: origin + path }));
}
