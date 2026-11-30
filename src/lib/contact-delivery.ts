import type { z } from 'zod';
import type { Payload } from 'payload';
import type { contactSchema } from './domain.ts';
import { contactConfigured } from './mail-settings.ts';
import { consumeMailQuota } from './mail-quota.ts';

export async function deliverContact(data: z.infer<typeof contactSchema>, payload: Payload) {
  if (!contactConfigured()) return 'unavailable' as const;
  const privacy = await payload.find({ collection: 'pages', overrideAccess: false, user: null, draft: false,
    depth: 0, limit: 1, where: { and: [{ slug: { equals: 'datenschutz' } }, { _status: { equals: 'published' } }] } });
  if (!privacy.docs.length) return 'unavailable' as const;
  if (!await consumeMailQuota(payload.db.pool, 'contact', data.email, process.env.PAYLOAD_SECRET || '')) return 'limited' as const;
  const result = await payload.sendEmail({
    to: process.env.CONTACT_TO!, from: process.env.MAIL_FROM_ADDRESS!, replyTo: data.email,
    subject: 'Kontaktanfrage über die Website',
    text: `Name: ${data.name}\nE-Mail: ${data.email}\n\n${data.message}`,
  });
  // Nodemailer may accept no recipients without throwing; Resend may return an
  // API error object. Neither must be reported as successful to the guest.
  if (!result || typeof result !== 'object') throw new Error('Mail provider did not confirm acceptance.');
  if ('error' in result && result.error) throw new Error('Mail provider rejected the message.');
  if ('accepted' in result && (!Array.isArray(result.accepted) || result.accepted.length === 0)) throw new Error('Mail provider rejected the recipient.');
  return 'accepted' as const;
}
