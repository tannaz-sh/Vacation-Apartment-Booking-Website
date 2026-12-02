import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import type { Payload } from 'payload';

/** Called only by the guarded isolated-local-DB suite, before its admin fixture. */
export async function checkBootstrap(payload: Payload) {
  const raw = process.env.TEST_DATABASE_URL;
  if (!raw || process.env.DATABASE_URL !== raw) throw new Error('Isolated test database required.');
  const db = new URL(raw);
  if (!['localhost', '127.0.0.1'].includes(db.hostname) || db.pathname !== '/support_review_test') {
    throw new Error('Bootstrap checks require local support_review_test.');
  }
  assert.equal((await payload.count({ collection: 'admins' })).totalDocs, 0, 'Use an empty test database.');
  const email = `bootstrap-${randomBytes(8).toString('hex')}@example.test`;
  const password = randomBytes(32).toString('base64url');
  const replacement = randomBytes(32).toString('base64url');
  const base = { ...process.env, BOOTSTRAP_ADMIN_EMAIL: '', BOOTSTRAP_ADMIN_PASSWORD: '',
    CONTACT_ENABLED: 'false', MAIL_PROVIDER: '', PORT: '5147' };
  let checks = 0;
  const verify = (ok: unknown, message: string) => { assert.ok(ok, message); checks++; };
  const run = (extra: Record<string, string>, startup = false) => new Promise<{ code: number | null; output: string }>((resolve, reject) => {
    const child = spawn(process.execPath, startup ? ['scripts/start-host.mjs']
      : ['node_modules/payload/bin.js', 'run', 'scripts/bootstrap-admin.ts'],
    { env: { ...base, ...extra }, stdio: 'pipe' });
    let output = '';
    child.stdout.on('data', data => { output += data.toString(); });
    child.stderr.on('data', data => { output += data.toString(); });
    const timeout = setTimeout(() => child.kill('SIGKILL'), 60000);
    child.once('error', error => { clearTimeout(timeout); reject(error); });
    child.once('exit', code => { clearTimeout(timeout); resolve({ code, output }); });
  });
  let id: number | undefined;
  try {
    const missing = await run({});
    verify(missing.code !== 0, 'Empty CMS without credentials must fail.');
    const weak = await run({ BOOTSTRAP_ADMIN_EMAIL: email, BOOTSTRAP_ADMIN_PASSWORD: 'too-short' });
    verify(weak.code !== 0, 'Empty CMS with weak credentials must fail.');
    const blocked = await run({ STAGING_MODE: 'true' }, true);
    verify(blocked.code !== 0 && blocked.output.includes('Staging startup stopped'), 'Staging must stop if bootstrap fails.');
    verify(!blocked.output.includes('Ready in'), 'Next must not start after failed bootstrap.');
    verify((await payload.count({ collection: 'admins' })).totalDocs === 0, 'Rejected attempts must not create accounts.');

    const env = { BOOTSTRAP_ADMIN_EMAIL: email, BOOTSTRAP_ADMIN_PASSWORD: password };
    const attempts = await Promise.all([run(env), run(env)]);
    verify(attempts.every(r => r.code === 0), 'Concurrent starts must both complete.');
    verify(attempts.filter(r => r.output.includes('Administrator created.')).length === 1, 'Only one start may create the admin.');
    verify(attempts.some(r => r.output.includes('Bootstrap authentication verified.')), 'Stored password must authenticate.');
    verify(attempts.some(r => r.output.includes('Existing accounts unchanged.')), 'Other start must skip existing accounts.');
    const admins = await payload.find({ collection: 'admins', overrideAccess: true });
    verify(admins.totalDocs === 1 && admins.docs[0].email === email, 'Exactly the configured admin must exist.');
    id = admins.docs[0].id;
    const before = (await payload.db.pool.query('SELECT id, email, hash, salt, updated_at FROM admins')).rows;
    const repeated = await run({ BOOTSTRAP_ADMIN_EMAIL: 'different@example.test', BOOTSTRAP_ADMIN_PASSWORD: replacement });
    verify(repeated.code === 0 && repeated.output.includes('Existing accounts unchanged.'), 'Changed environment must not reset or add an admin.');
    const removed = await run({});
    verify(removed.code === 0, 'Restart after removing bootstrap credentials must succeed.');
    const after = (await payload.db.pool.query('SELECT id, email, hash, salt, updated_at FROM admins')).rows;
    verify(JSON.stringify(before) === JSON.stringify(after), 'Existing credentials and account metadata must remain identical.');
    const login = await payload.login({ collection: 'admins', data: { email, password } });
    verify(login.user?.id === id, 'Original credentials must still authenticate.');
    await assert.rejects(() => payload.login({ collection: 'admins', data: { email, password: replacement } })); checks++;
    const output = [missing, weak, blocked, ...attempts, repeated, removed].map(r => r.output).join('\n');
    verify(!output.includes(password) && !output.includes(replacement), 'Bootstrap must not print credentials.');
    console.log(`Bootstrap integration passed: ${checks} checks (real CLI, PostgreSQL, concurrency, no resets, fail-closed startup).`);
    return checks;
  } finally {
    if (id !== undefined) await payload.delete({ collection: 'admins', id, overrideAccess: true });
  }
}
