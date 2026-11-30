// Isolated physical recovery rehearsal; never reads an operator database.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { access, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const modulePath = process.env.RECOVERY_POSTGRES_MODULE;
if (!modulePath) throw new Error('Provide the installed embedded-postgres module path in RECOVERY_POSTGRES_MODULE.');
const { default: EmbeddedPostgres } = await import(pathToFileURL(path.resolve(modulePath)).href);
await mkdir(path.join(root, '.local'), { recursive: true });
const runRoot = await mkdtemp(path.join(root, '.local/recovery-'));
const source = path.join(runRoot, 'source');
const backup = path.join(runRoot, 'snapshot');
const restored = path.join(runRoot, 'restored');
await mkdir(path.join(source, 'media'), { recursive: true });
const password = randomBytes(24).toString('hex');
const databaseURL = `postgresql://recovery:${password}@127.0.0.1:55435/support_recovery_test`;
const env = { ...process.env, DATABASE_URL: databaseURL, TEST_DATABASE_URL: databaseURL,
  PAYLOAD_SECRET: randomBytes(48).toString('hex'), RECOVERY_RUN_ROOT: runRoot,
  RECOVERY_EMAIL: 'isolated-recovery@example.test', RECOVERY_PASSWORD: randomBytes(24).toString('hex'),
  SITE_URL: 'http://127.0.0.1:5145', CONTACT_ENABLED: 'false', MAIL_PROVIDER: '', STAGING_MODE: 'false' };
const makeDatabase = dir => new EmbeddedPostgres({ databaseDir: path.join(dir, 'database'), user: 'recovery', password,
  port: 55435, persistent: true, authMethod: 'scram-sha-256', autoRehydrateSymlinks: true,
  postgresFlags: ['-h', '127.0.0.1', '-c', 'unix_socket_directories='], onLog: () => {}, onError: message => console.error(message) });
const sourceDB = makeDatabase(source), restoredDB = makeDatabase(restored);
let active;
async function fixture(mode, dir, expectMissingMedia = false) {
  const proofPath = path.join(runRoot, `${mode}-result.json`);
  await rm(proofPath, { force: true });
  const child = spawn(process.execPath, ['node_modules/payload/bin.js', 'run', 'tests/recovery.fixture.ts'], {
    cwd: root, env: { ...env, RECOVERY_MODE: mode, MEDIA_DIR: path.join(dir, 'media') }, stdio: expectMissingMedia ? 'pipe' : 'inherit',
  });
  let diagnostics = '';
  if (expectMissingMedia) {
    const collect = chunk => { diagnostics = (diagnostics + chunk.toString()).slice(-65536); };
    child.stdout.on('data', collect); child.stderr.on('data', collect);
  }
  const code = await new Promise((resolve, reject) => { child.once('error', reject); child.once('exit', resolve); });
  if (expectMissingMedia) {
    assert.notEqual(code, 0, 'An incomplete media backup must fail the test process.');
    assert.ok(diagnostics.includes('Original and generated thumbnail files must exist.'), 'The failure must identify missing media.');
    await assert.rejects(access(proofPath));
    console.log('Missing-media probe correctly failed; incomplete backup was not accepted.');
    return;
  }
  assert.equal(code, 0, `Recovery ${mode} process failed.`);
  const proof = JSON.parse(await readFile(proofPath, 'utf8'));
  assert.equal(proof.passed, true, `Recovery ${mode} did not complete.`);
  return proof;
}
try {
  await sourceDB.initialise();
  await sourceDB.start(); active = sourceDB;
  await sourceDB.createDatabase('support_recovery_test');
  await fixture('seed', source);
  // Both writers and PostgreSQL are stopped before copying the COMPLETE cluster.
  // This is a local same-version cold backup, not a Render managed-DB procedure.
  await sourceDB.stop(); active = undefined;
  await cp(source, backup, { recursive: true, force: false, errorOnExist: true, verbatimSymlinks: true });
  await cp(backup, restored, { recursive: true, force: false, errorOnExist: true, verbatimSymlinks: true });
  // The verifier must work without the original database or original media paths.
  await rename(source, path.join(runRoot, 'source-offline'));
  await assert.rejects(access(source));
  const started = Date.now();
  await restoredDB.start(); active = restoredDB;
  const result = await fixture('verify', restored);
  const manifest = JSON.parse(await readFile(path.join(runRoot, 'manifest.json'), 'utf8'));
  const imagePath = path.join(restored, 'media', manifest.imageFilename);
  const removedImage = path.join(runRoot, 'withheld-test-image');
  await rename(imagePath, removedImage);
  try { await fixture('verify', restored, true); }
  finally { await rename(removedImage, imagePath); }
  await restoredDB.stop(); active = undefined;
  const report = { ...result, missingMediaRejected: true, sourcePathsUnavailable: true, restoreAndVerifyMs: Date.now() - started,
    method: 'Full stopped PostgreSQL cluster and matching media copy; local same-version test only', checkedAt: new Date().toISOString() };
  await writeFile(path.join(runRoot, 'report.json'), JSON.stringify(report, null, 2), { mode: 0o600 });
  console.log(`Recovery rehearsal passed: ${result.checks} assertions; original data paths unavailable; ${report.restoreAndVerifyMs} ms.`);
  console.log(`Status-only report: ${path.relative(root, path.join(runRoot, 'report.json'))}`);
} finally {
  if (active) await active.stop();
}
