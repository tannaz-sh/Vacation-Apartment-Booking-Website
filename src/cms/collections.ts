import { APIError, type CollectionConfig } from 'payload';
import { isAdmin, publishedOrAdmin } from './access.ts';
import { supportPages } from '../lib/support.ts';
import { consumeMailQuota } from '../lib/mail-quota.ts';
import { mailConfigured } from '../lib/mail-settings.ts';

function requireAdminPassword(password: unknown) {
  if (typeof password !== 'string' || password.length < 14) {
    throw new APIError('Das Passwort muss mindestens 14 Zeichen lang sein.', 400);
  }
}

export const Admins: CollectionConfig = {
  slug: 'admins', labels: { singular: 'Administrator', plural: 'Administratoren' },
  admin: { useAsTitle: 'email' },
  auth: { tokenExpiration: 7200, maxLoginAttempts: 5, lockTime: 600000,
    forgotPassword: { expiration: 1800000, minRequestInterval: 60000 },
    cookies: { sameSite: 'Strict', secure: process.env.SITE_URL?.startsWith('https://') ?? false } },
  access: { admin: ({ req }) => req.user?.collection === 'admins', create: isAdmin, read: isAdmin,
    update: isAdmin, delete: isAdmin },
  hooks: { beforeOperation: [async ({ operation, args, req }) => {
    // Payload resets bypass beforeChange. Reject before changing the hash or consuming the token.
    if (operation === 'resetPassword') {
      const password = 'data' in args && args.data && 'password' in args.data ? args.data.password : undefined;
      requireAdminPassword(password);
    }
    if (operation === 'forgotPassword') {
      if (!mailConfigured()) throw new APIError('Passwort-Wiederherstellung ist noch nicht eingerichtet.', 503);
      const email = 'data' in args && args.data && 'email' in args.data ? String(args.data.email) : '';
      if (email.length > 254 || !await consumeMailQuota(req.payload.db.pool, 'recovery', email, process.env.PAYLOAD_SECRET || '')) {
        throw new APIError('Bitte versuchen Sie es später erneut.', 429);
      }
    }
  }], beforeChange: [({ operation, req, data }) => {
    if (data.password) requireAdminPassword(data.password);
    // Payload's first-register route bypasses create access. Block it here too.
    if (operation === 'create' && req.user?.collection !== 'admins' && req.context.bootstrapAdmin !== true) {
      throw new APIError('Öffentliche Registrierung ist nicht erlaubt.', 403);
    }
    return data;
  }] },
  fields: [{ name: 'name', label: 'Name', type: 'text', maxLength: 120 }],
};

export const SupportTopics: CollectionConfig = {
  slug: 'support-topics', labels: { singular: 'Support-Thema', plural: 'Support-Themen' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'page', 'section', '_status'],
    description: 'Themen und Antworten für das Hilfe-Fenster. Nur freigegebene Inhalte veröffentlichen.' },
  access: { create: isAdmin, read: publishedOrAdmin, update: isAdmin, delete: isAdmin, readVersions: isAdmin },
  versions: { drafts: true, maxPerDoc: 20 },
  fields: [
    { name: 'title', label: 'Thema', type: 'text', required: true, maxLength: 120 },
    { name: 'page', label: 'Auf welcher Seite anzeigen?', type: 'select', required: true, defaultValue: 'all', options: [...supportPages] },
    { name: 'section', label: 'Bereich der Seite', type: 'text', maxLength: 120,
      admin: { description: 'Zum Beispiel Ausstattung, Anreise oder Bezahlung. Wird im Hilfe-Fenster unter dem Thema angezeigt.' } },
    { name: 'order', label: 'Reihenfolge', type: 'number', defaultValue: 0, required: true, min: 0, max: 10000 },
    { name: 'questions', label: 'Fragen und Antworten', type: 'array', required: true, minRows: 1, maxRows: 50,
      labels: { singular: 'Frage', plural: 'Fragen' }, fields: [
        { name: 'question', label: 'Frage', type: 'text', required: true, maxLength: 240 },
        { name: 'answer', label: 'Antwort', type: 'textarea', required: true, maxLength: 5000 },
      ] },
  ],
};
