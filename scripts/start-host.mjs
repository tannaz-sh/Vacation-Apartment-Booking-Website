import { spawn } from 'node:child_process';

// Node hosts such as Render require 0.0.0.0 and their supplied PORT.
const port = process.env.PORT || '3000';
if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error('Invalid PORT.');
// Render Free has no interactive shell/one-off jobs. Staging initialization is
// part of startup, after the migration command and before accepting traffic.
if (process.env.STAGING_MODE === 'true') {
  const initialized = await new Promise(resolve => {
    let interrupted = false;
    const bootstrap = spawn(process.execPath, ['node_modules/payload/bin.js', 'run', 'scripts/bootstrap-admin.ts'],
      { stdio: 'inherit', env: process.env });
    const terminate = () => { interrupted = true; bootstrap.kill('SIGTERM'); };
    process.once('SIGTERM', terminate);
    process.once('SIGINT', terminate);
    bootstrap.once('error', () => resolve(false));
    bootstrap.once('exit', code => {
      process.removeListener('SIGTERM', terminate);
      process.removeListener('SIGINT', terminate);
      resolve(code === 0 && !interrupted);
    });
  });
  if (!initialized) {
    console.error('Staging startup stopped: administrator initialization did not complete.');
    process.exit(1);
  }
}
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '0.0.0.0', '--port', port], { stdio: 'inherit', env: process.env });
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.kill(signal));
server.once('error', () => { console.error('Application startup failed.'); process.exitCode = 1; });
server.once('exit', (code, signal) => { process.exitCode = code ?? (signal === 'SIGTERM' ? 0 : 1); });
