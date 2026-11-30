import path from 'node:path';
import { APIError, type CollectionConfig, type Field } from 'payload';
import { isAdmin, publishedOrAdmin } from './access.ts';

const editorialAccess = { create: isAdmin, read: publishedOrAdmin, update: isAdmin, delete: isAdmin, readVersions: isAdmin };
const seo: Field = { name: 'seo', label: 'Suchmaschinen', type: 'group', fields: [
  { name: 'title', label: 'Seitentitel', type: 'text', maxLength: 100 },
  { name: 'description', label: 'Beschreibung', type: 'textarea', maxLength: 300 },
] };

export const Media: CollectionConfig = {
  slug: 'media', labels: { singular: 'Bild', plural: 'Bilder' },
  admin: { useAsTitle: 'alt', defaultColumns: ['alt', 'filename', 'approved'],
    description: 'Nur eigene oder lizenzierte Bilder hochladen. Ohne Freigabe sind Bilddateien nicht öffentlich abrufbar.' },
  access: { create: isAdmin, read: ({ req }) => req.user?.collection === 'admins' ? true : { approved: { equals: true } }, update: isAdmin, delete: isAdmin },
  // Runtime uploads live on a separately mounted volume, not in the build bundle.
  upload: { staticDir: path.resolve(/* turbopackIgnore: true */ process.env.MEDIA_DIR || 'media'),
    modifyResponseHeaders: ({ headers }) => { headers.set('Cache-Control', 'private, no-store'); return headers; },
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    imageSizes: [{ name: 'card', width: 800, height: 600, position: 'centre' }],
    adminThumbnail: 'card', formatOptions: { format: 'webp' }, resizeOptions: { width: 2400, withoutEnlargement: true } },
  hooks: { beforeDelete: [async ({ id, req }) => {
    // Avoid breaking published pages and recoverable editorial drafts.
    const [apartments, pages] = await Promise.all([
      req.payload.count({ collection: 'apartments', overrideAccess: true, req, where: { 'gallery.image': { equals: id } } }),
      req.payload.count({ collection: 'pages', overrideAccess: true, req, where: { image: { equals: id } } }),
    ]);
    if (apartments.totalDocs || pages.totalDocs) throw new APIError('Das Bild wird noch verwendet. Entfernen Sie es zuerst aus den Wohnungen oder Seiten.', 400);
  }] },
  fields: [
    { name: 'alt', label: 'Bildbeschreibung (Alternativtext)', type: 'text', required: true, maxLength: 250 },
    { name: 'credit', label: 'Öffentlicher Bildnachweis', type: 'text', maxLength: 250 },
    { name: 'rightsNote', label: 'Interner Nachweis der Nutzungsrechte', type: 'textarea', required: true, maxLength: 2000,
      access: { read: ({ req }) => req.user?.collection === 'admins' } },
    { name: 'approved', label: 'Nutzungsrechte geprüft und zur Veröffentlichung freigegeben', type: 'checkbox', defaultValue: false, required: true },
  ],
};

export const Apartments: CollectionConfig = {
  slug: 'apartments', labels: { singular: 'Ferienwohnung', plural: 'Ferienwohnungen' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', 'capacity', '_status'],
    description: 'Beschreibung und Bilder der Unterkunft. Verfügbarkeit, Preise und Buchungen werden in Smoobu gepflegt.' },
  access: editorialAccess, versions: { drafts: true, maxPerDoc: 20 },
  fields: [
    { name: 'title', label: 'Name', type: 'text', required: true, maxLength: 140 },
    { name: 'slug', label: 'Adresse der Unterseite', type: 'text', required: true, unique: true, maxLength: 100,
      validate: (value: unknown) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Bitte Kleinbuchstaben, Zahlen und Bindestriche verwenden.' },
    { name: 'description', label: 'Beschreibung', type: 'textarea', required: true, maxLength: 12000 },
    { name: 'capacity', label: 'Maximale Gästezahl', type: 'number', required: true, min: 1, max: 99,
      validate: (value: unknown) => Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 99 || 'Bitte eine ganze Zahl zwischen 1 und 99 eingeben.' },
    { name: 'bedrooms', label: 'Schlafzimmer', type: 'number', required: true, min: 0, max: 50,
      validate: (value: unknown) => Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 50 || 'Bitte eine ganze Zahl zwischen 0 und 50 eingeben.' },
    { name: 'amenities', label: 'Ausstattung', type: 'array', maxRows: 60, fields: [
      { name: 'label', label: 'Merkmal', type: 'text', required: true, maxLength: 100 },
    ] },
    { name: 'gallery', label: 'Bildergalerie', type: 'array', maxRows: 30, admin: { description: 'Die Reihenfolge hier bestimmt die Anzeige; das erste freigegebene Bild ist das Titelbild.' }, fields: [
      { name: 'image', label: 'Bild', type: 'upload', relationTo: 'media', required: true },
      { name: 'caption', label: 'Bildunterschrift', type: 'text', maxLength: 300 },
    ] },
    { name: 'arrival', label: 'Anreise', type: 'textarea', maxLength: 6000 },
    { name: 'houseRules', label: 'Hausregeln', type: 'textarea', maxLength: 6000 },
    { name: 'smoobuApartmentId', label: 'Smoobu-Unterkunftsnummer', type: 'text', maxLength: 20,
      validate: (value: unknown) => !value || typeof value === 'string' && /^[1-9]\d*$/.test(value) || 'Bitte eine gültige Unterkunftsnummer eingeben.' },
    { name: 'featured', label: 'Hervorgehobene Unterkunft', type: 'checkbox', defaultValue: false },
    { name: 'order', label: 'Reihenfolge', type: 'number', defaultValue: 0, required: true, min: 0, max: 10000 },
    seo,
  ],
};

export const Pages: CollectionConfig = {
  slug: 'pages', labels: { singular: 'Seite', plural: 'Seitentexte' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status'],
    description: 'Nur freigegebene Texte veröffentlichen. HTML und Skripte werden nicht ausgeführt. Rechtstexte müssen vom Betreiber bereitgestellt werden.' },
  access: editorialAccess, versions: { drafts: true, maxPerDoc: 20 },
  fields: [
    { name: 'slug', label: 'Seite', type: 'select', required: true, unique: true, options: [
      { label: 'Startseite', value: 'home' }, { label: 'Über uns', value: 'ueber-uns' },
      { label: 'Kontaktinformationen', value: 'kontakt' }, { label: 'Impressum', value: 'impressum' },
      { label: 'Datenschutz', value: 'datenschutz' }, { label: 'Buchungsbedingungen', value: 'buchungsbedingungen' },
    ] },
    { name: 'title', label: 'Überschrift', type: 'text', required: true, maxLength: 200 },
    { name: 'intro', label: 'Einleitung', type: 'textarea', maxLength: 4000 },
    { name: 'image', label: 'Bild', type: 'upload', relationTo: 'media' },
    { name: 'sections', label: 'Textabschnitte', type: 'array', maxRows: 60, fields: [
      { name: 'heading', label: 'Überschrift', type: 'text', maxLength: 200 },
      { name: 'body', label: 'Text', type: 'textarea', required: true, maxLength: 16000 },
    ] },
    seo,
  ],
};
