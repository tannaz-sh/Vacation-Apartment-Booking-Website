import { asObject, readSmoobu, testUnits, validId, type Environment, type Transport } from './smoobu-prices.ts';

const beds = {
  doubleBeds: ['Doppelbett', 'Doppelbetten'], singleBeds: ['Einzelbett', 'Einzelbetten'],
  sofaBeds: ['Schlafsofa', 'Schlafsofas'], couches: ['Sofa', 'Sofas'],
  childBeds: ['Kinderbett', 'Kinderbetten'], queenSizeBeds: ['Queensize-Bett', 'Queensize-Betten'],
  kingSizeBeds: ['Kingsize-Bett', 'Kingsize-Betten'],
};
const translations = new Map(Object.entries({
  'wi-fi': 'WLAN', wifi: 'WLAN', wlan: 'WLAN', 'wireless internet': 'WLAN', internet: 'Internet',
  kitchen: 'Küche', heating: 'Heizung', 'air conditioning': 'Klimaanlage', parking: 'Parkplatz',
  'free parking': 'Kostenloser Parkplatz', 'free parking on premises': 'Kostenloser Parkplatz am Haus',
  elevator: 'Aufzug', lift: 'Aufzug', 'washing machine': 'Waschmaschine', washer: 'Waschmaschine',
  dryer: 'Trockner', dishwasher: 'Geschirrspüler', fridge: 'Kühlschrank', refrigerator: 'Kühlschrank',
  'hair dryer': 'Haartrockner', hairdryer: 'Haartrockner', iron: 'Bügeleisen', balcony: 'Balkon',
  terrace: 'Terrasse', garden: 'Garten', fireplace: 'Kamin', microwave: 'Mikrowelle', oven: 'Backofen',
  'coffee machine': 'Kaffeemaschine', kettle: 'Wasserkocher', towels: 'Handtücher',
  'bed linen': 'Bettwäsche', 'pets allowed': 'Haustiere erlaubt', 'smoke detector': 'Rauchmelder',
  'hot tub': 'Whirlpool', 'cable tv': 'Kabel-TV', 'high chair': 'Hochstuhl', crib: 'Babybett',
  'holiday rental': 'Ferienunterkunft', apartment: 'Ferienwohnung', 'vacation apartment': 'Ferienwohnung',
  'holiday home': 'Ferienhaus', house: 'Haus', 'entire home': 'Ganze Unterkunft',
}));
function label(raw: unknown, limit = 100) {
  if (typeof raw !== 'string') return undefined;
  const text = raw.trim().replace(/\s+/g, ' ');
  return text && text.length <= limit && !/[<>]/.test(text) ? text : undefined;
}
function count(raw: unknown, min = 0, max = 50) {
  return typeof raw === 'number' && Number.isInteger(raw) && raw >= min && raw <= max ? raw : undefined;
}
function localize(text: string) {
  return translations.get(text.toLowerCase()) ?? text;
}
export function amenitiesOf(...groups: unknown[]) {
  const values = new Map<string, string>();
  for (const group of groups) {
    if (!Array.isArray(group)) continue;
    for (const item of group) {
      const text = label(item);
      if (!text) continue;
      const name = localize(text);
      if (!values.has(name.toLowerCase())) values.set(name.toLowerCase(), name);
    }
  }
  return [...values.values()];
}

// Explicit projection. Do not copy addresses, coordinates, internal notes or raw replies.
export function propertyFacts(raw: unknown) {
  const item = asObject(raw);
  const rooms = asObject(item.rooms);
  const type = label(asObject(item.type).name);
  return {
    capacity: count(rooms.maxOccupancy, 1, 99),
    bedrooms: count(rooms.bedrooms),
    bathrooms: count(rooms.bathrooms),
    beds: Object.entries(beds).flatMap(([key, names]) => {
      const n = count(rooms[key], 1, 99);
      return n ? [n + ' ' + names[n === 1 ? 0 : 1]] : [];
    }),
    city: label(asObject(item.location).city),
    propertyType: type ? localize(type) : undefined,
    amenities: amenitiesOf(item.amenities, item.equipments),
  };
}
export type PropertyFacts = ReturnType<typeof propertyFacts>;
type Result = PropertyFacts | null;
type CacheItem = { until: number; result: Promise<Result> };

export function createPropertyReader(env: Environment, transport: Transport, now = Date.now) {
  const cache = new Map<string, CacheItem>();
  function config(id: string | null | undefined) {
    const { SMOOBU_API_KEY: key, SMOOBU_API_SECRET: secret, SMOOBU_CUSTOMER_ID: customerId } = env;
    if (env.SMOOBU_PROPERTY_DETAILS !== 'true' || !key || !secret || !validId(customerId) ||
        !validId(id) || testUnits.has(id)) return null;
    return { key, secret, customerId: Number(customerId) };
  }
  async function facts(id: string | null | undefined): Promise<Result> {
    const credentials = config(id);
    if (!credentials || !id) return null;
    const time = now();
    const ref = credentials.customerId + '/' + id;
    const hit = cache.get(ref);
    if (hit && hit.until > time) return hit.result;
    for (const [k,v] of cache) if (v.until <= time) cache.delete(k);
    if (cache.size >= 128) return null;
    const result = readSmoobu(credentials, transport, AbortSignal.timeout(2500), { property: id })
      .then(data => data.id !== undefined && String(data.id) !== id ? null : propertyFacts(data))
      .catch(() => null);
    cache.set(ref, { until: time + 180_000, result });
    return result;
  }
  // Names in /api/apartments may be internal. Only ever propose one in an admin draft.
  async function draftTitle(id: string) {
    const credentials = config(id);
    if (!credentials) return undefined;
    try {
      const { apartments } = await readSmoobu(credentials, transport, AbortSignal.timeout(2500), { property: null });
      if (!Array.isArray(apartments)) return undefined;
      const match = apartments.find(item => String(asObject(item).id) === id);
      return label(asObject(match).name, 140);
    } catch { return undefined; }
  }
  return { facts, draftTitle };
}

export const propertyReader = createPropertyReader(process.env, (url, init) => fetch(url, init));

type Local = { capacity?: number | null; bedrooms?: number | null; amenities: string[] };
export function combinedFacts(local: Local, remote: Result) {
  return {
    capacity: remote?.capacity ?? local.capacity,
    bedrooms: remote?.bedrooms ?? local.bedrooms,
    amenities: amenitiesOf(local.amenities, remote?.amenities),
    bathrooms: remote?.bathrooms,
    beds: remote?.beds ?? [],
    city: remote?.city,
    propertyType: remote?.propertyType,
  };
}
