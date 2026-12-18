import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { get } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import type { Payload } from 'payload';
import { productionOrigin } from '../src/lib/publication.ts';

// Called only by cms.integration after its disposable database guard and migrations.
// Connect exclusively to loopback. The Host header simulates the final domain.
const port = 5145;
const host = new URL(productionOrigin).host;
function read(path: string, headers: Record<string, string> = {}) {
  return new Promise<{ status: number | undefined; text: string; tag: string | undefined }>((resolve, reject) => {
    const request = get({ hostname: '127.0.0.1', port, path, headers: { Host: host, ...headers } }, response => {
      let text = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { text += chunk; });
      response.on('error', reject);
      response.on('end', () => resolve({
        status: response.statusCode, text, tag: response.headers['x-robots-tag']?.toString(),
      }));
    });
    request.setTimeout(15000, () => request.destroy(new Error('Local HTTP timeout')));
    request.on('error', reject);
  });
}

async function serve(staging: boolean, run: (auth: Record<string, string>) => Promise<void>) {
  const password = randomBytes(24).toString('hex');
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start',
    '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, NODE_ENV: 'production', SITE_URL: productionOrigin,
      SITE_INDEXABLE: 'true', STAGING_MODE: String(staging), DEVELOPMENT_FIXTURES: 'false', SMOOBU_PRICE_PREVIEWS: 'false',
      STAGING_ACCESS_USER: 'preview', STAGING_ACCESS_PASSWORD: password, CONTACT_ENABLED: 'false',
      MAIL_PROVIDER: '', RESEND_API_KEY: '', SMTP_PASSWORD: '' },
    stdio: 'ignore',
  });
  const closed = once(server, 'exit');
  try {
    for (let i = 0; i < 100; i++) {
      assert.equal(server.exitCode, null, 'Next exited before the publication check');
      const health = await read('/api/health').catch(() => null);
      if (health?.status === 200) {
        await run({ Authorization: 'Basic ' + Buffer.from('preview:' + password).toString('base64') });
        return;
      }
      await delay(100);
    }
    assert.fail('Local publication test server did not start');
  } finally {
    if (server.exitCode === null) {
      server.kill('SIGTERM');
      const timer = setTimeout(() => server.kill('SIGKILL'), 5000);
      try { await closed; } finally { clearTimeout(timer); }
    }
  }
}

export async function checkPublication(payload: Payload) {
  const db = new URL(process.env.DATABASE_URL || '');
  assert.ok(['127.0.0.1', 'localhost'].includes(db.hostname) && db.pathname === '/support_review_test');
  const marker = randomBytes(6).toString('hex');
  const listings: number[] = [];
  const notices: number[] = [];
  let home: number | undefined;
  let terms: number | undefined;
  const first = 'test-first-' + marker;
  const second = 'test-second-' + marker;
  try {
    home = (await payload.create({ collection: 'pages', data: {
      slug: 'home', title: 'Synthetic homepage ' + marker, _status: 'published',
    } })).id;
    terms = (await payload.create({ collection: 'pages', draft: true, data: {
      slug: 'buchungsbedingungen', title: 'Private terms ' + marker, _status: 'draft',
    } })).id;
    const termsId = terms;
    for (const slug of [first, second]) {
      const draft = slug === second;
      listings.push((await payload.create({ collection: 'apartments', draft, data: {
        slug, title: 'Synthetic ' + slug, description: 'Isolated test only', capacity: 8,
        bedrooms: 2, areaSqm: draft ? 52.5 : 76, amenities: [{ label: 'Testgarten' }], order: 0,
        smoobuApartmentId: draft ? '2' : '1', _status: draft ? 'draft' : 'published',
      } })).id);
    }
    await serve(true, async auth => {
      for (const path of ['/', '/robots.txt', '/sitemap.xml', '/admin', '/api/cms/pages']) {
        assert.equal((await read(path)).status, 401, path);
      }
      const preview = await read('/', auth);
      assert.equal(preview.status, 200);
      assert.ok(preview.tag?.includes('noindex') && preview.text.includes('Entwicklungsvorschau'));
      assert.ok((await read('/robots.txt', auth)).text.includes('Disallow: /'));
      const map = await read('/sitemap.xml', auth);
      assert.ok(map.status === 200 && map.text.includes('<urlset') && !map.text.includes('<loc>'));
    });
    await serve(false, async () => {
      const robots = await read('/robots.txt');
      assert.ok(robots.status === 200 && robots.text.includes('Sitemap: ' + productionOrigin + '/sitemap.xml'));
      const page = await read('/');
      assert.ok(page.status === 200 && !page.tag && !page.text.includes('Entwicklungsvorschau'));
      assert.ok(page.text.includes('Synthetic homepage ' + marker) && page.text.includes('Unterkünfte finden'));
      assert.ok(page.text.includes('Testgarten') && page.text.includes('value="8"'));
      assert.ok(page.text.includes('rel="canonical"') && page.text.includes('content="index, follow"'));
      assert.ok((await read('/', { Host: 'preview.example.test' })).tag?.includes('noindex'));
      assert.ok((await read('/ueber-uns')).text.includes('content="noindex, nofollow"'));
      for (const slug of ['impressum', 'datenschutz'] as const) {
        assert.ok(page.text.includes('href="/' + slug + '"'));
        const notice = await payload.create({ collection: 'pages', draft: true, data: {
          slug, title: 'Private ' + slug + marker, _status: 'draft',
        } });
        notices.push(notice.id);
        const privatePage = await read('/' + slug);
        assert.ok(!privatePage.text.includes(marker) && privatePage.text.includes('Entwurf'));
        const title = 'Synthetic notice ' + slug + marker;
        await payload.update({ collection: 'pages', id: notice.id, data: {
          title, intro: 'Synthetic intro', sections: [{ heading: 'Synthetic heading', body: 'Synthetic body' }],
          _status: 'published',
        } });
        const published = await read('/' + slug);
        assert.equal(published.status, 200);
        assert.ok([title, 'Synthetic intro', 'Synthetic heading', 'Synthetic body'].every(part => published.text.includes(part)));
        assert.ok(!published.text.includes('Entwurf'));
        await payload.update({ collection: 'pages', id: notice.id, data: { _status: 'draft' } });
        const removed = await read('/' + slug);
        assert.ok(!removed.text.includes(marker) && removed.text.includes('Entwurf'));
      }
      const guidance = await read('/buchungsbedingungen');
      assert.equal(guidance.status, 200);
      assert.ok(guidance.text.includes('Buchungsformular von Smoobu'));
      assert.ok(!guidance.text.includes('Private terms ' + marker) && !guidance.text.includes('Entwurf'));
      await payload.update({ collection: 'pages', id: termsId,
        data: { title: 'Approved terms ' + marker, _status: 'published' } });
      const approved = await read('/buchungsbedingungen');
      assert.ok(approved.text.includes('Approved terms ' + marker));
      assert.ok(!approved.text.includes('Buchungsformular von Smoobu'));
      const urls = async () => {
        const map = await read('/sitemap.xml');
        assert.equal(map.status, 200);
        return [...map.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]).sort();
      };
      const paths = (...slugs: string[]) => ['/', '/ferienwohnungen', ...slugs.map(s => '/ferienwohnungen/' + s)]
        .map(path => productionOrigin + path).sort();
      assert.deepEqual(await urls(), paths(first));
      await payload.update({ collection: 'apartments', id: listings[0],
        data: { smoobuApartmentId: '1', _status: 'published' } });
      await assert.rejects(payload.update({ collection: 'apartments', id: listings[1],
        data: { smoobuApartmentId: '1', _status: 'published' } }), /bereits veröffentlicht/);
      assert.deepEqual(await urls(), paths(first));
      await payload.update({ collection: 'apartments', id: listings[1], data: { _status: 'published' } });
      assert.deepEqual(await urls(), paths(first, second));
      const results = await read('/ferienwohnungen?gaeste=3');
      assert.equal(results.status, 200);
      assert.ok(results.text.includes('Den Preis für Ihre Reisedaten sehen Sie im Buchungsformular.'));
      for (const slug of [first, second]) {
        assert.ok(results.text.includes('/ferienwohnungen/' + slug + '?gaeste=3'));
        const detail = await read('/ferienwohnungen/' + slug);
        assert.ok(detail.status === 200 && detail.text.includes('/buchen?unterkunft=' + slug));
        assert.ok(detail.text.includes('Den Preis für Ihre Reisedaten sehen Sie im Buchungsformular.'));
        const booking = await read('/buchen?unterkunft=' + slug);
        assert.ok(booking.status === 200 && booking.text.includes('Synthetic ' + slug));
        const area = slug === first ? '76' : '52,5';
        assert.ok(results.text.includes(area) && detail.text.includes(area) && detail.text.includes('m²'));
        assert.ok(detail.text.includes('rental-booking-end') && detail.text.includes('>Buchen</a>'));
        assert.ok(!detail.text.includes('Aufenthalt planen') && !detail.text.includes('Verfügbarkeit prüfen'));
        assert.ok(!booking.text.includes('Alle Unterkünfte durchsuchen') && !booking.text.includes('<iframe'));
        assert.ok(!booking.text.includes('Synthetic ' + (slug === first ? second : first)));
      }
      await payload.update({ collection: 'apartments', id: listings[0], data: { _status: 'draft' } });
      assert.deepEqual(await urls(), paths(second));
      await payload.update({ collection: 'apartments', id: listings[1], data: { _status: 'draft' } });
      assert.deepEqual(await urls(), [productionOrigin + '/']);
      const empty = await read('/');
      assert.ok(empty.status === 200 && empty.text.includes('Derzeit sind keine Ferienwohnungen veröffentlicht.'));
      assert.ok(!empty.text.includes('Unterkünfte finden') && !empty.text.includes('Testgarten'));
    });
    console.log('Publication integration passed: preview, both legal pages, metadata, filters, duplicate ID guard, two listings and withdrawal.');
  } finally {
    for (const id of notices) await payload.delete({ collection: 'pages', id });
    for (const id of listings) await payload.delete({ collection: 'apartments', id });
    if (terms) await payload.delete({ collection: 'pages', id: terms });
    if (home) await payload.delete({ collection: 'pages', id: home });
  }
}
