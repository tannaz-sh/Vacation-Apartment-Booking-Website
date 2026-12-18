// Only the approved origin may appear in public search results. Never derive it
// from a request, a Render preview URL or the presence of a CMS connection.
export const productionOrigin = 'https://designapartments-winterberg.de';
type Environment = Record<string, string | undefined>;

export function publicOrigin(env: Environment = process.env) {
  return env.NODE_ENV === 'production' && env.STAGING_MODE === 'false' &&
    env.DEVELOPMENT_FIXTURES === 'false' && env.SITE_INDEXABLE === 'true' &&
    env.SITE_URL === productionOrigin ? productionOrigin : null;
}

type Listing = { slug: string; status: string; fixture: boolean };
export function listingPath(item: Listing) {
  return item.status === 'published' && !item.fixture && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)
    ? `/ferienwohnungen/${item.slug}` : null;
}

export function searchMetadata(path: string | null, env: Environment = process.env) {
  const origin = publicOrigin(env);
  if (!origin || !path) return { robots: { index: false, follow: false } };
  return { robots: { index: true, follow: true }, alternates: { canonical: origin + path } };
}

export function publishedPaths(content: {
  home: boolean; about: boolean; contact: boolean; faq: boolean; listings: Listing[];
}) {
  const paths = new Set<string>();
  if (content.home) paths.add('/');
  for (const item of content.listings) {
    const path = listingPath(item);
    if (path) {
      paths.add('/ferienwohnungen');
      paths.add(path);
    }
  }
  if (content.about) paths.add('/ueber-uns');
  if (content.contact) paths.add('/kontakt');
  if (content.faq) paths.add('/faq');
  return [...paths];
}
