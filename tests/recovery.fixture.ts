import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { getPayload } from 'payload';
import sharp from 'sharp';

const database = new URL(process.env.TEST_DATABASE_URL || 'file:///missing');
const runRoot = path.resolve(process.env.RECOVERY_RUN_ROOT || '/missing');
const mode = process.env.RECOVERY_MODE;
assert.ok(['127.0.0.1', 'localhost'].includes(database.hostname) && database.pathname === '/support_recovery_test', 'Only the disposable local recovery database is allowed.');
assert.ok(path.dirname(runRoot) === path.resolve('.local') && /^recovery-[A-Za-z0-9]+$/.test(path.basename(runRoot)), 'Only a fresh local rehearsal directory is allowed.');
assert.ok(mode === 'seed' || mode === 'verify');
const mediaDir = path.resolve(process.env.MEDIA_DIR || '/missing');
assert.equal(mediaDir, path.join(runRoot, mode === 'seed' ? 'source' : 'restored', 'media'));
process.env.DATABASE_URL = database.href;
const { default: config } = await import('../src/payload.config.ts');
const payload = await getPayload({ config });
let checks = 0;
let server: ChildProcess | undefined;
const verify = (condition: unknown, message: string) => { assert.ok(condition, message); checks++; };
const guest = { overrideAccess: false, user: null };
const credentials = { email: process.env.RECOVERY_EMAIL!, password: process.env.RECOVERY_PASSWORD! };
const hash = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const manifestPath = path.join(runRoot, 'manifest.json');
try {
  if (mode === 'seed') {
    await payload.db.migrate();
    const admin = await payload.create({ collection: 'admins', data: credentials, context: { bootstrapAdmin: true }, overrideAccess: true });
    const imageBytes = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#126644' } }).png().toBuffer();
    const image = await payload.create({ collection: 'media', data: { alt: 'Recovery fixture image', rightsNote: 'Test-generated solid color fixture.', approved: true },
      file: { data: imageBytes, size: imageBytes.length, name: 'recovery-fixture.png', mimetype: 'image/png' }, overrideAccess: true });
    const topicData = { title: 'Recovery published FAQ', page: '/buchen' as const, order: 0, questions: [{ question: 'Recovery fixture?', answer: 'Saved answer.' }] };
    const topic = await payload.create({ collection: 'support-topics', data: { ...topicData, _status: 'published' }, overrideAccess: true });
    const draft = await payload.create({ collection: 'support-topics', data: { ...topicData, title: 'Recovery private draft', _status: 'draft' }, draft: true, overrideAccess: true });
    const apartment = await payload.create({ collection: 'apartments', data: { title: 'Recovery test apartment', slug: 'recovery-test-only', description: 'Synthetic recovery fixture, no real accommodation.', capacity: 2, bedrooms: 1,
      order: 0, areaSqm: 62.5, smoobuApartmentId: '12345', gallery: [{ image: image.id, caption: 'Saved gallery caption' }], _status: 'published' }, overrideAccess: true });
    const page = await payload.create({ collection: 'pages', data: { slug: 'ueber-uns', title: 'Recovery test page', intro: 'Saved introduction.', _status: 'published' }, overrideAccess: true });
    const files: Record<string, string> = {};
    for (const name of await readdir(mediaDir)) files[name] = hash(await readFile(path.join(mediaDir, name)));
    await writeFile(manifestPath, JSON.stringify({ adminId: admin.id, imageId: image.id, imageFilename: image.filename, topicId: topic.id, draftId: draft.id, apartmentId: apartment.id, pageId: page.id, files }), { mode: 0o600 });
  } else {
    const saved = JSON.parse(await readFile(manifestPath, 'utf8'));
    const login = await payload.login({ collection: 'admins', data: credentials });
    verify(login.user?.id === saved.adminId, 'Restored admin password must still authenticate.');
    const topics = await payload.find({ collection: 'support-topics', pagination: false, ...guest });
    verify(topics.docs.length === 1 && topics.docs[0].id === saved.topicId, 'Only the restored published FAQ is public.');
    verify(topics.docs[0].questions[0].answer === 'Saved answer.', 'FAQ answer must survive restore.');
    const draft = await payload.findByID({ collection: 'support-topics', id: saved.draftId, draft: true, overrideAccess: true });
    verify(draft._status === 'draft' && draft.title === 'Recovery private draft', 'Private draft must survive restore.');
    const apartment = await payload.findByID({ collection: 'apartments', id: saved.apartmentId, depth: 0, ...guest });
    verify(apartment.gallery?.[0]?.image === saved.imageId, 'Gallery relationship must survive restore.');
    verify(apartment.smoobuApartmentId === '12345', 'Stored provider mapping must survive without calling the provider.');
    verify(apartment.areaSqm === 62.5, 'The recovered apartment must preserve its fractional floor area.');
    verify((await payload.findVersions({ collection: 'apartments', overrideAccess: true })).totalDocs > 0, 'Editorial versions must survive restore.');
    verify((await payload.findByID({ collection: 'pages', id: saved.pageId, ...guest })).intro === 'Saved introduction.', 'Page text must survive restore.');
    const actualNames = await readdir(mediaDir);
    verify(actualNames.length === Object.keys(saved.files).length && actualNames.length >= 2, 'Original and generated thumbnail files must exist.');
    for (const [name, digest] of Object.entries(saved.files)) {
      verify(hash(await readFile(path.join(mediaDir, name))) === digest, 'Restored image checksum must match the backup.');
    }
    const origin = process.env.SITE_URL!;
    server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '5145'], { env: process.env, stdio: 'ignore' });
    let ready = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      try { ready = (await fetch(`${origin}/api/health`, { signal: AbortSignal.timeout(2000) })).ok; } catch { /* Starting. */ }
      if (ready) break;
      await delay(100);
    }
    verify(ready, 'Restored site must become healthy.');
    const imagePath = `/api/cms/media/file/${encodeURIComponent(saved.imageFilename)}`;
    const imageResponse = await fetch(`${origin}${imagePath}`);
    verify(imageResponse.ok && hash(Buffer.from(await imageResponse.arrayBuffer())) === saved.files[saved.imageFilename], 'Restored website must serve identical image bytes.');
    const apartmentResponse = await fetch(`${origin}/ferienwohnungen/recovery-test-only`);
    const html = await apartmentResponse.text();
    verify(apartmentResponse.ok && html.includes(imagePath) && html.includes('Saved gallery caption'), 'Restored detail page must render its image and caption.');
    verify(html.includes('62,5') && html.includes('m²') && html.includes('/buchen?unterkunft=recovery-test-only'),
      'Restored detail page must render the floor area and keep the booking link scoped to the recovered unit.');
    const loginResponse = await fetch(`${origin}/api/cms/admins/login`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(credentials) });
    verify(loginResponse.ok && loginResponse.headers.getSetCookie().length > 0, 'Restored login HTTP endpoint must issue a valid session.');
  }
  await writeFile(path.join(runRoot, `${mode}-result.json`), JSON.stringify({ passed: true, checks }), { mode: 0o600 });
  console.log(`Recovery ${mode} completed (${checks} assertions); no credentials logged.`);
} finally {
  if (server && server.exitCode === null) {
    const exited = new Promise<void>(resolve => server!.once('exit', () => resolve()));
    server.kill('SIGTERM');
    await Promise.race([exited, delay(5000)]);
    if (server.exitCode === null) server.kill('SIGKILL');
  }
  await payload.destroy();
}
