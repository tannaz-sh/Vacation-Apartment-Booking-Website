import { test, expect, type Page } from '@playwright/test';

async function saveListing(page: Page, draft: boolean) {
  const response = page.waitForResponse(r => r.url().includes('/api/cms/apartments') &&
    ['POST', 'PATCH'].includes(r.request().method()));
  await page.locator(draft ? '#action-save-draft' : '#action-save').click();
  expect((await response).ok()).toBe(true);
}

test('operator creates a private apartment, publishes changes and withdraws it', async ({ page, browser }, info) => {
  const { CMS_TEST_EMAIL: email, CMS_TEST_PASSWORD: password, CMS_TEST_SLUG: prefix } = process.env;
  if (!email || !password || !prefix || !/^sample-[a-f0-9]{12}$/.test(prefix)) {
    throw new Error('Use the isolated CMS browser runner.');
  }
  const slug = prefix + '-owner-' + info.project.name;
  const title = 'Übungswohnung am Wald ' + info.project.name;
  const guest = await browser.newPage({ baseURL: 'http://127.0.0.1:5144', viewport: info.project.use.viewport });
  await guest.route(/^https?:\/\/([a-z0-9-]+\.)*smoobu\.com\//i, route => route.abort());
  try {
    await page.goto('/admin/login');
    await page.locator('input[name="email"]').fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/?$/);
    await expect(page.locator('#card-apartments')).toBeVisible();
    await page.locator('#card-apartments a[href$="/create"]').click();
    await page.locator('#field-smoobuApartmentId').fill('3');
    await page.locator('#field-slug').fill(slug);
    await saveListing(page, true);
    await expect(page).toHaveURL(/\/admin\/collections\/apartments\/\d+$/);
    await page.reload();
    await expect(page.locator('#field-smoobuApartmentId')).toHaveValue('3');
    await page.locator('#field-title').fill(title);
    await page.locator('#field-description').fill('Übungsbeispiel zur Verwaltung. Keine buchbare Unterkunft.');
    await page.locator('#field-capacity').fill('2');
    await page.locator('#field-bedrooms').fill('0');
    await page.locator('#field-areaSqm').fill('42');
    await saveListing(page, true);
    await guest.goto('/ferienwohnungen');
    await expect(guest.getByText(title, { exact: true })).toHaveCount(0);
    await page.reload();
    await expect(page.locator('#field-title')).toHaveValue(title);
    await saveListing(page, false);
    await guest.goto('/ferienwohnungen/' + slug);
    await expect(guest.locator('h1')).toHaveText(title);
    await expect(guest.locator('main')).toContainText('42 m²');
    await expect(guest.locator('.rental-booking-end a.button')).toHaveAttribute('href', '/buchen?unterkunft=' + slug);
    await page.reload();
    await page.locator('#field-areaSqm').fill('43');
    await saveListing(page, false);
    await guest.reload();
    await expect(guest.locator('main')).toContainText('43 m²');
    await page.locator('.doc-controls__popup button').first().click();
    await page.locator('#action-unpublish').click();
    await page.locator('#confirm-action').click();
    await expect(page.getByText('Erfolgreich unveröffentlicht.', { exact: true })).toBeVisible();
    await guest.goto('/ferienwohnungen');
    await expect(guest.getByText(title, { exact: true })).toHaveCount(0);
    await page.locator('.doc-controls__popup button').first().click();
    await page.locator('#action-delete').click();
    await page.locator('#confirm-action').click();
    await expect(page).toHaveURL(/\/admin\/collections\/apartments(?:\?.*)?$/);
  } finally {
    await guest.close();
  }
});
