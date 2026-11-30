import { createHmac } from 'node:crypto';
import type { Payload } from 'payload';

// A shared Postgres counter survives restarts and works across app instances.
// No client-supplied proxy/IP header is trusted. Email identifiers are keyed
// hashes, expire after the window and are not stored alongside message content.
export async function consumeMailQuota(pool: Payload['db']['pool'], scope: 'contact' | 'recovery', email: string, secret: string, now = Date.now()) {
  if (secret.length < 32) throw new Error('A persistent mail quota secret is required.');
  const rules = [
    { key: `${scope}:global`, window: 3600000, limit: scope === 'contact' ? 100 : 30 },
    { key: `${scope}:${email.trim().toLowerCase()}`, window: 900000, limit: 3 },
  ];
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM mail_rate_limits WHERE expires_at <= $1', [new Date(now)]);
    for (const rule of rules) {
      const bucket = Math.floor(now / rule.window);
      const key = createHmac('sha256', secret).update(`${rule.key}:${bucket}`).digest('hex');
      const result = await client.query(`INSERT INTO mail_rate_limits (key, hits, expires_at) VALUES ($1, 1, $2)
        ON CONFLICT (key) DO UPDATE SET hits = mail_rate_limits.hits + 1
        WHERE mail_rate_limits.hits < $3 RETURNING hits`, [key, new Date((bucket + 1) * rule.window), rule.limit]);
      if (!result.rowCount) { await client.query('ROLLBACK'); return false; }
    }
    await client.query('COMMIT');
    return true;
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
