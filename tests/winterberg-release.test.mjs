import { test } from 'node:test';
import assert from 'node:assert/strict';
import { release } from '../scripts/winterberg-release.mjs';

const preview = 'https://rf-sauerland-form-test-cjwe.onrender.com';
const apex = 'https://designapartments-winterberg.de';
const service = 'srv-dc7k2cp7lnhs73c0o7ng';
const commit = { id: '3259122ff349d46db0f34fc1759cf858c8b5881e' };
const unit = { _status: 'published', title: 'Talblick', description: 'Südseite mit Balkon.', slug: 'talblick', smoobuApartmentId: '512345' };
const publish = ['--publish-approved', unit.smoobuApartmentId];
const protectedEnv = { SITE_URL: preview, SITE_INDEXABLE: 'false', STAGING_MODE: 'true' };

function fixture(options = {}) {
  const writes = [];
  const env = { ...protectedEnv, DEVELOPMENT_FIXTURES: 'false', STAGING_ACCESS_USER: 'preview',
    STAGING_ACCESS_PASSWORD: 'simulated-access-only', ...options.env };
  let deployments = 0;
  let gated = env.STAGING_MODE === 'true';
  const metadata = { id: service, autoDeploy: 'no', branch: 'review/quality-gate',
    serviceDetails: { url: preview, disk: { mountPath: '/var/data/media' } } };
  const html = '<article class="editorial-content"><h1>Title</h1><p class="lead preserve-lines">Content</p></article>';
  async function mock(url, init) {
    const { origin, pathname } = new URL(url);
    assert.equal(init.redirect, 'manual');
    const auth = init.headers?.Authorization;
    if (origin === 'https://api.render.com') {
      assert.equal(auth, 'Bearer simulated');
      const base = '/v1/services/' + service;
      assert.ok(pathname.startsWith(base));
      const path = pathname.slice(base.length);
      if (init.method !== 'GET') writes.push(path);
      if (!path) return Response.json({ ...metadata, ...options.service });
      if (path === '/deploys' && init.method === 'GET') {
        return Response.json([{ deploy: { id: 'dep-initial', status: 'live', commit, ...options.last } }]);
      }
      if (path === '/deploys' && init.method === 'POST') {
        assert.deepEqual(JSON.parse(init.body), { commitId: commit.id });
        deployments++;
        return Response.json({ id: 'dep-' + deployments });
      }
      if (path === '/deploys/dep-' + deployments) {
        gated = env.STAGING_MODE === 'true';
        return Response.json({ status: 'live', commit });
      }
      assert.ok(path.startsWith('/env-vars/'));
      const key = path.split('/').pop();
      if (init.method === 'PUT') {
        assert.ok(Object.hasOwn(protectedEnv, key));
        if (writes.length === options.failAt) return new Response(null, { status: 503 });
        env[key] = JSON.parse(init.body).value;
      }
      return Response.json({ key, value: env[key] });
    }
    if (auth) {
      assert.equal(origin, preview);
      assert.match(auth, /^Basic /);
    }
    if (origin === 'https://www.designapartments-winterberg.de') {
      return Response.redirect(options.redirect || apex, 301);
    }
    assert.ok([preview, apex].includes(origin));
    if (origin === apex && options.noDns) throw new Error('DNS unavailable');
    if (pathname === '/api/health') return Response.json({ status: 'ok' });
    if (gated && !auth) return new Response('', { status: 401, headers: { 'www-authenticate': 'Basic realm="Website-Vorschau"' } });
    if (pathname === '/api/cms/apartments') {
      const docs = options.units || [unit];
      return Response.json({ docs, totalDocs: docs.length, hasNextPage: !!options.more });
    }
    if (pathname === '/buchen') {
      assert.equal(new URL(url).search, '?unterkunft=talblick');
      return new Response(options.booking || 'Ihre Unterkunft direkt hier buchen');
    }
    assert.ok(['/datenschutz', '/impressum'].includes(pathname));
    if (!gated && options.badPublic) return new Response('Error', { status: 503 });
    return new Response(options[pathname] || html);
  }
  return { env, writes, run: args => release(args, 'simulated', mock, async () => {}) };
}

test('check is read only and approval is explicit', async () => {
  const f = fixture({
    '/impressum': '<article class="editorial-content"><h1>Impressum</h1><section><p class="preserve-lines">Example</p></section></article>',
  });
  await f.run(['--check', '512345']);
  for (const args of [[], ['--publish'], ['--publish-approved'], [...publish, '512345']]) {
    await assert.rejects(f.run(args));
  }
  assert.deepEqual(f.writes, []);
});
for (const [label, options] of Object.entries({
  'missing DNS': { noDns: true },
  'wrong redirect': { redirect: 'https://example.invalid' },
  'unknown commit': { last: { commit: { id: 'other' } } },
  'running deployment': { last: { status: 'build_in_progress' } },
  'other branch': { service: { branch: 'main' } },
  'fixtures enabled': { env: { DEVELOPMENT_FIXTURES: 'true' } },
  'draft': { '/datenschutz': '<h1>Entwurf</h1>' },
  'placeholder': { '/impressum': '<article class="editorial-content"><p class="preserve-lines">Mustertext</p></article>' },
  'empty inventory': { units: [] },
  'partial inventory': { more: true },
  'withdrawn listing': { units: [{ ...unit, _status: 'draft' }] },
  'missing description': { units: [{ ...unit, description: undefined }] },
  'punctuation-only description': { units: [{ ...unit, description: ' /// ' }] },
  'wrong ID': { units: [{ ...unit, smoobuApartmentId: '512344' }] },
  'disabled booking shell': { booking: 'Online-Buchung derzeit nicht verfügbar' },
  'reused ID': { units: [unit, { ...unit, slug: 'berg' }] },
  'test ID': { units: [{ ...unit, smoobuApartmentId: '81001' }] },
})) {
  test('no changes for ' + label, async () => {
    const f = fixture(options);
    await assert.rejects(f.run(publish));
    assert.deepEqual(f.writes, []);
  });
}
test('one pinned deploy with access changed last and no full environment replacement', async () => {
  const f = fixture();
  await f.run(publish);
  assert.deepEqual(f.writes, ['/env-vars/SITE_URL', '/env-vars/SITE_INDEXABLE', '/env-vars/STAGING_MODE', '/deploys']);
  assert.equal(f.env.STAGING_MODE, 'false');
  assert.equal(f.env.SITE_URL, apex);
  assert.equal(f.env.SITE_INDEXABLE, 'true');
});
for (const options of [{ failAt: 2 }, { badPublic: true }]) {
  test('restores protection after ' + (options.failAt ? 'interrupted save' : 'failed public probe'), async () => {
    const f = fixture(options);
    await assert.rejects(f.run(publish), /Verified access protection/);
    for (const [key, value] of Object.entries(protectedEnv)) assert.equal(f.env[key], value);
    assert.equal(f.writes.filter(path => path === '/deploys').length, options.failAt ? 0 : 2);
  });
}
test('explicit protection does not depend on CMS content', async () => {
  const f = fixture({ env: { STAGING_MODE: 'false', SITE_URL: apex, SITE_INDEXABLE: 'true' }, units: [] });
  await f.run(['--protect']);
  assert.equal(f.writes[0], '/env-vars/STAGING_MODE');
  assert.equal(f.env.STAGING_MODE, 'true');
});
