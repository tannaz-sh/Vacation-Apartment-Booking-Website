import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import type { Payload } from 'payload';
import type { Admin } from '../src/payload-types.ts';
import { consumeMailQuota } from '../src/lib/mail-quota.ts';
import { deliverContact } from '../src/lib/contact-delivery.ts';

export async function checkContent(payload: Payload, user: Admin & { collection: 'admins' }, origin: string) {
  let checks = 0;
  const verify = (value: unknown) => { assert.ok(value); checks++; };
  const denied = async (fn: () => Promise<unknown>) => { await assert.rejects(fn); checks++; };
  const marker = randomBytes(8).toString('hex');
  const auth = { user, overrideAccess: false };
  const guest = { user: null, overrideAccess: false };
  let imageId: number | undefined, apartmentId: number | undefined, pageId: number | undefined, recoveryId: number | undefined;
  const savedSend = payload.sendEmail, savedEmail = payload.email;
  const settings = { CONTACT_ENABLED: 'true', CONTACT_TO: 'operator@example.test', MAIL_PROVIDER: 'smtp', MAIL_FROM_ADDRESS: 'sender@example.test', SMTP_HOST: 'localhost', SMTP_PORT: '587', SMTP_USER: 'test', SMTP_PASSWORD: 'isolated-test-only' };
  const previous = Object.fromEntries(Object.keys(settings).map(key => [key, process.env[key]]));
  try {
    const apartmentData = { title: `Test ${marker}`, slug: `test-${marker}`, description: 'Isolated synthetic test, never customer inventory.', capacity: 2, bedrooms: 1, order: 0, _status: 'draft' as const };
    await denied(() => payload.create({ collection: 'apartments', data: apartmentData, ...guest }));
    await denied(() => payload.create({ collection: 'pages', data: { slug: 'datenschutz', title: 'Unauthorized', _status: 'published' }, ...guest }));
    const apartment = await payload.create({ collection: 'apartments', data: apartmentData, draft: true, ...auth });
    apartmentId = apartment.id;
    const apartmentRead = () => payload.find({ collection: 'apartments', draft: false, where: { id: { equals: apartmentId } }, ...guest });
    verify((await apartmentRead()).docs.length === 0);
    await denied(() => payload.update({ collection: 'apartments', id: apartment.id, data: { title: 'Unauthorized' }, ...guest }));
    await denied(() => payload.findVersions({ collection: 'apartments', ...guest }));
    await denied(() => payload.update({ collection: 'apartments', id: apartment.id, data: { capacity: 1.5, _status: 'published' }, ...auth }));
    await payload.update({ collection: 'apartments', id: apartment.id, data: { _status: 'published' }, ...auth });
    verify((await apartmentRead()).docs[0]?.title === apartmentData.title);
    await payload.update({ collection: 'apartments', id: apartment.id, data: { title: 'PRIVATE REVISION' }, draft: true, ...auth });
    verify((await apartmentRead()).docs[0]?.title === apartmentData.title);

    const bytes = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#126644' } }).png().toBuffer();
    const file = { data: bytes, mimetype: 'image/png', name: `test-${marker}.png`, size: bytes.length };
    const imageData = { alt: `Synthetic image ${marker}`, rightsNote: 'Private test-only rights note', approved: false };
    await denied(() => payload.create({ collection: 'media', data: imageData, file, ...guest }));
    const image = await payload.create({ collection: 'media', data: imageData, file, ...auth });
    imageId = image.id;
    await denied(() => payload.findByID({ collection: 'media', id: image.id, ...guest }));
    const fileURL = `${origin}/api/cms/media/file/${encodeURIComponent(image.filename!)}`;
    verify([401, 403, 404].includes((await fetch(fileURL)).status));
    await payload.update({ collection: 'media', id: image.id, data: { approved: true }, ...auth });
    const publicImage = await payload.findByID({ collection: 'media', id: image.id, ...guest });
    verify(publicImage.alt === imageData.alt && !('rightsNote' in publicImage));
    const fileResponse = await fetch(fileURL);
    verify(fileResponse.ok && fileResponse.headers.get('cache-control')?.includes('no-store'));
    verify(fileResponse.headers.get('content-type') === 'image/webp');
    await payload.update({ collection: 'apartments', id: apartment.id, data: { _status: 'published', gallery: [{ image: image.id }] }, ...auth });
    await denied(() => payload.delete({ collection: 'media', id: image.id, ...auth }));
    await payload.update({ collection: 'media', id: image.id, data: { approved: false }, ...auth });
    verify([401, 403, 404].includes((await fetch(fileURL)).status));

    const page = await payload.create({ collection: 'pages', data: { slug: 'datenschutz', title: `Test privacy ${marker}`, intro: 'Synthetic test text, not a legal notice.', _status: 'draft' }, draft: true, ...auth });
    pageId = page.id;
    const pageRead = () => payload.find({ collection: 'pages', draft: false, where: { id: { equals: pageId } }, ...guest });
    verify((await pageRead()).docs.length === 0);
    await denied(() => payload.findVersions({ collection: 'pages', ...guest }));
    await denied(() => payload.delete({ collection: 'pages', id: page.id, ...guest }));
    Object.assign(process.env, settings);
    const message = { name: 'Synthetic guest', email: `guest-${marker}@example.test`, message: 'Isolated contact delivery test.', privacy: true as const, website: '' };
    const captured: Parameters<Payload['sendEmail']>[0][] = [];
    payload.sendEmail = async data => { captured.push(data); return { accepted: [settings.CONTACT_TO] }; };
    verify(await deliverContact(message, payload) === 'unavailable');
    verify(captured.length === 0);
    await payload.update({ collection: 'pages', id: page.id, data: { _status: 'published' }, ...auth });
    verify((await pageRead()).docs[0]?.title === page.title);
    verify(await deliverContact(message, payload) === 'accepted');
    verify(captured.length === 1 && captured[0].to === settings.CONTACT_TO && captured[0].from === settings.MAIL_FROM_ADDRESS && captured[0].replyTo === message.email);
    payload.sendEmail = async () => ({ accepted: [] });
    await denied(() => deliverContact(message, payload));
    payload.sendEmail = async () => { throw new Error('Synthetic transport rejection'); };
    await denied(() => deliverContact(message, payload));
    verify(await deliverContact(message, payload) === 'limited');
    const quotaEmail = `parallel-${marker}@example.test`;
    const outcomes = await Promise.all(Array.from({ length: 10 }, () => consumeMailQuota(payload.db.pool, 'contact', quotaEmail, process.env.PAYLOAD_SECRET!)));
    verify(outcomes.filter(Boolean).length === 3);
    const rows = await payload.db.pool.query('SELECT key, hits FROM mail_rate_limits');
    verify(rows.rows.every(row => /^[a-f0-9]{64}$/.test(row.key)));

    const recoveryEmail = `recover-${marker}@example.test`;
    const password = randomBytes(24).toString('hex');
    const admin = await payload.create({ collection: 'admins', data: { email: recoveryEmail, password }, ...auth });
    recoveryId = admin.id;
    payload.email = { ...savedEmail, sendEmail: async data => { captured.push(data); return { accepted: [recoveryEmail] }; } };
    const token = await payload.forgotPassword({ collection: 'admins', data: { email: recoveryEmail } });
    verify(Boolean(token));
    verify(captured.at(-1)?.to === recoveryEmail && String(captured.at(-1)?.html).includes(`/admin/reset/${token}`));
    // Reset must enforce the same policy as admin create/update, even with overrideAccess.
    // Keep comparisons boolean so failures cannot print passwords, hashes, salts or reset tokens.
    const recoveryState = async () => (await payload.db.pool.query(
      'SELECT hash, salt, reset_password_token, reset_password_expiration FROM admins WHERE id = $1', [admin.id],
    )).rows[0];
    const beforeReset = JSON.stringify(await recoveryState());
    const shortPassword = randomBytes(7).toString('hex').slice(0, 13);
    const passwordError = 'Das Passwort muss mindestens 14 Zeichen lang sein.';
    await assert.rejects(() => payload.resetPassword({ collection: 'admins', data: { token: token!, password: shortPassword }, overrideAccess: true }),
      { status: 400, message: passwordError });
    checks++;
    verify(JSON.stringify(await recoveryState()) === beforeReset);
    // Exercise the real HTTP entry point too, without replacing the still-valid token.
    for (const invalidPassword of [shortPassword, '']) {
      const rejectedReset = await fetch(`${origin}/api/cms/admins/reset-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin },
        body: JSON.stringify({ token, password: invalidPassword }),
      });
      verify(rejectedReset.status === 400);
      const failure = await rejectedReset.json();
      verify(failure.errors?.some((error: { message?: string }) => error.message === passwordError));
      verify(JSON.stringify(await recoveryState()) === beforeReset);
    }
    verify((await payload.login({ collection: 'admins', data: { email: recoveryEmail, password } })).user?.id === admin.id);
    await denied(() => payload.login({ collection: 'admins', data: { email: recoveryEmail, password: shortPassword } }));
    // Exactly 14 characters must succeed using the SAME token after the rejected attempts.
    const newPassword = randomBytes(7).toString('hex');
    const reset = await payload.resetPassword({ collection: 'admins', data: { token: token!, password: newPassword }, overrideAccess: true });
    verify(reset.user?.id === admin.id);
    await denied(() => payload.login({ collection: 'admins', data: { email: recoveryEmail, password } }));
    verify((await payload.login({ collection: 'admins', data: { email: recoveryEmail, password: newPassword } })).user?.id === admin.id);
    await denied(() => payload.resetPassword({ collection: 'admins', data: { token: token!, password }, overrideAccess: true }));
    await payload.update({ collection: 'pages', id: page.id, data: { _status: 'draft' }, ...auth });
    verify((await pageRead()).docs.length === 0);
    await payload.update({ collection: 'apartments', id: apartment.id, data: { _status: 'draft' }, ...auth });
    verify((await apartmentRead()).docs.length === 0);
    console.log(`Content/mail integration: ${checks} backend checks passed; transport captured locally, no external email sent.`);
  } finally {
    payload.sendEmail = savedSend; payload.email = savedEmail;
    for (const [key, value] of Object.entries(previous)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
    if (apartmentId) await payload.delete({ collection: 'apartments', id: apartmentId, overrideAccess: true });
    if (pageId) await payload.delete({ collection: 'pages', id: pageId, overrideAccess: true });
    if (imageId) await payload.delete({ collection: 'media', id: imageId, overrideAccess: true });
    if (recoveryId) await payload.delete({ collection: 'admins', id: recoveryId, overrideAccess: true });
    // This function only runs inside the guard-protected disposable test database.
    await payload.db.pool.query('DELETE FROM mail_rate_limits');
  }
}
