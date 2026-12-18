import { createHash, createHmac, randomUUID } from 'node:crypto';

// Server-side only. Never accept a URL, an apartment ID or dates from a visitor.
type Listing = {
  status: string; fixture: boolean; capacity: number; smoobuApartmentId: string | null;
};
type Night = { date: string; rate: number };
export type ExampleStay = { nights: Night[]; departure: string; guests: number; total: number; minimumStay?: number };
type Credentials = { key: string; secret: string; customerId: number };
export type Environment = Record<string, string | undefined>;
export type Transport = (url: string, init: RequestInit) => Promise<Response>;

export const testUnits = new Set(['3587886', '3587887']);
const dayInBerlin = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function asObject(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
export function validId(value: string | null | undefined): value is string {
  return !!value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value));
}
function validAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 &&
    value < Number.MAX_SAFE_INTEGER / 100 && value === Number(value.toFixed(2));
}
function plusDays(date: string, days: number) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Sign only the fixed read endpoints used for guest-facing property data.
export async function readSmoobu(credentials: Credentials, transport: Transport, signal: AbortSignal,
  request: { query: string } | { body: string } | { property: string | null }) {
  const method = 'body' in request ? 'POST' : 'GET';
  if ('property' in request && request.property !== null && !validId(request.property)) throw new Error('Invalid unit');
  const path = 'property' in request ? '/api/apartments' + (request.property ? '/' + request.property : '')
    : 'query' in request ? '/api/rates' : '/booking/checkApartmentAvailability';
  const query = 'query' in request ? request.query : '';
  const body = 'body' in request ? request.body : undefined;
  const time = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const nonce = randomUUID();
  const hash = createHash('sha256').update(body ?? '').digest('hex');
  const message = [method, path, query, time, nonce, hash, credentials.key].join('\n');
  const signature = createHmac('sha256', credentials.secret).update(message).digest('base64');
  const response = await transport('https://login.smoobu.com' + path + (query ? '?' + query : ''), {
    method, body, signal, cache: 'no-store', redirect: 'error',
    headers: {
      'X-API-Key': credentials.key, 'X-Nonce': nonce, 'X-Timestamp': time, 'X-Signature': signature,
      Accept: 'application/json', ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!response.ok) throw new Error('Smoobu lookup unavailable');
  return asObject(await response.json());
}

async function example(credentials: Credentials, transport: Transport, id: string, guests: number,
  start: string): Promise<ExampleStay | null> {
  const signal = AbortSignal.timeout(3500);
  const end = plusDays(start, 89);
  const query = new URLSearchParams({ 'apartments[]': id, end_date: end, start_date: start }).toString();
  const rates = await readSmoobu(credentials, transport, signal, { query });
  const calendar = asObject(asObject(rates.data)[id]);
  let attempts = 0;
  for (let offset = 0; offset < 90 && attempts < 3; offset++) {
    const arrivalDate = plusDays(start, offset);
    const minimum = asObject(calendar[arrivalDate]).min_length_of_stay;
    const length = minimum ?? 1;
    if (typeof length !== 'number' || !Number.isInteger(length) || length < 1 || offset + length > 90) continue;
    const nights: Night[] = [];
    for (let i = 0; i < length; i++) {
      const date = plusDays(arrivalDate, i);
      const night = asObject(calendar[date]);
      if (typeof night.available !== 'number' || !Number.isInteger(night.available) ||
          night.available < 1 || !validAmount(night.price)) break;
      nights.push({ date, rate: night.price });
    }
    if (nights.length !== length) continue;
    const departureDate = plusDays(arrivalDate, length);
    const body = JSON.stringify({ arrivalDate, departureDate, guests,
      apartments: [Number(id)], customerId: credentials.customerId });
    attempts++;
    const quote = await readSmoobu(credentials, transport, signal, { body });
    if (Object.hasOwn(asObject(quote.errorMessages), id) || !Array.isArray(quote.availableApartments) ||
        !quote.availableApartments.includes(Number(id))) continue;
    const offer = asObject(asObject(quote.prices)[id]);
    // Never infer an average, fees or a stay total from calendar prices.
    if (offer.currency === 'EUR' && validAmount(offer.price)) {
      return { guests, nights, departure: departureDate, total: offer.price,
        ...(minimum == null ? {} : { minimumStay: length }) };
    }
  }
  return null;
}

// Bound requests per process and coalesce concurrent renders. Never serve stale
// results after expiry. Only the public example, never the API reply, is cached.
export function createPriceLookup(env: Environment, transport: Transport, now = Date.now) {
  const cache = new Map<string, { until: number; result: Promise<ExampleStay | null> }>();
  return async function lookup(listing: Listing, guests: number) {
    const id = listing.smoobuApartmentId;
    const { SMOOBU_API_KEY: key, SMOOBU_API_SECRET: secret, SMOOBU_CUSTOMER_ID: customerId } = env;
    if (env.SMOOBU_PRICE_PREVIEWS !== 'true' || !key || !secret || !validId(customerId) ||
        !validId(id) || testUnits.has(id) || listing.fixture || listing.status !== 'published' ||
        !Number.isInteger(guests) || guests < 1 || guests > listing.capacity || guests > 99) return null;
    const time = now();
    const start = plusDays(dayInBerlin.format(time), 1);
    const ref = [customerId, id, guests, start].join('/');
    const cached = cache.get(ref);
    if (cached && cached.until > time) return cached.result;
    for (const [k, item] of cache) if (item.until <= time) cache.delete(k);
    if (cache.size >= 128) return null;
    const result = example({ key, secret, customerId: Number(customerId) }, transport, id, guests, start)
      .catch(() => null);
    cache.set(ref, { until: time + 180_000, result });
    return result;
  };
}
