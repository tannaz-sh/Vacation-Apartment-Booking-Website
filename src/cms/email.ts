import { siteName } from '../lib/brand.ts';
import type { EmailAdapter } from 'payload';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { resendAdapter } from '@payloadcms/email-resend';
import { mailConfigured } from '../lib/mail-settings.ts';

export async function emailAdapter(): Promise<EmailAdapter> {
  if (!mailConfigured()) return () => ({ name: 'disabled-until-configured',
    defaultFromAddress: 'unconfigured@example.invalid', defaultFromName: siteName,
    sendEmail: async () => { throw new Error('Email transport is not configured.'); } });
  const common = { defaultFromAddress: process.env.MAIL_FROM_ADDRESS!, defaultFromName: siteName };
  const base = process.env.MAIL_PROVIDER === 'resend' ? resendAdapter({ ...common, apiKey: process.env.RESEND_API_KEY! }) : await nodemailerAdapter({ ...common, skipVerify: true, transportOptions: {
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT), secure: process.env.SMTP_PORT === '465',
    requireTLS: true, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
    disableFileAccess: true, disableUrlAccess: true,
  } });
  return args => {
    const adapter = base(args);
    return { ...adapter, sendEmail: async message => {
      try {
        const result = await adapter.sendEmail(message);
        if (!result || typeof result !== 'object' || ('error' in result && result.error) ||
          ('accepted' in result && (!Array.isArray(result.accepted) || result.accepted.length === 0))) {
          throw new Error('Email not accepted.');
        }
        return result;
      } catch {
        // Provider errors can contain recipient addresses or transport details.
        throw new Error('Email transport failed.');
      }
    } };
  };
}
