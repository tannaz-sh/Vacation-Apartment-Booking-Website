import test from 'node:test';
import assert from 'node:assert/strict';
import { mailConfigured, contactConfigured } from '../src/lib/mail-settings.ts';
import { stagingAccess } from '../src/lib/staging-access.ts';

test('mail is disabled until a validated sender and complete provider configuration exist', () => {
  assert.equal(mailConfigured({}), false);
  const smtp = { MAIL_PROVIDER: 'smtp', MAIL_FROM_ADDRESS: 'sender@example.test', SMTP_HOST: 'smtp.example.test', SMTP_USER: 'test', SMTP_PASSWORD: 'test', SMTP_PORT: '587' };
  assert.equal(mailConfigured(smtp), true);
  assert.equal(mailConfigured({ ...smtp, SMTP_PORT: '25' }), false);
  assert.equal(mailConfigured({ ...smtp, SMTP_PASSWORD: '' }), false);
  assert.equal(mailConfigured({ ...smtp, MAIL_FROM_ADDRESS: 'sender\r\nBcc:wrong@example.test' }), false);
  assert.equal(mailConfigured({ MAIL_PROVIDER: 'resend', MAIL_FROM_ADDRESS: 'sender@example.test', RESEND_API_KEY: 'isolated-test-placeholder' }), true);
  assert.equal(contactConfigured({ ...smtp, CONTACT_TO: 'operator@example.test', CONTACT_ENABLED: 'false' }), false);
  assert.equal(contactConfigured({ ...smtp, CONTACT_TO: 'operator@example.test', CONTACT_ENABLED: 'true' }), true);
});

test('private staging fails closed with absent, partial, short or incorrect credentials', () => {
  const env = { STAGING_MODE: 'true', STAGING_ACCESS_USER: 'reviewer', STAGING_ACCESS_PASSWORD: 'isolated-staging-test-password' };
  const basic = (s: string) => `Basic ${Buffer.from(s).toString('base64')}`;
  assert.equal(stagingAccess(null, {}), 'allowed');
  assert.equal(stagingAccess(null, { STAGING_MODE: 'true' }), 'unavailable');
  assert.equal(stagingAccess(null, { ...env, STAGING_ACCESS_PASSWORD: 'short' }), 'unavailable');
  assert.equal(stagingAccess(null, env), 'required');
  assert.equal(stagingAccess('Bearer fake', env), 'required');
  assert.equal(stagingAccess(basic('reviewer:incorrect-password'), env), 'required');
  assert.equal(stagingAccess(basic('other:isolated-staging-test-password'), env), 'required');
  assert.equal(stagingAccess(basic('reviewer:isolated-staging-test-password'), env), 'allowed');
});
