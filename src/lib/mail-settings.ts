import { z } from 'zod';

export function mailConfigured(env: Record<string, string | undefined> = process.env) {
  if (!z.email().safeParse(env.MAIL_FROM_ADDRESS).success) return false;
  if (env.MAIL_PROVIDER === 'resend') return Boolean(env.RESEND_API_KEY);
  return env.MAIL_PROVIDER === 'smtp' && Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD) &&
    ['465', '587'].includes(env.SMTP_PORT || '');
}
export function contactConfigured(env: Record<string, string | undefined> = process.env) {
  return env.CONTACT_ENABLED === 'true' && mailConfigured(env) && z.email().safeParse(env.CONTACT_TO).success;
}
