import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { createPriceLookup } from '../src/lib/smoobu-prices.ts';

const config = {
  SMOOBU_PRICE_PREVIEWS: 'true', SMOOBU_CUSTOMER_ID: '177',
  SMOOBU_API_KEY: 'test-key', SMOOBU_API_SECRET: 'synthetic-only',
};
const flat = { status: 'published', fixture: false, capacity: 4, smoobuApartmentId: '44' };
const now = () => Date.parse('2027-03-26T23:30:00Z'); // 27 March in Winterberg
const nights = {
  '2027-03-28': { available: 1, price: 125, min_length_of_stay: 2 },
  '2027-03-29': { available: 1, price: 145.5, min_length_of_stay: 1 },
};
const ok = { availableApartments: [44], prices: { 44: { currency: 'EUR', price: 315.5 } }, errorMessages: {} };

test('no external calls for incomplete settings, test units, private entries or invalid guests', async () => {
  let count = 0;
  const transport = async () => { count++; return Response.json({}); };
  for (const key of Object.keys(config)) {
    assert.equal(await createPriceLookup({ ...config, [key]: '' }, transport, now)(flat, 2), null);
  }
  const lookup = createPriceLookup(config, transport, now);
  for (const change of [{ status: 'draft' }, { fixture: true }, ...[null, '0', '3587886', '3587887', '1&x=3', '99999999999999999999']
    .map(smoobuApartmentId => ({ smoobuApartmentId }))]) {
    assert.equal(await lookup({ ...flat, ...change }, 2), null);
  }
  for (const guests of [0, -1, 1.5, 5, NaN]) assert.equal(await lookup(flat, guests), null);
  assert.equal(count, 0);
});

test('signed read calls preserve nightly rates, minimum stay across DST and direct quote with fees', async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const lookup = createPriceLookup(config, async (url, init) => {
    calls.push({ url, init });
    return Response.json(init.method === 'GET' ? { data: { 44: nights } } : ok);
  }, now);
  const [a,b] = await Promise.all([lookup(flat, 2), lookup(flat, 2)]);
  assert.deepEqual(a, { guests: 2, nights: [{ date: '2027-03-28', rate: 125 },
    { date: '2027-03-29', rate: 145.5 }], departure: '2027-03-30', total: 315.5, minimumStay: 2 });
  assert.equal(a, b);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, 'https://login.smoobu.com/api/rates?apartments%5B%5D=44&end_date=2027-06-25&start_date=2027-03-28');
  assert.equal(calls[1].url, 'https://login.smoobu.com/booking/checkApartmentAvailability');
  assert.deepEqual(JSON.parse(String(calls[1].init.body)), { arrivalDate: '2027-03-28',
    departureDate: '2027-03-30', guests: 2, apartments: [44], customerId: 177 });
  const nonces = new Set<string>();
  for (const { url, init } of calls) {
    const headers = new Headers(init.headers);
    const uri = new URL(url);
    const nonce = headers.get('X-Nonce')!;
    assert.match(nonce, /^[0-9a-f-]{36}$/);
    nonces.add(nonce);
    assert.equal(init.redirect, 'error');
    assert.equal(init.cache, 'no-store');
    assert.equal(headers.get('X-API-Key'), config.SMOOBU_API_KEY);
    assert.equal(headers.has('Api-Key'), false);
    const input = [init.method, uri.pathname, uri.search.slice(1), headers.get('X-Timestamp'), nonce,
      createHash('sha256').update(String(init.body ?? '')).digest('hex'), config.SMOOBU_API_KEY].join('\n');
    assert.equal(headers.get('X-Signature'), createHmac('sha256', config.SMOOBU_API_SECRET).update(input).digest('base64'));
    assert.equal(JSON.stringify({ url, init }).includes(config.SMOOBU_API_SECRET), false);
  }
  assert.equal(nonces.size, 2);
});

test('a calendar price alone never overrides a block, missing night or incomplete quote', async () => {
  for (const entry of [null, { price: 130, available: 0 }, { price: null, available: 1 },
    { price: -1, available: 1 }, { price: 0, available: 1 }, { price: '120', available: 1 },
    { price: 125, available: 1, min_length_of_stay: 2 }]) {
    let calls = 0;
    const lookup = createPriceLookup(config, async () => {
      calls++;
      return Response.json({ data: { 44: { '2027-03-28': entry }, 45: nights } });
    }, now);
    assert.equal(await lookup(flat, 1), null);
    assert.equal(calls, 1);
  }
  for (const quote of [{}, { ...ok, availableApartments: [45] }, { ...ok, errorMessages: { 44: { errorCode: 401 } } },
    { ...ok, prices: { 44: { price: 120, currency: 'USD' } } }, { ...ok, prices: { 44: { price: 0, currency: 'EUR' } } },
    { ...ok, prices: { 45: { price: 180, currency: 'EUR' } } }]) {
    const lookup = createPriceLookup(config, async (_, init) =>
      Response.json(init.method === 'GET' ? { data: { 44: nights } } : quote), now);
    assert.equal(await lookup(flat, 2), null);
  }
});

test('rejects disallowed arrival and finds the next confirmed alternative', async () => {
  let count = 0;
  const lookup = createPriceLookup(config, async () =>
    Response.json([{ data: { 44: nights } }, { ...ok, errorMessages: { 44: {} } }, ok][count++]), now);
  const example = await lookup(flat, 3);
  assert.deepEqual(example?.nights, [{ date: '2027-03-29', rate: 145.5 }]);
  assert.equal(example?.guests, 3);
  assert.equal(count, 3);
});

test('cache isolates guest counts and units, expires after three minutes and fails closed on outages', async () => {
  let time = now(), count = 0;
  const lookup = createPriceLookup(config, async (_, init) => {
    count++;
    if (time > now()) throw new Error('simulated outage');
    return Response.json(init.method === 'GET' ? { data: { 44: nights } } : ok);
  }, () => time);
  assert.ok(await lookup(flat, 1));
  assert.ok(await lookup(flat, 1));
  assert.equal(count, 2);
  assert.ok(await lookup(flat, 2));
  assert.equal(count, 4);
  assert.equal(await lookup({ ...flat, smoobuApartmentId: '45' }, 2), null);
  assert.equal(count, 5);
  time += 180000;
  assert.equal(await lookup(flat, 1), null);
  assert.equal(count, 6);
  for (const response of [new Response('no', { status: 429 }), new Response('invalid json')]) {
    assert.equal(await createPriceLookup(config, async () => response, now)(flat, 1), null);
  }
});
