import { test, expect, type Page } from '@playwright/test';

const prefix = process.env.CMS_TEST_SLUG;
const listing = (unit: number) => prefix + '-' + unit;

async function isolateBooking(page: Page) {
  if (!prefix || !/^sample-[a-f0-9]{12}$/.test(prefix)) throw new Error('Use the isolated CMS browser runner.');
  const requests: string[] = [];
  await page.route(/^https?:\/\/([a-z0-9-]+\.)*smoobu\.com\//i, route => {
    const url = route.request().url();
    requests.push(url);
    if (url !== 'https://login.smoobu.com/js/Settings/BookingToolIframe.js') return route.abort();
    return route.fulfill({ contentType: 'application/javascript', body: `
      window.BookingToolIframe = { initialize(options) {
        const frame = document.createElement('iframe');
        frame.dataset.url = options.url;
        frame.srcdoc = '<p>Lokales Testformular</p>';
        document.querySelector(options.target).appendChild(frame);
      } };` });
  });
  return requests;
}

async function expectOnly(page: Page, unit: number, guests = 1) {
  await expect(page).toHaveURL('/buchen?unterkunft=' + listing(unit) + (guests === 1 ? '' : '&gaeste=' + guests));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Testwohnung ' + unit + ' buchen');
  await expect(page.locator('main')).not.toContainText('Testwohnung ' + (3 - unit));
  const frame = page.locator('iframe');
  await expect(frame).toHaveCount(1);
  const target = new URL((await frame.getAttribute('data-url'))!);
  expect([...target.searchParams]).toEqual([['apartmentGroups[]', String(unit)]]);
  await expect(page.getByRole('button', { name: 'Buchen', exact: true })).toHaveCount(0);
}

test('default homepage shows the first public cover and opens its own listing', async ({ page }) => {
  const calls = await isolateBooking(page);
  await page.goto('/');
  const panel = page.locator('.feature-panel');
  await expect(panel.getByRole('heading')).toHaveText('Testwohnung 1');
  const photo = panel.getByRole('img', { name: 'Testfoto 1' });
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(panel.getByRole('link', { name: 'Alle Ferienwohnungen' })).toHaveAttribute('href', '/ferienwohnungen');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await panel.getByRole('link', { name: 'Wohnung ansehen' }).click();
  await expect(page).toHaveURL('/ferienwohnungen/' + listing(1));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Testwohnung 1');
  expect(calls).toHaveLength(0);
});

test('published cards, gallery and detail buttons open only the requested unit', async ({ page }) => {
  const calls = await isolateBooking(page);
  await page.goto('/ferienwohnungen?gaeste=2');
  for (const unit of [1, 2]) {
    const card = page.locator('.rental-card').filter({ hasText: 'Testwohnung ' + unit });
    await expect(card).toContainText(unit === 1 ? '64,5 m²' : '51 m²');
    await card.getByRole('button', { name: 'Nächstes Foto' }).click();
    await expect(card.locator('figcaption')).toHaveText('Testmotiv 2');
    await card.getByRole('link', { name: 'Unterkunft ansehen' }).click();
    await expect(page).toHaveURL('/ferienwohnungen/' + listing(unit) + '?gaeste=2');
    await expect(page.locator('main')).toContainText(unit + ' Schlafzimmer');
    await expect(page.locator('.photo-main')).toHaveAttribute('alt', 'Testfoto 1');
    await page.getByRole('button', { name: 'Vorheriges Foto' }).click();
    await expect(page.locator('figcaption')).toHaveText('Testmotiv 2');
    await page.keyboard.press('Home');
    await expect(page.locator('figcaption')).toHaveText('Testmotiv 1');
    expect(await page.content()).not.toContain('Private fixture ' + prefix);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (unit === 1) expect(calls).toHaveLength(0);
    const buttons = page.locator(unit === 1 ? '.rental-booking-end' : '.rental-booking');
    await buttons.getByRole('link', { name: 'Buchen', exact: true }).click();
    await expectOnly(page, unit, 2);
    await page.getByRole('link', { name: 'Zurück zur Wohnung' }).click();
    await page.locator('main').getByRole('link', { name: 'Alle Ferienwohnungen' }).click();
    await expect(page.getByLabel('Gäste', { exact: true })).toHaveValue('2');
  }
  expect(calls).toEqual(['https://login.smoobu.com/js/Settings/BookingToolIframe.js']);
});

test('navigation retains the selected unit and a copied URL needs its own click', async ({ page }) => {
  const calls = await isolateBooking(page);
  await page.goto('/ferienwohnungen/' + listing(2));
  if (await page.locator('.mobile-nav summary').isVisible()) {
    await page.locator('.mobile-nav summary').click();
    await page.locator('.mobile-nav').getByRole('link', { name: 'Buchen', exact: true }).click();
  } else {
    await page.locator('.header-action').click();
  }
  await expectOnly(page, 2);
  await page.goto('/buchen?unterkunft=' + listing(1));
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(calls).toHaveLength(1);
  await page.getByRole('button', { name: 'Buchen', exact: true }).click();
  await expectOnly(page, 1);
  await page.getByRole('link', { name: 'Zurück zur Wohnung' }).click();
  await page.locator('footer').getByRole('link', { name: 'Buchen', exact: true }).click();
  await expectOnly(page, 1);
});
