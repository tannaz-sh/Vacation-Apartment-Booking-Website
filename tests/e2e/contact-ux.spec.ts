import { test, expect } from '@playwright/test';

test('contact forms block invalid input and missing consent on / and /kontakt', async ({ page }) => {
  for (const routePath of ['/', '/kontakt']) {
    let postCount = 0;
    await page.route('**/api/kontakt', async route => {
      postCount++;
      await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'delivery_unavailable' }) });
    });

    await page.goto(routePath);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    const form = page.locator('form.contact-form');
    const nameInput = form.locator('input[name="name"]');
    const emailInput = form.locator('input[name="email"]');
    const msgInput = form.locator('textarea[name="message"]');
    const privacyBox = form.locator('input[name="privacy"]');
    const submitBtn = form.locator('button');

    await submitBtn.click();
    expect(postCount).toBe(0);

    await nameInput.fill('Synthetischer Gast');
    await emailInput.fill('ungueltig-ohne-at');
    await msgInput.fill('Dies ist eine ausreichend lange synthetische Testnachricht.');
    await privacyBox.check();
    await submitBtn.click();
    expect(postCount).toBe(0);

    await emailInput.fill('guest@example.test');
    await privacyBox.uncheck();
    await submitBtn.click();
    expect(postCount).toBe(0);

    // Whitespace-only name bypasses HTML minLength=2 (3 spaces) and must be caught by client schema validation.
    await nameInput.fill('   ');
    await privacyBox.check();
    await submitBtn.click();
    expect(postCount).toBe(0);
    await expect(form.getByRole('status')).toHaveText('Bitte prüfen Sie Ihre Angaben und den Datenschutzhinweis.');

    await page.unroute('**/api/kontakt');
  }
});

test('pending submission locks controls, sets aria-busy, and prevents duplicate POSTs', async ({ page }) => {
  let postCount = 0;
  let releaseResponse: (() => void) | undefined;

  await page.route('**/api/kontakt', async route => {
    postCount++;
    await new Promise<void>(resolve => {
      releaseResponse = resolve;
    });
    await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'delivery_unavailable' }) });
  });

  await page.goto('/kontakt');
  const form = page.locator('form.contact-form');
  await form.locator('input[name="name"]').fill('Pending Test Gast');
  await form.locator('input[name="email"]').fill('pending@example.test');
  await form.locator('textarea[name="message"]').fill('Nachricht bleibt waehrend der Verzoegerung erhalten.');
  await form.locator('input[name="privacy"]').check();

  await form.evaluate((el: HTMLFormElement) => {
    el.requestSubmit();
    el.requestSubmit();
    el.requestSubmit();
  });

  await expect.poll(() => postCount).toBe(1);
  await expect(form).toHaveAttribute('aria-busy', 'true');
  await expect(form.locator('input[name="name"]')).toBeDisabled();
  await expect(form.locator('input[name="email"]')).toBeDisabled();
  await expect(form.locator('textarea[name="message"]')).toBeDisabled();
  await expect(form.locator('input[name="website"]')).toBeDisabled();
  await expect(form.locator('input[name="privacy"]')).toBeDisabled();
  await expect(form.locator('button')).toBeDisabled();
  await expect(form.locator('button')).toHaveText('Wird gesendet …');

  releaseResponse?.();

  await expect(form).toHaveAttribute('aria-busy', 'false');
  await expect(form.locator('button')).toBeEnabled();
  await expect(form.locator('input[name="name"]')).toHaveValue('Pending Test Gast');
  await expect(form.locator('input[name="email"]')).toHaveValue('pending@example.test');
  await expect(form.locator('textarea[name="message"]')).toHaveValue('Nachricht bleibt waehrend der Verzoegerung erhalten.');
  await expect(form.locator('input[name="privacy"]')).toBeChecked();
  expect(postCount).toBe(1);
});

test('contact result handling preserves inputs on errors and unconfirmed responses, clearing stale status on retry', async ({ page }) => {
  type Scenario = { abort?: boolean; hold?: boolean; status?: number; contentType?: string; body?: string };
  let scenario: Scenario = { status: 200, body: JSON.stringify({ status: 'queued' }) };
  let releaseHeld: (() => void) | undefined;

  await page.route('**/api/kontakt', async route => {
    if (scenario.hold) {
      await new Promise<void>(resolve => {
        releaseHeld = resolve;
      });
    }
    if (scenario.abort) {
      await route.abort('connectionreset');
      return;
    }
    await route.fulfill({
      status: scenario.status ?? 503,
      contentType: scenario.contentType ?? 'application/json',
      body: scenario.body ?? '',
    });
  });

  await page.goto('/kontakt');
  const form = page.locator('form.contact-form');
  const nameVal = 'Ergebnis Test Gast';
  const emailVal = 'ergebnis@example.test';
  const msgVal = 'Synthetische Nachricht fuer alle Fehler- und Erfolgsfaelle.';

  await form.locator('input[name="name"]').fill(nameVal);
  await form.locator('input[name="email"]').fill(emailVal);
  await form.locator('textarea[name="message"]').fill(msgVal);
  await form.locator('input[name="privacy"]').check();

  // 200 without status === 'accepted' must not confirm or reset
  await form.locator('button').click();
  await expect(form.getByRole('status')).toHaveText('Der Nachrichtenversand ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.');
  await expect(form.locator('input[name="name"]')).toHaveValue(nameVal);

  // 400, 429, 503
  scenario = { status: 400, body: JSON.stringify({ error: 'validation' }) };
  await form.locator('button').click();
  await expect(form.getByRole('status')).toHaveText('Bitte prüfen Sie Ihre Angaben.');
  await expect(form.locator('textarea[name="message"]')).toHaveValue(msgVal);

  scenario = { status: 429, body: JSON.stringify({ error: 'rate_limit' }) };
  await form.locator('button').click();
  await expect(form.getByRole('status')).toHaveText('Zu viele Anfragen. Bitte versuchen Sie es später erneut.');
  await expect(form.locator('input[name="email"]')).toHaveValue(emailVal);

  scenario = { status: 503, body: JSON.stringify({ error: 'delivery_unavailable' }) };
  await form.locator('button').click();
  await expect(form.getByRole('status')).toHaveText('Der Nachrichtenversand ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.');

  // Network drop -> unconfirmed delivery (never falsely claiming non-delivery)
  scenario = { abort: true };
  await form.locator('button').click();
  await expect(form.getByRole('status')).toHaveText('Der Versand konnte nicht bestätigt werden. Ihre Eingaben bleiben erhalten. Bitte warten Sie einen Moment, bevor Sie es erneut versuchen.');
  await expect(form.locator('input[name="name"]')).toHaveValue(nameVal);

  // Invalid JSON on HTTP 200
  scenario = { status: 200, contentType: 'application/json', body: '{"status":' };
  await form.locator('button').click();
  await expect(form.getByRole('status')).toHaveText('Der Versand konnte nicht bestätigt werden. Ihre Eingaben bleiben erhalten. Bitte warten Sie einen Moment, bevor Sie es erneut versuchen.');
  await expect(form.locator('textarea[name="message"]')).toHaveValue(msgVal);

  // Retry clears stale status immediately; status=accepted confirms and resets form
  scenario = { hold: true, status: 200, body: JSON.stringify({ status: 'accepted' }) };
  await form.locator('button').click();
  await expect.poll(() => Boolean(releaseHeld)).toBe(true);
  await expect(form).toHaveAttribute('aria-busy', 'true');
  await expect(form.getByRole('status')).toHaveText('');

  releaseHeld?.();
  await expect(form.getByRole('status')).toHaveText('Ihre Nachricht wurde zum Versand angenommen. Vielen Dank!');
  await expect(form.locator('input[name="name"]')).toHaveValue('');
  await expect(form.locator('input[name="email"]')).toHaveValue('');
  await expect(form.locator('textarea[name="message"]')).toHaveValue('');
  await expect(form.locator('input[name="privacy"]')).not.toBeChecked();
});
