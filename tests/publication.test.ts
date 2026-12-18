import test from 'node:test';
import assert from 'node:assert/strict';
import { productionOrigin, publicOrigin, publishedPaths, searchMetadata } from '../src/lib/publication.ts';
import { listingFilters } from '../src/lib/listing-filters.ts';
import { stagingAccess } from '../src/lib/staging-access.ts';

const launch = {
  NODE_ENV: 'production', STAGING_MODE: 'false', DEVELOPMENT_FIXTURES: 'false',
  SITE_URL: 'https://designapartments-winterberg.de', SITE_INDEXABLE: 'true',
};
const hidden = { robots: { index: false, follow: false } };

test('only an explicit release on the canonical origin permits indexing', () => {
  assert.equal(publicOrigin(launch), productionOrigin);
  for (const key of Object.keys(launch)) {
    for (const value of [undefined, '', 'unexpected']) {
      assert.equal(publicOrigin({ ...launch, [key]: value }), null);
    }
  }
  for (const SITE_URL of ['http://designapartments-winterberg.de', 'https://preview.onrender.com',
    productionOrigin + '.example.org', productionOrigin + '/private', productionOrigin + '?preview=true']) {
    assert.deepEqual(searchMetadata('/', { ...launch, SITE_URL }), hidden);
  }
  assert.equal(publicOrigin({ ...launch, NODE_ENV: 'development' }), null);
  assert.equal(publicOrigin({ ...launch, SITE_INDEXABLE: 'false' }), null);
  assert.equal(publicOrigin({ ...launch, DEVELOPMENT_FIXTURES: 'true' }), null);
});

test('private staging wins even if indexing is accidentally requested', () => {
  const env = { ...launch, STAGING_MODE: 'true' };
  assert.equal(publicOrigin(env), null);
  assert.deepEqual(searchMetadata('/', env), hidden);
  assert.equal(stagingAccess(null, env), 'unavailable');
  const configured = { ...env, STAGING_ACCESS_USER: 'review', STAGING_ACCESS_PASSWORD: 'local-only-test-passphrase' };
  assert.equal(stagingAccess(null, configured), 'required');
  const auth = Buffer.from('review:' + configured.STAGING_ACCESS_PASSWORD).toString('base64');
  assert.equal(stagingAccess('Basic ' + auth, configured), 'allowed');
  assert.equal(publicOrigin(configured), null);
});

test('published paths omit placeholders, drafts, fixtures, unsafe segments and duplicate URLs', () => {
  const first = { slug: 'haus-1', status: 'published', fixture: false };
  const empty = { home: false, about: false, contact: false, faq: false, listings: [
    { ...first, status: 'draft' }, { ...first, fixture: true }, { ...first, slug: '../admin' },
    { ...first, slug: 'a?test' }, { ...first, slug: 'a/b' },
  ] };
  assert.deepEqual(publishedPaths(empty), []);
  const listings = [...empty.listings, first, first, { ...first, slug: 'haus-2' }];
  assert.deepEqual(publishedPaths({ ...empty, listings, contact: true }), [
    '/ferienwohnungen', '/ferienwohnungen/haus-1', '/ferienwohnungen/haus-2', '/kontakt',
  ]);
  assert.deepEqual(publishedPaths({ ...empty, home: true, about: true, faq: true }), ['/', '/ueber-uns', '/faq']);
  assert.deepEqual(searchMetadata(null, launch), hidden);
  assert.deepEqual(searchMetadata('/ferienwohnungen/haus-1', launch), {
    robots: { index: true, follow: true }, alternates: { canonical: productionOrigin + '/ferienwohnungen/haus-1' },
  });
});

test('published inventory replaces example filters and the six-guest preview ceiling', () => {
  assert.equal(listingFilters([], true).maxGuests, 6);
  assert.deepEqual(listingFilters([]), { amenities: [], maxGuests: 0 });
  assert.deepEqual(listingFilters([{ capacity: 2, amenities: [] }], true), { amenities: [], maxGuests: 2 });
  assert.deepEqual(listingFilters([{ capacity: 8, amenities: ['Sauna', 'Garten'] },
    { capacity: 3, amenities: ['Sauna'] }]), { maxGuests: 8, amenities: ['Garten', 'Sauna'] });
});
