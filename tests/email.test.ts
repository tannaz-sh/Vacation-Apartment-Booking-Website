import test from 'node:test';
import assert from 'node:assert/strict';
import { emailAdapter } from '../src/cms/email.ts';
import type { EmailAdapter } from 'payload';

test('HTTPS mail adapter preserves reply-to and does not expose provider errors', async t => {
  const originalFetch = globalThis.fetch;
  const keys = ['MAIL_PROVIDER', 'MAIL_FROM_ADDRESS', 'RESEND_API_KEY'] as const;
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  t.after(() => { globalThis.fetch = originalFetch; for (const key of keys) { const value = previous[key]; if (value === undefined) delete process.env[key]; else process.env[key] = value; } });
  Object.assign(process.env, { MAIL_PROVIDER: 'resend', MAIL_FROM_ADDRESS: 'sender@example.test', RESEND_API_KEY: 'isolated-test-key' });
  let captured: Record<string, unknown> | undefined;
  globalThis.fetch = async (url, init) => {
    assert.equal(url, 'https://api.resend.com/emails');
    captured = JSON.parse(String(init?.body));
    return Response.json({ id: 'isolated-accepted-message' });
  };
  const adapter = (await emailAdapter())({} as Parameters<EmailAdapter>[0]);
  await adapter.sendEmail({ to: 'operator@example.test', replyTo: 'guest@example.test', subject: 'Isolated test', text: 'Not sent externally.' });
  assert.equal(captured?.reply_to, 'guest@example.test');
  assert.equal(captured?.to, 'operator@example.test');
  globalThis.fetch = async () => Response.json({ statusCode: 403, name: 'Private failure', message: 'private-recipient@example.test' }, { status: 403 });
  await assert.rejects(() => adapter.sendEmail({ to: 'operator@example.test', subject: 'Test', text: 'Test' }), { message: 'Email transport failed.' });
});
