import path from 'node:path';
import { APIError, type CollectionConfig, type Field } from 'payload';
import { propertyReader } from '../lib/smoobu-apartments.ts';
import { photoLimitMiB } from '../lib/photo-upload.ts';
import { isAdmin, publishedOrAdmin } from './access.ts';

const editorialAccess = { create: isAdmin, read: publishedOrAdmin, update: isAdmin, delete: isAdmin, readVersions: isAdmin };
const seo: Field = { name: 'seo', label: 'Suchmaschinen', type: 'group', fields: [
  { name: 'title', label: 'Seitentitel', type: 'text', maxLength: 100 },
  { name: 'description', label: 'Beschreibung', type: 'textarea', maxLength: 300 },
] };

export const Media: CollectionConfig = {
  slug: 'media', labels: { singular: 'Bild', plural: 'Bilder' },
  admin: { useAsTitle: 'alt', defaultColumns: ['alt', 'filename', 'approved'],
    description: `JPG, PNG, WebP oder AVIF bis ${photoLimitMiB} MB pro Bild. Geben Sie nur Bilder frei, die öffentlich erreichbar sein dürfen. Ordnen Sie die Fotos anschließend unter Ferienwohnungen in der Bildergalerie zu.` },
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
    { name: 'alt', label: 'Bildbeschreibung (Alternativtext)', type: 'text', required: true, maxLength: 250,
      admin: { description: 'Beschreiben Sie kurz, was zu sehen ist, zum Beispiel „Helles Wohnzimmer mit Zugang zum Balkon“.' } },
    { name: 'credit', label: 'Öffentlicher Bildnachweis', type: 'text', maxLength: 250,
      admin: { description: 'Dieser Text wird beim Bild angezeigt. Leer lassen, wenn keine Namensnennung gewünscht oder vorgeschrieben ist.' } },
    { name: 'rightsNote', label: 'Interner Nachweis der Nutzungsrechte', type: 'textarea', required: true, maxLength: 2000,
      admin: { description: 'Nur für die Verwaltung. Bei eigenen Fotos kurz festhalten, wer sie aufgenommen und wann für die Website freigegeben hat. Eine gemeinsame Freigabe kann für mehrere Bilder gelten.' },
      access: { read: ({ req }) => req.user?.collection === 'admins' } },
    { name: 'approved', label: 'Nutzungsrechte geprüft und zur Veröffentlichung freigegeben', type: 'checkbox', defaultValue: false, required: true,
      admin: { description: 'Nach der Freigabe kann die Datei auch dann öffentlich erreichbar sein, wenn die Wohnung noch ein Entwurf ist.' } },
  ],
};

export const Apartments: CollectionConfig = {
  slug: 'apartments', labels: { singular: 'Ferienwohnung', plural: 'Ferienwohnungen' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'smoobuApartmentId', 'slug', 'capacity', '_status'],
    description: 'Legen Sie pro Wohnung einen eigenen Entwurf an. Tragen Sie die Smoobu-Nummer ein, ergänzen Sie Text und Bilder und prüfen Sie alles vor der Veröffentlichung. Preise, Kalender und Buchungsbedingungen pflegen Sie in Smoobu.' },
  access: editorialAccess, versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    beforeValidate: [async ({ data, originalDoc, req }) => {
      if (!data || req.user?.collection !== 'admins') return data;
      const current = { ...originalDoc, ...data };
      const id = current.smoobuApartmentId;
      if (!id) return data;
      const [facts, name] = await Promise.all([
        propertyReader.facts(id),
        !current.title && current._status === 'draft' ? propertyReader.draftTitle(id) : undefined,
      ]);
      if (name) data.title = name;
      if (facts?.capacity !== undefined) data.capacity = facts.capacity;
      if (facts?.bedrooms !== undefined) data.bedrooms = facts.bedrooms;
      if (originalDoc?.smoobuApartmentId && originalDoc.smoobuApartmentId !== id &&
          process.env.SMOOBU_PROPERTY_DETAILS === 'true' && current._status === 'published' &&
          (facts?.capacity === undefined || facts?.bedrooms === undefined)) {
        throw new APIError('Die neue Smoobu-Zuordnung konnte nicht geprüft werden. Bitte als Entwurf speichern und die Daten prüfen.', 400);
      }
      return data;
    }],
    beforeChange: [async ({ data, originalDoc, req }) => {
      const current = { ...originalDoc, ...data };
      if (current._status !== 'draft' && (!current.title?.trim() || current.capacity == null || current.bedrooms == null)) {
        throw new APIError('Bitte zuerst als Entwurf speichern und den Namen, die Gästezahl und die Schlafzimmer aus Smoobu prüfen. Fehlende Angaben können Sie hier ergänzen.', 400);
      }
      // Drafts can be prepared independently. A second published assignment would
      // disable booking for both units. Keep the public ambiguity check as a fallback.
      if (current._status === 'published' && current.smoobuApartmentId) {
        const other = await req.payload.find({
          collection: 'apartments', req, draft: false, depth: 0, limit: 1,
          select: { title: true },
          where: {
            smoobuApartmentId: { equals: current.smoobuApartmentId },
            _status: { equals: 'published' },
            ...(originalDoc?.id != null ? { id: { not_equals: originalDoc.id } } : {}),
          },
        });
        if (other.docs.length) throw new APIError('Diese Smoobu-Unterkunftsnummer ist bereits veröffentlicht. Prüfen Sie die Nummer beider Wohnungen und verwenden Sie für jede eine eigene Nummer.', 400);
      }
      return data;
    }],
  },
  fields: [
    { name: 'smoobuApartmentId', label: 'Smoobu-Unterkunftsnummer', type: 'text', maxLength: 20,
      admin: { description: 'Für „Buchen“ die Nummer dieser Unterkunft aus Smoobu eintragen. Jede Wohnung braucht eine eigene Nummer. Speichern Sie den Entwurf und öffnen Sie ihn erneut, um übernommene Daten zu prüfen.' },
      validate: (value: unknown) => !value || typeof value === 'string' && /^[1-9]\d*$/.test(value) || 'Bitte eine gültige Unterkunftsnummer eingeben.' },
    { name: 'title', label: 'Name', type: 'text', maxLength: 140,
      admin: { description: 'Ein leerer Name wird im Entwurf nach Möglichkeit aus Smoobu übernommen. Prüfen Sie, ob der Name für Gäste bestimmt ist.' } },
    { name: 'slug', label: 'Adresse der Unterseite', type: 'text', required: true, unique: true, maxLength: 100,
      admin: { description: 'Nur das letzte Stück der Adresse eintragen, zum Beispiel wohnung-am-wald. Pro Wohnung eine eigene Adresse wählen und später beibehalten, damit gespeicherte Links funktionieren.' },
      validate: (value: unknown) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Bitte Kleinbuchstaben, Zahlen und Bindestriche verwenden.' },
    { name: 'description', label: 'Beschreibung', type: 'textarea', required: true, maxLength: 12000,
      admin: { description: 'Beschreiben Sie Lage, Wohngefühl und Besonderheiten. Preis und Verfügbarkeit kommen aus Smoobu. Geben Sie hier keine privaten Daten oder Türcodes ein.' } },
    { name: 'capacity', label: 'Maximale Gästezahl', type: 'number', min: 1, max: 99,
      admin: { description: 'Bei aktiver Schnittstelle aus Smoobu. Ergänzen Sie die Gästezahl nur, wenn sie nach dem Speichern des Entwurfs fehlt.' },
      validate: (value: unknown) => value == null || Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 99 || 'Bitte eine ganze Zahl zwischen 1 und 99 eingeben.' },
    { name: 'bedrooms', label: 'Schlafzimmer', type: 'number', min: 0, max: 50,
      admin: { description: 'Bei aktiver Schnittstelle aus Smoobu. Fehlt der Wert, geben Sie die Anzahl der separaten Schlafzimmer ein. Bei einem Studio ohne separates Schlafzimmer ist das 0.' },
      validate: (value: unknown) => value == null || Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 50 || 'Bitte eine ganze Zahl zwischen 0 und 50 eingeben.' },
    { name: 'areaSqm', label: 'Wohnfläche in m²', type: 'number', min: 0.01,
      admin: { description: 'Nur die bestätigte Wohnfläche eintragen. Ohne Angabe bleibt die Fläche ausgeblendet.' } },
    { name: 'amenities', label: 'Zusätzliche Ausstattung', labels: { singular: 'Merkmal', plural: 'Merkmale' },
      admin: { description: 'Bei aktiver Schnittstelle werden verfügbare Merkmale aus Smoobu angezeigt. Ergänzen Sie hier nur fehlende Merkmale.' }, type: 'array', maxRows: 60, fields: [
      { name: 'label', label: 'Merkmal', type: 'text', required: true, maxLength: 100 },
    ] },
    { name: 'gallery', label: 'Bildergalerie', type: 'array', maxRows: 30, labels: { singular: 'Bild', plural: 'Bilder' },
      admin: { description: 'Fügen Sie pro Foto eine Zeile hinzu und wählen Sie ein Bild aus der Mediathek. Das erste freigegebene Bild ist das Titelbild. Ab zwei freigegebenen Bildern können Gäste blättern.' }, fields: [
      { name: 'image', label: 'Bild', type: 'upload', relationTo: 'media', required: true },
      { name: 'caption', label: 'Bildunterschrift', type: 'text', maxLength: 300 },
    ] },
    { name: 'arrival', label: 'Anreise', type: 'textarea', maxLength: 6000,
      admin: { description: 'Dieser Text ist öffentlich. Zugangscodes und persönliche Anreisehinweise gehören nur in die direkte Gästenachricht.' } },
    { name: 'houseRules', label: 'Hausregeln', type: 'textarea', maxLength: 6000 },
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
    { name: 'sections', label: 'Textabschnitte', type: 'array', maxRows: 60, labels: { singular: 'Textabschnitt', plural: 'Textabschnitte' }, fields: [
      { name: 'heading', label: 'Überschrift', type: 'text', maxLength: 200 },
      { name: 'body', label: 'Text', type: 'textarea', required: true, maxLength: 16000 },
    ] },
    seo,
  ],
};
