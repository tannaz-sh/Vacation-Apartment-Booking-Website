import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { getPayload } from 'payload';
import sharp from 'sharp';

// All data in this run is synthetic. Refuse customer/remote databases.
const raw = process.env.TEST_DATABASE_URL;
if (!raw) throw new Error('TEST_DATABASE_URL is required.');
const db = new URL(raw);
if (!['127.0.0.1', 'localhost'].includes(db.hostname) || db.pathname !== '/support_review_test') {
  throw new Error('Tests require the isolated local support_review_test database.');
}
process.env.DATABASE_URL = raw;
process.env.PAYLOAD_SECRET = randomBytes(48).toString('hex');
process.env.SITE_URL = 'http://127.0.0.1:5144';
process.env.SMOOBU_PROPERTY_DETAILS = 'false';
process.env.SMOOBU_PRICE_PREVIEWS = 'false';
process.env.SMOOBU_SINGLE_EMBEDS = '';
delete process.env.SMOOBU_EMBED_URL;
const prefix = `UI test ${randomBytes(6).toString('hex')}`;
const email = `${randomBytes(8).toString('hex')}@example.test`;
const password = randomBytes(24).toString('base64url');
const { default: config } = await import('../src/payload.config.ts');
const payload = await getPayload({ config });
let adminId: number | undefined;
const listingIds: number[] = [];
const mediaIds: number[] = [];
const fixture = 'sample-' + randomBytes(6).toString('hex');
let browserExitCode = 1;
try {
  await payload.db.migrate();
  const admin = await payload.create({ collection: 'admins', data: { email, password },
    overrideAccess: true, context: { bootstrapAdmin: true } });
  adminId = admin.id;
  for (const [index, color] of ['#177557', '#466197'].entries()) {
    const bytes = await sharp({ create: { width: 900, height: 600, channels: 3, background: color } }).png().toBuffer();
    const image = await payload.create({ collection: 'media', data: {
      alt: 'Testfoto ' + (index + 1), approved: true, rightsNote: 'Private fixture ' + fixture,
    }, file: { name: fixture + '-' + index + '.png', data: bytes, mimetype: 'image/png', size: bytes.length } });
    mediaIds.push(image.id);
  }
  for (const unit of [1, 2]) {
    const entry = await payload.create({ collection: 'apartments', data: {
      title: 'Testwohnung ' + unit, slug: fixture + '-' + unit, description: 'Synthetische Testunterkunft',
      order: unit, capacity: 4, bedrooms: unit, areaSqm: unit === 1 ? 64.5 : 51,
      smoobuApartmentId: String(unit), _status: 'published',
      gallery: mediaIds.map((image, index) => ({ image, caption: 'Testmotiv ' + (index + 1) })),
    } });
    listingIds.push(entry.id);
  }
  // Credentials exist only for this local test database; never save a session file.
  const child = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test',
    '--config', 'playwright.cms.config.ts', ...process.argv.slice(2)], {
    env: { ...process.env, CMS_TEST_EMAIL: email, CMS_TEST_PASSWORD: password, CMS_TEST_PREFIX: prefix, CMS_TEST_SLUG: fixture },
    stdio: 'inherit',
  });
  browserExitCode = await new Promise<number>((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', code => resolve(code ?? 1));
  });
} finally {
  await payload.delete({ collection: 'apartments',
    where: { slug: { like: fixture + '-owner-' } }, overrideAccess: true });
  for (const id of listingIds) await payload.delete({ collection: 'apartments', id });
  for (const id of mediaIds) await payload.delete({ collection: 'media', id });
  // Include documents left by interrupted/failed UI steps, but only this run's prefix.
  await payload.delete({ collection: 'support-topics',
    where: { title: { contains: prefix } }, overrideAccess: true });
  if (adminId) await payload.delete({ collection: 'admins', id: adminId, overrideAccess: true });
  await payload.destroy();
}
// `payload run` exits with 0 after a resolved import, ignoring process.exitCode.
// Throw only after cleanup so failed browser tests also fail the CI job.
if (browserExitCode !== 0) throw new Error(`CMS browser tests failed (exit ${browserExitCode}).`);
