import { createHash, timingSafeEqual } from 'node:crypto';

export function stagingAccess(authorization: string | null, env: Record<string, string | undefined> = process.env): 'allowed' | 'required' | 'unavailable' {
  if (env.STAGING_MODE !== 'true') return 'allowed';
  const user = env.STAGING_ACCESS_USER;
  const password = env.STAGING_ACCESS_PASSWORD;
  if (!user || !password || password.length < 16 || user.includes(':')) return 'unavailable';
  if (!authorization?.startsWith('Basic ') || authorization.length > 2000) return 'required';
  const supplied = Buffer.from(authorization.slice(6), 'base64');
  const expected = Buffer.from(`${user}:${password}`);
  const digest = (value: Buffer) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(supplied), digest(expected)) ? 'allowed' : 'required';
}
