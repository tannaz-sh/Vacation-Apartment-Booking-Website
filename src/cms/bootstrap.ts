import type { Payload } from 'payload';

/** Initialize an empty CMS, never update or reset an existing administrator. */
export async function ensureInitialAdministrator(payload: Payload, env: Record<string, string | undefined>) {
  // Serialize competing starts, including overlapping deployments. This lock is
  // independent of Payload's create transaction and is released on process exit.
  const lock = await payload.db.pool.connect();
  try {
    await lock.query('BEGIN');
    await lock.query("SET LOCAL lock_timeout = '30s'");
    await lock.query('SELECT pg_advisory_xact_lock(138034, 1)');
    const existing = await payload.count({ collection: 'admins', overrideAccess: true });
    if (existing.totalDocs > 0) return 'existing' as const;

    const email = env.BOOTSTRAP_ADMIN_EMAIL?.trim();
    const password = env.BOOTSTRAP_ADMIN_PASSWORD;
    if (!email || !password || password.length < 14) {
      throw new Error('Empty CMS requires bootstrap email and a password of at least 14 characters.');
    }
    const admin = await payload.create({ collection: 'admins', overrideAccess: true,
      context: { bootstrapAdmin: true }, data: { email, password } });
    // Verify the stored password through Payload auth without logging tokens.
    const login = await payload.login({ collection: 'admins', data: { email, password } });
    if (login.user?.id !== admin.id) throw new Error('Initial administrator authentication failed.');
    return 'created' as const;
  } finally {
    try { await lock.query('ROLLBACK'); } finally { lock.release(); }
  }
}
