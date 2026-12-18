import assert from 'node:assert/strict';
import test from 'node:test';
import { beginBooking, bookingDestination, consumeBooking } from '../src/lib/booking-intent.ts';
import { configuredBookingEmbed, smoobuApartmentEmbedUrl } from '../src/lib/booking-embed.ts';
import { combinedFacts, createPropertyReader, propertyFacts } from '../src/lib/smoobu-apartments.ts';
import { listingFilters } from '../src/lib/listing-filters.ts';

const config = {
  SMOOBU_PROPERTY_DETAILS: 'true', SMOOBU_CUSTOMER_ID: '177',
  SMOOBU_API_KEY: 'test-key', SMOOBU_API_SECRET: 'synthetic-only',
};
const data = {
  rooms: { maxOccupancy: 6, bedrooms: 3, bathrooms: 2, doubleBeds: 1, singleBeds: 2, childBeds: 0, sofaBeds: 1 },
  location: { city: 'Winterberg', street: 'PRIVATE', latitude: 'PRIVATE', longitude: 'PRIVATE' },
  amenities: ['Wi-Fi', 'Kitchen'], equipments: ['Internet', 'Heating', 'kitchen', 'Balcony'],
  type: { name: 'Apartment' }, owner: 'PRIVATE', notes: 'PRIVATE', name: 'PRIVATE',
  price: { minimal: '12.00' },
};
const local = { capacity: 4, bedrooms: 1, amenities: ['WLAN', 'Sauna'] };
test('projects only public Smoobu facts, merges labels and supplies the same search filters', () => {
  const facts = combinedFacts(local, propertyFacts(data));
  assert.deepEqual(facts, {
    capacity: 6, bedrooms: 3, bathrooms: 2, city: 'Winterberg', propertyType: 'Ferienwohnung',
    beds: ['1 Doppelbett', '2 Einzelbetten', '1 Schlafsofa'],
    amenities: ['WLAN', 'Sauna', 'Küche', 'Internet', 'Heizung', 'Balkon'],
  });
  assert.equal(JSON.stringify(facts).includes('PRIVATE'), false);
  assert.equal(listingFilters([{ ...facts, capacity: facts.capacity! }]).maxGuests, 6);
});
test('retains existing fields on failure and handles a studio without inventing unknown facts', () => {
  assert.deepEqual(combinedFacts(local, null), { ...local, bathrooms: undefined, beds: [], city: undefined, propertyType: undefined });
  const result = combinedFacts(local, propertyFacts({ rooms: { bedrooms: 0, bathrooms: -2,
    childBeds: null, maxOccupancy: 2.5 }, equipments: [null, 7, '<b>x</b>', 'WLAN', 'Sauna'] }));
  assert.equal(result.capacity, 4);
  assert.equal(result.bedrooms, 0);
  assert.equal(result.bathrooms, undefined);
  assert.deepEqual(result.amenities, local.amenities);
  assert.deepEqual(result.beds, []);
});
test('only signed property reads for the configured unit, never guest or reservation endpoints', async () => {
  const calls: string[] = [];
  const reader = createPropertyReader(config, async (url, init) => {
    calls.push(url);
    assert.equal(init.method, 'GET');
    assert.equal(init.redirect, 'error');
    assert.ok(new Headers(init.headers).get('X-Signature'));
    assert.equal(init.body, undefined);
    if (url.endsWith('apartments')) return Response.json({ apartments: [{ id: 8, name: 'Other' }, { id: 7, name: 'Draft name' }] });
    return Response.json({ ...data, id: 7 });
  });
  const [a,b] = await Promise.all([reader.facts('7'), reader.facts('7')]);
  assert.equal(a?.capacity, 6);
  assert.equal(a,b);
  assert.equal(await reader.facts('8'), null);
  assert.equal(await reader.draftTitle('7'), 'Draft name');
  assert.deepEqual(calls, ['https://login.smoobu.com/api/apartments/7','https://login.smoobu.com/api/apartments/8',
    'https://login.smoobu.com/api/apartments']);
});
test('configuration, wrong identifiers and outages fail closed, cache expires', async () => {
  let calls = 0, clock = 0;
  const read = async () => { calls++; return Response.json(data); };
  for (const key of Object.keys(config)) {
    assert.equal(await createPropertyReader({ ...config, [key]: '' },read).facts('4'), null);
  }
  const reader = createPropertyReader(config,read,()=>clock);
  for (const id of [null,undefined,'','0','-1','1/2','1?x=y','4.5','3587886','3587887']) {
    assert.equal(await reader.facts(id), null);
  }
  assert.equal(calls,0);
  await reader.facts('4'); await reader.facts('4');
  assert.equal(calls,1);
  clock += 180000;
  await reader.facts('4');
  assert.equal(calls,2);
  assert.equal(await createPropertyReader(config,async()=>new Response('error',{status:401})).facts('4'), null);
  assert.equal(await createPropertyReader(config,async()=>{ throw new Error('test outage'); }).facts('4'), null);
});
test('Buchen activation is single-use, bound to the intended apartment and absent on a copied URL', () => {
  assert.equal(bookingDestination(null), '/buchen');
  assert.equal(bookingDestination('haus-1'), '/buchen?unterkunft=haus-1');
  assert.equal(consumeBooking('haus-1'), false);
  beginBooking('haus-1');
  assert.equal(consumeBooking('haus-2'), false);
  assert.equal(consumeBooking('haus-1'), false);
  beginBooking('haus-2');
  assert.equal(consumeBooking('haus-2'), true);
  assert.equal(consumeBooking('haus-2'), false);
  beginBooking(null);
  assert.equal(consumeBooking(null), true);
  assert.equal(consumeBooking(null), false);
});
test('only a valid guest filter survives the website round trip for a chosen listing', () => {
  assert.equal(bookingDestination('haus-1', '2'), '/buchen?unterkunft=haus-1&gaeste=2');
  assert.equal(bookingDestination(null, '2'), '/buchen');
  for (const invalid of ['0', '01', '1', '100', '2&unterkunft=haus-2', '3.2', null, undefined]) {
    assert.equal(bookingDestination('haus-1', invalid), '/buchen?unterkunft=haus-1');
  }
});
test('property-specific embed rejects a different unit, external origin, or unfiltered link', () => {
  const base = configuredBookingEmbed;
  const urls = JSON.stringify({ 7: base + '/7', 8: base + '?apartmentId=8' });
  assert.equal(smoobuApartmentEmbedUrl(base, '7', urls), base + '/7');
  assert.equal(smoobuApartmentEmbedUrl(base, '8', urls), base + '?apartmentId=8');
  assert.equal(smoobuApartmentEmbedUrl(base, '9', urls), null);
  for (const wrong of [base, base + '/8', base + '?apartmentId=8', base + '/7?more=true', 'https://example.org/7']) {
    assert.equal(smoobuApartmentEmbedUrl(base, '7', JSON.stringify({7: wrong})), null);
  }
  assert.equal(smoobuApartmentEmbedUrl(base, '7', '{'), null);
  for (const id of ['7','8']) {
    const url = new URL(smoobuApartmentEmbedUrl(base, id)!);
    assert.deepEqual([...url.searchParams], [['apartmentGroups[]',id]]);
  }
});
