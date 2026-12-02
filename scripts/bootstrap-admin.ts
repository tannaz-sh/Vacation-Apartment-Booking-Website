import { getPayload } from 'payload';
import config from '../src/payload.config.ts';
import { cmsConfigured } from '../src/lib/cms-settings.ts';
import { ensureInitialAdministrator } from '../src/cms/bootstrap.ts';

if (!cmsConfigured()) throw new Error('Set DATABASE_URL and a PAYLOAD_SECRET of at least 32 characters.');
const payload = await getPayload({ config });
let failed = false;
try {
  const result = await ensureInitialAdministrator(payload, process.env);
  console.log(result === 'created'
    ? 'Administrator created. Bootstrap authentication verified. Save credentials privately, then remove bootstrap variables.'
    : 'Administrator already initialized. Existing accounts unchanged.');
} catch {
  // Database/auth error objects can include sensitive values. Keep startup
  // diagnostics useful without dumping environment values or credential data.
  console.error('Administrator initialization failed. Check database/migrations and bootstrap configuration. No existing credentials were changed.');
  failed = true;
} finally { await payload.destroy(); }
// Propagate failure through `payload run`; setting exitCode alone was observed
// to return success in the actual CLI integration test.
if (failed) throw new Error('Administrator initialization failed; refusing startup.');
