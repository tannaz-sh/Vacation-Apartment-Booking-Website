# Test plan and evidence

## Homepage cover and imprint | 24 December 2026

Run the isolated CMS browser suite for the cover, link target, first image load and horizontal overflow in all three browser profiles. The operator tests use mocked responses. Verify that the release check accepts a section-only imprint and stops before writes for a missing or punctuation-only description. Verify real DNS and privacy publication separately.

Run the production build and the CMS integration suite against disposable PostgreSQL. Verify that a draft supplies no cover, an unapproved first photo is skipped, the approved image and link match the same apartment, the preparation message disappears and revocation removes the cover on the next request. Check the protected site at desktop and mobile widths. Follow the footer to the published imprint and compare the rendered lines to the operator's approved copy. Check that the missing privacy statement still prevents publication.

## Large apartment photos | 20 December 2026

Run the production build and `pnpm test:cms` against the disposable local PostgreSQL database. The media HTTP test posts a synthetic PNG padded to exactly 25 MiB through the actual proxy and verifies WebP conversion, resizing, thumbnail generation and gallery assignment. Check that both a file one byte over the limit and a 27 MiB file receive HTTP 413 with a German 25 MB hint. Preserve the existing access, approval and withdrawal checks.

## Latest run | 18 December 2026

The [December review](REVIEW_2026-12-18.md) supersedes earlier partial runs below. Full local checks passed after the two navigation fixes. The workflow below is for a fresh environment. The local run reused installed dependencies and a temporary PostgreSQL launcher as documented in the review.

1. With the pinned Node and pnpm versions run `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build`. Expect 29 unit passes across seven files.
2. Use only a disposable loopback PostgreSQL 17 test database as `TEST_DATABASE_URL`. Run `pnpm test:cms`. Check all five migrations, 16 bootstrap, 47 content/mail, 32 media and 37 CMS checks plus publication and withdrawal. No external email.
3. With Chromium installed run `pnpm test:e2e` then `pnpm test:cms:ui`. Expect 66 and 12 cases respectively. Repeat the operator draft, studio, edit, publish, withdraw and delete flow. The publication integration also checks both legal paths and a conflicting Smoobu number. Use the isolated runner for two generated listings and stubbed booking. Test both actions, photos, party size after return, tablet menu, copied URL, footer and authenticated support changes.
4. Run `pnpm test:recovery` separately. Require all 17 assertions and rejection of the missing-media control. Keep the Render restore rehearsal separate.
5. Link the Quality result for the resulting remote SHA when available. Any real inventory or payment procedure in earlier records is outside developer acceptance.

## Historical evidence

## Developer acceptance scope — 18 December 2026

Use synthetic inventory, generated media and simulated Smoobu responses. Exclude live data checks, test bookings, charges, replies and changes to operator terms. This supersedes any live provider steps below for this development pass.

- **PASS 8/10 locally.** The local harnesses confirmed the terms page guides visitors to the form without a draft warning, preserves approved text and leaves other legal pages unchanged. The private image note remains restricted to administrators. Optional attribution and unapproved images were checked separately. Totals were 15 repository tests plus 17 isolated route, component, data and hook checks. Gallery and booking harnesses also passed at three widths.
- **Pending, unscored.** Run the full Quality workflow and browser suites with installed dependencies. The added Playwright check covers navigation without provider requests. The isolated Payload integration covers the draft and published terms paths and media metadata without public credit.

## Property data and selected booking — 18 December 2026

1. **PASS 8/10 locally.** Run `node --test tests/property-booking.test.ts tests/smoobu-prices.test.ts tests/publication.test.ts` with the project Node version. Six property and booking tests, five price tests and four publication tests passed. Additional local harnesses simulated three server route checks, five component checks, three admin hook checks and two listing projection checks. They covered two unit IDs, invalid/duplicate mappings, drafts, studio bedrooms, saved facts on outage and preservation of approved content.
2. **PASS 8/10 in an isolated browser.** A local Chrome harness with simulated navigation, hooks and provider tested the header and bottom links for both units at 320, 390 and 1280 px. It observed one activation, only the matching ID, no horizontal overflow and no automatic provider load on a copied URL. Historical button labels below refer to earlier deployments.
3. **Pending, unscored.** Run the Quality workflow, browser suites and PostgreSQL migration on an isolated database. Check draft save, publication, version restore, duplicate IDs and a changed assignment. Verify capacity and amenities also update search filters. Check an omitted floor area and an approved decimal value. Ensure no private fields, keys, street or internal names reach the guest.
4. **Pending, unscored.** With approved IDs and server credentials, compare cards, details, galleries and quotes to the corresponding Smoobu entries. Use both detail buttons, header, mobile menu and footer. Require one click to a single matching embedded form. Check Back, switching apartments, copied links, missing IDs, provider outage, changing dates, general search and deliberate reset on desktop and mobile. Stop before submitting. Record any second unit selector as a failure.

## Gallery and price examples — 18 December 2026

1. **PASS 8/10 locally.** Run `node --test tests/smoobu-prices.test.ts`. Five tests passed with synthetic responses including signed request shapes, a daylight-saving transition, differing rates, provider total, unavailable nights, fallback behavior, failed arrivals, isolation and expiry. No provider was contacted.
2. **PASS 8/10 isolated UI.** A local Chrome harness loaded the transpiled gallery and price components with simulated JSX, hooks, images and quotes. At 320, 390 and 1280 CSS pixels it checked zero, one and ten photos, wraparound, keys, swipe events, thumbnails, captions, credits, playback controls, different nightly rates, no-price fallback and horizontal overflow. A timed advance passed at 390 pixels. The harness is separate from the repository. This does not establish React hydration or native phone behavior.
3. **Pending.** Run the full Quality workflow. The CMS integration checks include private image exclusion, single and multi-photo displays, withdrawal, guest count links and a disabled price service. Check the same flows on actual devices with approved photos. Compare both units with the live provider on protected staging as described in [Deployment](DEPLOYMENT.md).

## Release controls, search and booking links — 18 December 2026

| Scope | Result | Evidence |
| --- | --- | --- |
| Local rules | PASS 8/10 | `node --test tests/publication.test.ts` on Node 24.22.3 passed four tests. Invalid or missing settings, private preview, fixtures, draft and duplicate paths, German amenity order and capacity above six were covered. |
| Isolated route logic | PASS 8/10 | Three local harness checks used synthetic CMS data and simulated NextResponse. Verified the preview challenge, stripped authorization, private headers, empty preview sitemap without CMS reads, host and admin exclusions, publish and withdrawal. |
| Isolated component logic | PASS 8/10 | Four local harness checks exercised the TSX functions with a simulated JSX runtime. Verified search with and without a home entry, matching and empty lists, two distinct group URLs, the reset notice, invalid or ambiguous slugs, fixture rejection and ignored extra group parameters. No network calls. |
| Full project | BLOCKED, unscored | Dependency downloads unavailable. Existing configuration and support tests stopped before their assertions because `zod` was missing. Typecheck, lint, complete unit suite, build and new integration coverage require an installed toolchain. The review write failed before CI could run. |

Only the four rules tests and the integration suite are part of the repository. The seven supplementary checks ran in local diagnostic harnesses. The latter do not verify rendering, accessibility, Payload or provider behavior.

1. Run the Quality workflow on the approved review branch. After the build, `pnpm test:cms` calls `tests/publication.integration.ts` against the existing guarded loopback `support_review_test` database. Never point it at Render.
2. The integration suite starts local production-mode servers for private preview and public configuration. It checks access to the page, admin, API and crawler routes, the preview notice, canonical metadata, noindex fallbacks, homepage search, two test apartments and removal from the sitemap. It must leave the synthetic records deleted.
3. After separate deployment approval verify the private environment first. After content approval follow each guest-facing detail link on desktop and phone, confirm the opening unit and reset behavior inside the provider, and stop before guest data unless a live procedure is authorized.

## About page — 18 December 2026 (CET)

**CMS About draft — operator confirmed.** The operator entered the supplied German text under **Seitentexte → Über uns**, reopened the entry and confirmed that the text was saved as **Entwurf**. The project code selects the published page for `/ueber-uns` and displays fallback content when there is no published version.

**Independent staging check — BLOCKED, unscored.** The browser required staging authentication. Render refused the read-only database check because external access is disabled. Neither the stored copy nor the rendered output was independently verified. No access settings, content, publication state or deployment were changed by Codex. After approval and publication, check the heading, introduction, paragraphs and SEO fields against the approved text.

## Guest replies to website confirmations — 17 December 2026 (CET)

**SMOOBU-REPLY — mailbox delivery PASS (9/10), reservation matching FAIL (4/10).** The operator approved one reply to the revised 15 December confirmation. Both test stays were already cancelled. They shared a guest mailbox, Neuastenberg and arrival on 10 February 2027. Booking A ended on 14 February and booking B on 12 February.

1. Before sending, the original message was present in A's Smoobu conversation at 21:43 on 15 December. Neither of the pre-existing Gmail reply drafts was a sent message.
2. At 19:14:32 CET on 17 December, Gmail sent a single reply from the booked address to the current branded reply alias. The thread and In-Reply-To header matched A. Both existing drafts were preserved.
3. After reload, Smoobu showed the reply at 19:14 in B. The quote contained A's booking reference. In the two distinct reservation detail views, A had zero copies of the test reply and B had one. The expected result was one in A and zero in B. Both reservations remained cancelled.
4. The list filter was restored. No new reservation, payment, resend, alias change or automation change. The old alias, unrelated guests and active reservations were outside scope. The cause is unknown. This observation concerns Smoobu's handling of an email reply.

**Out of scope since 18 December.** Keep this observation for history. No investigation, ticket or follow-up email is planned.

## Automatic website confirmation — 17 December 2026 (CET)

**SMOOBU-CONFIRMATION-EMAIL — configuration PASS (9/10).** With explicit approval, changed the existing German guest template from `Nur manuelles Senden` to `Buchung` with zero days. Smoobu showed no upcoming bookings for the template. The company sender, subject, stay details, guest count, total, booking reference and personal guide were unchanged. No additional recipients, attachments or optional conditions were selected.

After reloading Communication, the single entry showed **Buchung → Sofort senden** for **Webseite** only. The expanded row confirmed **Gast**, Neuastenberg and Silbach. Booking.com is excluded. No new reservation, payment or test email was initiated. Inbox delivery for this configuration remains untested. The 15 December evidence covers a previous controlled run on one unit.

**Bank transfer — SKIPPED by operator choice, unscored.** The Silbach test covered booking on invoice only. Neither bank receipt nor reconciliation was tested. The PayPal result does not verify that path. The automatic email confirms the reservation only.

## Approved EUR 2 direct checkouts — 17 December 2026 (CET)

**SMOOBU-LOW-VALUE — voucher and invoice booking PASS (9/10).** After explicit authorization, Codex saved one temporary 99% voucher for the two test units for 10–12 February 2027. On both German Smoobu direct forms, two people, the standard EUR 200.00 less EUR 198.00 yielded EUR 2.00. The selected methods were invoice for Silbach and PayPal for Neuastenberg. No public rate edits or portal changes.

- **Silbach.** Submitted once. The guest confirmation and the host's booked website entry agreed on the unit, dates and EUR 2.00. The host showed invoice (bank transfer), base EUR 200.00 and coupon minus EUR 198.00. No invoice document was generated and no funds were transferred. A fresh search rejected the same dates for Silbach while Neuastenberg remained available. Cancelled only this reservation. A fresh Silbach search returned availability at EUR 200.00 without the code. No matching guest email was found in the initial mailbox check. Messaging automation remained manual.
- **Neuastenberg PayPal — PASS (9/10) for checkout, booking and calendar.** Before payment the dates were still available. The operator confirmed the intended payee and paid once in the existing PayPal checkout. The guest success page and one booked website entry matched Neuastenberg, two people, 10–12 February 2027 and EUR 2.00. The host showed PayPal paid, EUR 2.00 total and EUR 0.00 open. The payer's inbox received the matching PayPal receipt. No separate guest booking email was found in the check. No message was scheduled and no invoice was generated.
- **Isolation and cleanup.** A fresh search showed Neuastenberg unavailable and Silbach bookable at EUR 200.00. Cancelled only the matched Neuastenberg test booking. Smoobu showed Cancelled, retained the paid entry and listed no active test stays for these dates. Removed the test voucher. Both unit settings were clear and fresh direct forms offered the same stay at EUR 200.00 each without the coupon field. No additional reservation or payment was submitted.
- **Limits.** Direct Smoobu forms only. The payee account was not accessed. The recipient reported EUR 1.55 credited against the EUR 2.00 receipt. The EUR 0.45 difference is specific to this transaction. No fee breakdown was verified. Refund and decline handling remain unverified. A Smoobu cancellation does not trigger a [provider refund](https://support.smoobu.com/hc/de/articles/360021211020-Wie-mache-ich-eine-Testbuchung).

## Guest payment messages — 17 December 2026 (CET)

**SMOOBU-TX-CONFIRM — read-only follow-up.** The mailbox check found the EUR 2.00 PayPal receipt on 17 December. The branded booking confirmations found were from the 15 December pay-on-arrival tests. Delivery of a branded payment confirmation after PayPal checkout remains untested. No new booking, charge, refund, message or configuration change.

- Smoobu listed one manual website guest template for both test units. It includes the stay, guest count, total, booking number and guest guide. It makes no payment claim and gives no transfer instructions. Preview was unavailable without an upcoming booking.
- The displayed `[rest]` placeholder subtracts prepayment from price. It cannot establish receipt of funds. The custom success text was empty. The new invoice settings showed no default payment method and empty standard terms. This review does not establish whether bank details exist elsewhere.
- Before launch, check one approved booking confirmation per real unit, including sender, amount and correct guide. Verify that paid guests receive no further payment request. For transfers, agree on instructions and who checks incoming funds. The operator skipped the live transfer test. Pay on arrival must remain distinct. Use previews or approved fixtures first. No additional live payment is required to verify this receipt.

## Low-value direct booking preparation — 17 December 2026 (CET)

**SMOOBU-LOW-VALUE — preflight PASS (9/10), live checkout BLOCKED (unscored).** On each German direct form (Neuastenberg and Silbach, two people), 10–11 February 2027 produced a two-day minimum warning. Changing departure to 12 February made each stay available at EUR 200.00. Selecting PayPal on both forms left the same total. Restored invoice and left consent unchecked. No guest details entered.

A proposed private 99% voucher for both test listings, 10–12 February, would target EUR 2.00 per stay. Approval review stopped the save. No active discount or reduced total verified. No price, calendar, channel or messaging settings changed. Before submitting, verify the approved method, reduced total, scope and conditions. Check each resulting booking, availability and cancellation separately. Remove the test voucher if created. Verify any PayPal refund separately from cancellation.

## Direct payments and Booking.com readiness — 17 December 2026 (CET)

**SMOOBU-PAYMENT-OPTIONS — PASS (9/10), display only.** Check the booking engine settings and the two direct guest forms for 10–14 February 2027, two people. Neuastenberg and Silbach each showed EUR 400.00 and an available booking button. Both enabled selectors offered invoice by bank transfer (selected), PayPal / PayPal Credit Card and pay on arrival. All three methods were checked in Smoobu. Stripe card was disabled. The admin default showed “Bitte auswählen” despite invoice appearing first and selected for guests. This supersedes the earlier two-option result. No guest details entered, terms accepted, order submitted or payment attempted. Provider handoff, collection and refunds remain untested.

**BOOKING-COM-SYNC — BLOCKED (unscored).** The Smoobu portal card offered “Verbinden”. Only the two known test IDs appeared in the unit list. No Extranet verification or sync occurred. For each approved real unit, verify its Booking.com property and room, rate plan, cancellation terms and payment responsibility. Reconcile existing bookings and manual closures before connecting. With the listing closed and the operator's approval, compare rates, fees, stay rules and availability for one open and one blocked date. Verify a reversible block and release on that unit only, check the other unit stayed unchanged and restore the original state. Record evidence before opening sales. A real reservation requires a separately agreed test.

## Unavailable dates and booking recovery — 16 December 2026

**SMOOBU-STALE-TOTAL — direct display PASS (8/10) after the [Smoobu CSS change](ADMIN_GUIDE.md#unavailable-dates-in-the-smoobu-guest-form).** The first run failed (6/10). Reproduce separately on the direct Neuastenberg and Silbach guest forms. Keep two adults and arrival on 10 February 2027. Use Search after each change. Do not enter guest data or submit.

| Departure in February 2027 | Before, both units | After, both units at 1280 × 720 and 390 × 844 |
| --- | --- | --- |
| 14 | EUR 400 | EUR 400, available |
| 15 | Unavailable, previous EUR 400 still visible | Warning, disabled button, no amount |
| 13 | EUR 300 | EUR 300, available |
| 15 | Unavailable, previous EUR 300 still visible | Warning, disabled button, no amount |
| 14 | EUR 400 | EUR 400, available |

**After saving.** Reload the settings and verify the original design plus the single marked rule. Start with a fresh guest page. Check both price locations after each search. All four displayed amounts disappeared on each invalid stay and returned on the next valid stay. No euro amount appeared in the accessibility tree on unavailable dates. The provider still held values in hidden labels. Browser viewport sizes were verified during the test and reset afterwards.

### Live widget on a local host — 16 December 2026

**SMOOBU-EMBED-QUOTE — PASS (9/10).** Use an isolated loopback page with the public booking host configured in `src/lib/booking-embed.ts`. Generate one URL via `smoobuEmbedUrl` and two via `smoobuApartmentEmbedUrl` with the test unit IDs. Use the site page and booking container styles. Only on a load-button click, load the official script and initialize with the URL, base URL and target as in `src/components/booking-embed.tsx`. This checks the real provider widget separately from the Next.js component and the CMS.

1. Run each of the three searches at 1280 × 720 and 390 × 844. Verify zero frames before the click and one afterwards. Choose two adults and apply the date sequence above in the results list. Expect exactly the mapped listing or both for a general search. Check names against the links, including dates, adults and unit ID. The first mobile price wait matched an invisible desktop copy. Target the visible price and verify the actual mobile card.
2. In each scoped run, follow the offer link to the form. Stop before entering guest data or submitting. Verify invoice is initially selected, switch to pay on arrival, then repeat the date sequence in the detail view. Both invalid searches must hide all amounts, show the warning and mark booking disabled. Verify the four visible amounts and the payment selection on recovery. Return to invoice. All four runs passed.
3. Separately use the provider ×, then search again. Dates and guests reset. The search now includes all units. To retain the current unit, use the date fields and Suche. To recover the filter, reload the scoped host and load the form again. Desktop recovery passed on both units. No provider navigation was modified.

**SMOOBU-DATE-BOUNDARY — PASS (9/10), desktop.** The 11th was disabled for a 10 February arrival in both detail calendars and the general search. In the general search verify 10–12 and 12–14 return both at EUR 200 and 9–11, 13–15 and 14–16 return none. For 10–14 change adults from one to two and confirm the links reflect the choice. Both showed EUR 400. Only the current test inventory was covered.

### Hosted general search and German reset notice — 16 December 2026

**SMOOBU-RESET-LABEL and SMOOBU-RENDER-GENERAL — PASS (9/10 each).** The Render booking page opened in the existing browser session. Keep the staging access settings unchanged.

1. Open Render `/buchen` fresh at 1280 × 720, then 390 × 844. Verify no provider script or frame in the page before consent. Click **Buchungsformular laden** and check for one booking iframe. Search 10–14 February 2027 for two adults. Expect both fixtures and no reset label in the result list.
2. Open one offer via its link. Check that the selected name and prices match, and that **Neue Suche für alle Unterkünfte** and **Reisedaten und Gästezahl werden zurückgesetzt.** appear together once above the fields, including in the accessibility tree. Check the link stays clear of the date inputs at each width. Do not submit the form.
3. Change the departure through 15 → 13 → 15 → 14 using **Suche**. Check name, two guests, warning, disabled state, four price positions and recovery as above. Activate the labeled link. Expect the initial dates and one guest. Enter the test dates and two guests again and verify both listings. Repeat for the other unit. Four hosted runs passed.
4. On the local host, also check both scoped entries and general search at both widths. Verify the reset link accepts keyboard focus with a visible outline and Enter returns to the all-unit search. Check a direct standalone offer separately for unintended styling. After saving, confirm the prior price rule and appended [label block](ADMIN_GUIDE.md#german-reset-link-in-embedded-offers) in a fresh settings view. Restore the viewport.

**Hosted apartment detail entry — BLOCKED, unscored.** The apartment list showed no published detail links. Repeat from each approved listing when available, including the surrounding heading after a reset. Use the actual rates and dates for the final units.

**Retest criteria.** On unavailable dates, both the summary and the booking area must clear the old amount or mark it explicitly as inapplicable. Confirm that returning to valid dates restores the current quote. Verify availability messaging separately from stale amounts. Do not submit to test a disabled control.

**Local regression.** Use a clean build and an isolated PostgreSQL 17 database. Run unit, CMS integration, public Playwright and CMS UI suites. For the focused mobile check use two synthetic published units with distinct IDs, an unmapped unit and a draft. Intercept the provider script in the test browser. Verify no pre-consent load, one matching group per detail page and no widget for missing mappings or invalid selections. Abort the script, then separately simulate an initializer that never creates a frame. In each case verify the error message, contact link and retry with the correct unit. See [QA_STATUS.md](QA_STATUS.md) for results.

## Smoobu payment methods — 16 December 2026

**SMOOBU-PAYMENT-OPTIONS — PASS (9/10) for two test listings.** In the English Smoobu guest form, Neuastenberg and Silbach each showed the correct unit, two guests, 10–14 February 2027 and EUR 400.00. Both defaulted to invoice by bank transfer. Switching to pay on arrival and back kept the same total and left consent unchecked. These were the only two payment choices. The operator reported PayPal and Stripe disconnected and disabled. No guest details, submission, new reservation or charge. This check covered Smoobu directly. The hosted Render page could not be opened from the test browser.

1. Open each test listing for the same stay. Record the initial choice, options, guest count and total. Switch payment methods in both directions. Stop before accepting terms or submitting. For real listings first confirm the intended default and prices with the operator.
2. Keep online provider checks **BLOCKED** and unscored while disconnected. Smoobu has no simulated card checkout. Cancellation alone does not refund a charge. If online payments are requested, separately agree on the provider, amount, success and failure cases, refund procedure and cleanup before any live test.
3. Record the observed scope in [QA_STATUS.md](QA_STATUS.md). Earlier offline bookings do not establish online payment success or bank receipt. See Smoobu's [payment options](https://support.smoobu.com/hc/de/articles/360013554600-Welche-Zahlungsmethoden-kann-ich-anbieten) and [test booking guidance](https://support.smoobu.com/hc/de/articles/360021211020-Wie-mache-ich-eine-Testbuchung).

## Smoobu guest confirmation — 15 December 2026

**`SMOOBU-CONFIRMATION-EMAIL` — PASS (9/10) on the revised template.** One additional authorized booking at 21:40 CET generated one Smoobu confirmation and one Gmail Inbox receipt at 21:43:36. The company sender, branded `Reply-To`, booking details and `400,00 €` matched. The personal `[guestAppLink]` in the email showed the active stay and a map. After cancellation the same URL showed no guest data in a new tab or after reload. The dates reopened. Both test listings are back on manual sending. No QR image or online charge. See [QA_STATUS.md](QA_STATUS.md).

**Earlier retest at 21:23 CET — delivery passed (9/10).** The 21:23 CET booking with payment on arrival generated one message in Smoobu at 21:26 and one matching Gmail Inbox receipt at 21:26:07. The approved STRATO sender and all seven booking fields matched. At that time the reply alias retained the previous username. Currency was missing from the displayed amount and no QR code was present. The template is manual again, the test reservation was cancelled and the dates reopened.

**Original attempt — FAIL (4/10), superseded for the test unit.** The guest address matched the checked mailbox. No confirmation was found. At diagnosis the cancelled booking had no messages and Smoobu listed no templates. One guest confirmation has since been saved with `Nur manuelles Senden` for the two test listings, Neuastenberg and Silbach, limited to `Webseite`. This does not trigger a message on booking. See [QA_STATUS.md](QA_STATUS.md) for the evidence.

**Repeat only for an approved configuration change or the real listings.** Coverage is limited to Neuastenberg. Obtain separate approval for any reply test. Distinguish replies to new mail from replies addressed to the previous alias.

1. Connect the approved STRATO mailbox in Smoobu. Verify the configured domain sender before any test. Limit the template to one selected test unit, channel `Webseite`, recipient `Gast`, with no invoice prerequisite. Use an isolated test window and the designated test mailbox. Record the approved trigger and scope before any temporary change.
2. For the controlled run only, set the trigger to `Buchung` immediately before placing one website booking with `Zahlung bei Ankunft`. Do not charge a payment method. Record the time, unit, dates, party size and total.
3. Before cancellation, allow time for delivery and refresh the booking conversation and scheduled messages. The successful test took about three minutes. An initially empty conversation alone does not establish a failure. Independently check the mailbox including spam. Confirm exactly one automatic message, the full approved company address in `From`, no private address in guest-facing fields, correct booking details and resolved placeholders. Record timing, verify the branded `Reply-To` and check the total with its currency. Open the personal guide from the actual message. Check the unit, guest, dates, street address and map pin. Keep the URL private. Record separately if a QR image is supplied. A success page or manual resend alone cannot pass automatic delivery.
4. Restore the previously approved trigger and scope after any temporary change. Cancel the test reservation even on failure, verify that dates reopen, then check the original email URL in a fresh tab and reload the existing tab. Confirm the guide is unavailable and no guest or stay data is shown. Record results without personal data, tokens or message bodies.
5. Before launch, follow [ADMIN_GUIDE.md](ADMIN_GUIDE.md) to replace both test listings, verify each actual unit ID and repeat the check on the real configuration with operator approval. Permanent activation requires a separate release decision.

## Staging booking submission & cancellation — 15 December 2026

- **SMOOBU-CHECKOUT-SUBMISSION: PASS, 9/10** for the tested flow. On Render staging `/buchen`, Smoobu search for 10–14.02.2027 / 2 guests showed both apartments at 400.00 EUR for four nights. The operator completed a real Neuastenberg (3587886) booking using the available Rechnung method; Smoobu confirmed 400.00 EUR. The operator cancelled it in Smoobu, and a fresh search showed the apartment available again for the same dates.
- No card/PayPal transaction was attempted. The guest reported no confirmation email on this initial attempt. See the later delivery and personal link tests above. Final production Smoobu settings remain pending operator approval. See [QA_STATUS.md](QA_STATUS.md) for evidence and scope limits.
- The parent `SMOOBU-TX-CONFIRM` release check remains open; this pass does not establish payment-provider success/failure behavior or production readiness.

## Current QA ownership & Render staging baseline (`dep-dcg9epmc6qcc73e57p4g` / `505e10b`) — 15 December 2026

**QA ownership:** **Antigravity** resumed regular frontend, backend, integration, and acceptance testing plus English GitHub QA documentation on `review/quality-gate` on 15 December 2026 (`01:52 CET`); **Codex** owns application development, fixes, restarts, and deployments. *(The temporary 5 December and 14 December evening quota-coverage windows are historical; see [QA_STATUS.md](QA_STATUS.md)).*

**Latest verified application commit on `review/quality-gate` (deployed on Render staging):** **`505e10b4a9b433e9429bdb7bd1cec356c1eac7f3`** (`feat: apply Design Apartments Winterberg branding and generate Payload admin titles`, verified Git tree `4192342b97dcb6225304fb184f89fa7f3f147808`, GitHub Actions `Quality` run `49186783738` `SUCCESS`).

**Current verified Render staging deployment:** `https://rf-sauerland-form-test-cjwe.onrender.com`, paid web service (`1c-2g`, `1 GB` Persistent Disk at `/var/data/media`, `MEDIA_DIR=/var/data/media`), deployment **`dep-dcg9epmc6qcc73e57p4g`** (instance `2kqq9`), deployed commit **`866b0141bc274fe02637bbbcec134769395e3bc3`**, application basis **`505e10b4a9b433e9429bdb7bd1cec356c1eac7f3`**. Earlier deployment references in historical sections below are preserved for audit traceability.

### Disk rollout, persistence & backup readiness — 14–15 December 2026

`RENDER-DISK-ATTACH` (`9/10`), `DISK-DEPLOY-HEALTH` (`9/10`), `DISK-BASELINE` (`9/10`), `DISK-RESTART` (`9/10`), `DISK-REDEPLOY` (`9/10`), **`RENDER-DISK-PERSISTENCE` (`PASS`, `9/10`)**, read-only **`RENDER-BACKUP-READINESS` (`BACKUP-DATABASE` `9/10`, `BACKUP-MEDIA` `9/10`, `BACKUP-RESTORE-PLAN` `9/10`)**, and isolated synthetic **`BACKUP-RESTORE-SYNTHETIC` (`PASS`, `9/10`, `1,270 ms` end-to-end `pg_restore -Fd` + media + app readiness across two separate disposable `PostgreSQL 17.4` clusters on `505e10b`)** are complete (see [QA_STATUS.md](QA_STATUS.md)):
- **Disk persistence (`02:04–02:32 CET`):** With `MEDIA_DIR=/var/data/media` confirmed, read-only cache-free checks on operator-uploaded unapproved **Media ID `17`** verified byte-for-byte identical SHA-256 digests, formats, dimensions, and byte counts for both the stored WebP main variant (`127,270` B, `720×900`, `764b7e37...bb8f`) and the `800×600` JPEG `card` preview (`97,444` B, `f3909b4e...60fb`), intact admin previews, `approved=false`, and `HTTP 403` (`0` image bytes) guest denial across `p4ncc` (`dep-dcg5a2g473hc73dsep20`) → controlled restart `drcgd` → controlled redeploy `2kqq9` (`dep-dcg9epmc6qcc73e57p4g`). Media ID `17` remains untouched.
- **Backup readiness, local encrypted-storage gate & restore isolation plan (`02:38–02:55 CET`):** PostgreSQL `dpg-dc7k1np7lnhs73c0m46g-a` is on paid tier `0.1c-256mb` with active **3-day PITR** (`Hobby` `$0/month` workspace; `Pro` `$25/month` gives 7 days; latest restore point observed `2026-12-15 02:34:08 UTC+01:00`, effective earliest point starting at the 14 Dec evening paid-tier upgrade and covering Media ID `17`) plus **manual logical exports** (`+ Create export`, retained `>= 7 days`). Persistent Disk `/var/data/media` (`1 GB`) runs automatic encrypted daily (`24h`) snapshots retained **7 days** (included in `$0.25/GB/month`) and already holds a post-Media-ID-`17` snapshot dated **`December 15, 2026 at 1:18 AM`**. Two separate recovery verification tracks remain **`BLOCKED` (unscored)**:
  1. **`RENDER-BACKUP-RESTORE-LOCAL` (`BACKUP-EXPORT`, `RESTORE-DATABASE`, `RESTORE-MEDIA`, `RESTORE-APPLICATION`, `RESTORE-CLEANUP` — `BLOCKED`):** Stopped **prior to export** on `15 December 2026` (`02:50–02:52 CET`, and re-verified read-only at `15:59–16:01 CET` with `0` exports created or downloaded): while `562.24 GB` free disk space, offline `PostgreSQL 17.4` (`pg_restore`/`initdb`), and non-cloud-synced paths (outside both `OneDrive` and `iCloudDrive`) are ready, the `Windows 11 Home` workstation still has `0` encrypted volumes (`BootStatus = 0`, `BitLockerProtection = 0`, no NTFS EFS or mounted encrypted container). Safe options are: (A) mount a temporary `AES-256` `VeraCrypt` container outside cloud sync hosting exports, redirected `TEMP`/`TMP`, `PGDATA`, and `MEDIA_DIR` (`$0.00` Render cost), (B) operator-enabled Windows 11 Device Encryption (`$0.00`), (C) encrypted Render-hosted PITR/snapshot rehearsal below (`~$0.01–$0.30` USD prorated), or (D) a secondary `FileVault`/`LUKS`/`BitLocker` machine (`$0.00`). Even when passed, local logical restoration does **not** verify native Render Disk Snapshot restoration.
  2. **Native `RENDER-BACKUP-RESTORE` (`BLOCKED`):** Because Render DB PITR creates an isolated encrypted `-copy` instance (`~$0.01–$0.03` USD prorated for 1–2h at `$6.30/month`) whereas Render Persistent Disk snapshot restore **destructively overwrites `/var/data/media` in place**, native platform recovery can be rehearsed inside Render's encrypted Frankfurt infrastructure without downloading unencrypted local dumps if the operator/Codex approves the `~$0.01–$0.03` USD (DB PITR) and/or `~$0.24–$0.27` USD (~25h disposable `Starter` service + `1 GB` disk snapshot restore) prorated cost (never restore over active staging).

### Mail verification status & hosted `MAIL-LIVE` handoff — 14–15 December 2026

1. Local `MAIL-CONFIG-GATES`, `MAIL-FAILURE-MAPPING`, and `MAIL-ALIAS-ROUTING` passed (`9/10` each on 14 December 2026; see [QA_STATUS.md](QA_STATUS.md)).
2. Isolated local live STRATO delivery on `505e10b` (`http://127.0.0.1:3260` → `smtp.strato.de:465`, TLS `1.3` with certificate verification) **passed on 15 December 2026 (`02:09–02:14 CET`)**: **`LOCAL-LIVE-CONTACT` (`PASS`, `9/10`)** returned `HTTP 200 {"status":"accepted"}` (`QA-STRATO-20261215-0209`, `postCount: 1`) and arrived directly in the authorized operator STRATO **Inbox** (not Spam) with intact subject, sender/recipient, `Reply-To: qa@example.test`, and German umlauts (`ä ö ü Ä Ö Ü ß`; noting that internal same-domain receipt does not prove external cross-provider spam placement); **`LOCAL-LIVE-RECOVERY` (`PASS`, `9/10`)** returned `HTTP 200` (`postCount: 1`) for a disposable local test administrator and arrived in the same authorized STRATO mailbox with a local `http://127.0.0.1:3260/...` reset target (neither opened nor recorded). All local test databases, processes, and worktrees were removed.
3. Hosted `MAIL-CONFIG-KEYS` passed (`9/10`). **`MAIL-LIVE` remains `BLOCKED` (unscored)**: do not publish a synthetic privacy policy on Render staging; once the operator's final approved `datenschutz` page is published, `CONTACT_ENABLED=true` and sender/recipient settings are confirmed, and Codex authorizes the hosted check, submit exactly one marked synthetic inquiry and verify HTTP acceptance and inbox receipt separately without logging secrets, addresses, tokens, or message bodies.

Summary of verified milestones and current open checks (full evidence tables in [QA_STATUS.md](QA_STATUS.md)):

1. **DEPLOY-HEALTH-AUTH (`PASS`, `9/10`):** `/api/health` returned `HTTP 200 {"status":"ok"}` before (`HEALTH-PRE`) and after (`HEALTH-POST`) browser smoke testing; unauthenticated `/admin` and `/kontakt` returned `HTTP 401` Basic Auth challenges.
2. **ADMIN-SMOKE (`PASS`, `9/10`):** Existing administrator signed into `/admin` in Mozilla Firefox without secrets recorded or accounts reset; dashboard, `Ferienwohnungen`, and `Bilder` loaded cleanly without a first-account screen or failed fetches.
3. **CONTACT-STAGING (`PASS`, `9/10`):** On `/` and `/kontakt` (Desktop and `375px` mobile), required-field/consent validation blocked invalid submits, and synthetic submits with `CONTACT_ENABLED=false` returned the honest unavailable notice while preserving all inputs (`0` external emails sent).
4. **MEDIA-LOCAL-SMOKE (`PASS`, `9/10`):** Uploaded one synthetic `1600x1200` PNG, verified preview, draft apartment association/reopen, draft isolation, guest `403` denial before approval, public visibility upon approval, immediate `403` denial upon revocation, and full test-record cleanup (ephemeral `/tmp` scope only, not restart persistence).
5. **CONTACT-LOCAL-SMTP-TLS (`PASS`, `9/10`):** Verified locally on `fe40e84` over a real Implicit-TLS `1.3` (`TLS_AES_256_GCM_SHA384` + `SMTP AUTH PLAIN`) loopback socket on `127.0.0.1:465` via `NODE_EXTRA_CA_CERTS` (`31/31` contact checks + `21/21` recovery checks including `HTTP 400` rejection of `< 14`-character reset passwords).
6. **MULTI-IMG (`PASS`, `9/10` across `MULTI-IMG-UPLOAD`, `MULTI-IMG-GALLERY`, `MULTI-IMG-ORDER`, `MULTI-IMG-APPROVAL`, `MULTI-IMG-CLEANUP`):** Verified on Render staging (`dep-dc9n4huk1f9s73ff39b0` / `589c5fa` / `fe40e84`, `6 December 2026, 12:03–12:35 CET`): single-picker 3-file upload (`A`, `B`, `C`) via `Mehrere Dateien hochladen` on `/admin/collections/media` with per-file `alt` and `rightsNote`, draft gallery persistence & guest isolation, published `C–A–B` and `B–C–A` gallery ordering & cover-image updates with bound captions/`alt` texts, immediate fallback to `C–A` (cover `C`) and `403` denial on `B`'s file URL upon revoking `B`'s approval, clean synthetic deletion, and `HEALTH-PRE`/`HEALTH-POST` `200` with `0` OOM/crash/error events (ephemeral `/tmp` scope only; does not establish restart persistence).
7. **Smoobu per-apartment booking mapping — local QA (`MAP-BASELINE`, `MAP-ALL`, `MAP-NEU`, `MAP-SIL`, `MAP-NEGATIVE`, `MAP-NAVIGATION`, `MAP-FAILURE`, `MAP-RESPONSIVE`, `MAP-CLEANUP`, all `PASS` `9/10` on `95840c04d50a383bf7335c819c7fd6cf7476c963`, `10 December 2026`):** Verified locally at `http://127.0.0.1:3260` against isolated `PostgreSQL 17.4` and the real Smoobu `1947006` widget (`3587886` → only `Neuastenberg`; `3587887` → only `Silbach`; general `/buchen` → both units; `404` for unknown/draft/empty/duplicate/fixture slugs; explicit unavailable notice + `/kontakt` & `/buchen` links when `smoobuApartmentId` is unset; ignored visitor query injection; clean SPA/history remounting; Desktop `1280px` & Mobile `375px` layout + help panel).
8. **Physical iOS Safari & Touch staging acceptance (`10 & 13 December 2026`, Apple iPhone 17 Pro, `iOS 27.2.1`, native Apple Safari):**
   - `10 December 2026` (`dep-dc9n4huk1f9s73ff39b0` / `589c5fa`): `DEVICE-SAFARI` (`PASS`, `8/10`), `DEVICE-TOUCH` (`PASS`, `9/10`), and `DEVICE-HEALTH` (`PASS`, `9/10`).
   - `13 December 2026` (`dep-dcdgive1egvs73adaqtg` / `41373bc` / app basis `95840c04`, `19:20–21:03 CET`): `HEALTH-PRE` (`PASS`, `9/10`), **`DEVICE-SAFARI-LISTINGS` (`PASS`, `9/10` — superseding the 10 December `BLOCKED` gate in portrait & landscape with 4 synthetic images IDs `13–16` and 2 published synthetic apartments IDs `9–10`)**, **`SAFARI-MAP` (`PASS`, `9/10` — per-unit Smoobu `3587886` / `3587887` scoping and `Alle Unterkünfte durchsuchen` verified at `400.00 €` for `10.–14.02.2027`, `2` guests, stopped before guest details)**, **`SAFARI-NAV` (`PASS`, `9/10` — Back/Forward, unit switching, single widget instance, touch calendar, and `Hilfe` open/`×` close)**, and **`CLEANUP / HEALTH-POST` (`PASS`, `9/10` — all synthetic apartments & images removed, empty `/ferienwohnungen` restored, `/api/health` `200`, `0` Render `500`/OOM/crash logs)**.
9. **Isolated local STRATO live SMTP checks (`13–15 December 2026`, `http://127.0.0.1:3260` → `smtp.strato.de:465`):** Following the initial `13 December 2026` `BLOCKED` run (`HTTP 503 {"error":"delivery_failed"}` / Webmail `LGI-0006` prior to verified mailbox/alias credentials and STRATO SPF activation), retesting on `15 December 2026` (`02:09–02:14 CET`) in a clean isolated `505e10b` worktree with verified operator mailbox credentials passed both **`LOCAL-LIVE-CONTACT` (`PASS`, `9/10` — `HTTP 200 {"status":"accepted"}`, confirmed arrival directly in the authorized STRATO Inbox with intact subject, sender/recipient, `Reply-To: qa@example.test`, `QA-STRATO-20261215-0209`, and umlauts `ä ö ü Ä Ö Ü ß`)** and **`LOCAL-LIVE-RECOVERY` (`PASS`, `9/10` — `HTTP 200` for a disposable local test administrator, confirmed arrival with local `http://127.0.0.1:3260/...` reset link neither opened nor recorded, followed by full local DB/worktree cleanup)**. Hosted Render delivery (`MAIL-LIVE`) remains separately `BLOCKED` pending final `datenschutz` publication on staging and separate Codex authorization.
10. **`Design Apartments Winterberg` branding & Payload Admin title generation — local QA & Render staging rollout (`14 December 2026`, `505e10b4a9b433e9429bdb7bd1cec356c1eac7f3` / Render `dep-dcfjqejl550s739cctv0`):**
    - **Local QA (`00:59–01:37 CET`):** `BRAND-BUILD` (`PASS`, `9/10`), `BRAND-NAME` (`PASS`, `9/10`, resolving the v1 `7/10` Payload `<title>` defect across all 4 admin cases in Chromium & WebKit), `BRAND-HERO` (`PASS`, `9/10`), and `BRAND-NAV` (`PASS`, `9/10`).
    - **Render staging post-rollout smoke test (`19:02–19:18 CET` on `dep-dcfjqejl550s739cctv0` / `c55eddb`, app basis `505e10b`):** `BRAND-STAGING-DESKTOP` (`PASS`, `9/10` — `/design-apartments-winterberg.jpg` HTTPS `200` + SHA-256 `beec2bf8...b4005b`, `2:1` hero artwork/lettering, header/footer/nav/titles across all public routes & `404` with `0` `RF Sauerland` strings), `BRAND-STAGING-MOBILE` (`PASS`, `9/10` — physical **Apple iPhone 17 Pro, `iOS 27.2.1`, native Apple Safari** in portrait & landscape: complete artwork, readable spacing, compact Help button clear of search selects, `0` horizontal overflow), `BRAND-STAGING-ADMIN` (`PASS`, `9/10` — read-only `/admin/login` `"Anmelden | Design Apartments Winterberg – Verwaltung"`, `/admin` `"Übersicht | Design Apartments Winterberg – Verwaltung"`, `/admin/collections/apartments` `"Ferienwohnungen | Design Apartments Winterberg – Verwaltung"`, all with `noindex, nofollow` and `0` conflicts), and `BRAND-STAGING-HEALTH` (`PASS`, `9/10` — pre/post `/api/health` `200 {"status":"ok"}`, anonymous `401` Basic Auth enforced, `0` crashes/`500`/OOM in Render Events & Logs).
11. **Paid Render Persistent Disk durability, read-only backup readiness, synthetic `pg_dump -Fd`/`pg_restore -Fd` rehearsal & pre-export encrypted-storage gate (`14–15 December 2026`):** `RENDER-DISK-ATTACH` (`PASS`, `9/10`), `DISK-DEPLOY-HEALTH` (`PASS`, `9/10`), `MAIL-CONFIG-KEYS` (`PASS`, `9/10`), `DISK-BASELINE` (`PASS`, `9/10`), `DISK-RESTART` (`PASS`, `9/10`), `DISK-REDEPLOY` (`PASS`, `9/10`), **`RENDER-DISK-PERSISTENCE` (`PASS`, `9/10`)**, and read-only **`BACKUP-DATABASE` (`PASS`, `9/10`)**, **`BACKUP-MEDIA` (`PASS`, `9/10`)**, and **`BACKUP-RESTORE-PLAN` (`PASS`, `9/10`)** verified on `dep-dcg9epmc6qcc73e57p4g` (`2kqq9`, Media ID `17` untouched). Isolated **`BACKUP-RESTORE-SYNTHETIC` (`PASS`, `9/10`)** verified end-to-end `PostgreSQL 17.4` directory-format `pg_dump -Fd` / `pg_restore -Fd` (`238 ms`) + complete `MEDIA_DIR` restoration (`20 ms`) + app readiness (`1,012 ms`, **`1,270 ms` total**) across two physically separate disposable clusters (`24/24` table counts & `8/8` HTTP/disk SHA-256 hashes identical, rotated `PAYLOAD_SECRET` admin sign-in, filters, galleries, support Q&As, draft isolation, `403` permissions, offline Smoobu mappings, and full cleanup). **`RENDER-BACKUP-RESTORE-LOCAL` (`BLOCKED`, unscored)** and native **`RENDER-BACKUP-RESTORE` (`BLOCKED`, unscored)** remain separately open and are not replaced by the synthetic rehearsal.

Do not repeat already passing suites without a relevant code or configuration change. Hosted live external mail (`MAIL-LIVE`), local encrypted-volume backup restore (`RENDER-BACKUP-RESTORE-LOCAL`), native Render backup/snapshot restore (`RENDER-BACKUP-RESTORE`), real Smoobu production pricing/transactions/confirmations/QR (`SMOOBU-TX-CONFIRM`), customer content/legal copy (including final `datenschutz`), and final client acceptance remain open release prerequisites (see [DEPLOYMENT.md](DEPLOYMENT.md) and [TASKS.md](TASKS.md)); `R2-LIVE` remains **superseded / not selected**.

---

## Historical remote CI baseline (29 November 2026)

Review date: 2026-11-29. See QUALITY_REVIEW.md for historical foundation/support-CMS scores.

## Verified remote execution

[CI run 46306534838](https://github.com/tannaz-sh/Vacation-Apartment-Booking-Website/actions/runs/46306534838),
commit `568ef11b2abb2249729f20b399790ee9018efc29`:

| Check | Actual result |
| --- | --- |
| Frozen install, typecheck, lint, production build | Passed |
| Domain tests | 8 passed |
| Real PostgreSQL/Payload/HTTP checks | 37 assertions passed |
| Public Playwright suite | 51 passed: 30 browser + 21 HTTP executions |
| Deliberate CMS child-failure probe | Passed: actual failing child yields nonzero runner exit after cleanup |
| Authenticated admin lifecycle | 3 passed: desktop, tablet and mobile Chromium configurations |

Dashboard entry via the support card passes in all three admin cases.
The missing-component warning is absent from the final logs. Local typecheck,
lint and production build also passed after generating the import map.

Each admin workflow logs in, creates a private draft, publishes, verifies guest
visibility by page and section label, expands a long answer, checks panel bounds
and keyboard focus, edits a draft without changing the public version, republishes,
adds/removes individual questions, checks FAQ reuse and contact navigation,
unpublishes, then deletes through the real admin controls. Every workflow starts through the actual dashboard card and its create link.

## Reproduce

Use the locked Node/pnpm versions from package.json. Run frozen install,
`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:cms`,
`pnpm exec playwright install --with-deps chromium`, `pnpm test:e2e` and
`pnpm test:cms:ui`. CMS commands require TEST_DATABASE_URL pointing at a local,
isolated database named exactly `support_review_test`; never use customer data.
The workflow provisions disposable PostgreSQL and supplies this setting.

The CMS UI runner creates unique synthetic credentials and records, passes the
credentials only in the child environment and cleans up its data in finally.
Auth traces, video and persisted session files are disabled. Failure screenshots
are CI artifacts with seven-day retention. The failure probe runs the real runner
with a deliberately nonexistent Playwright project and asserts its diagnostic.

## Why earlier runs do not establish success

- 45354144651: three of 51 public executions failed on unknown routes. Resolved
  with global German fallback and explicit legal routes.
- 46293255326: UI logs failed despite a green outer job. The prior Payload CLI
  wrapper discarded process.exitCode. Its result is explicitly not accepted.
- 46293768116: failure propagation worked, but its log assertion required an
  unavailable ripgrep executable. Replaced with grep; subsequent probe passed.
- 46294003803: all assertions passed; server logs identified missing dashboard
  component registration, subsequently repaired and covered by the follow-up.
- 46306534838: complete suite passes with actual dashboard entry and no missing
  import-map component warning. This is the accepted current result.

## Historical provider note (29 November 2026) & current release boundaries

*Historical 29 November observation (superseded on 3–4 December 2026 below):* Cloud Browser initially loaded the Smoobu form and searched 23–24 November 2026 for one guest inside `/buchen` in English with no available units. On 3–4 December 2026, following activation of Smoobu `Professional Pre-paid` on account `1947006`, German widget rendering, 1–2 guest selection, temporary test-rate searches (`400.00 EUR` for `10.–14.02.2027`), inline unit selection, and `375px` mobile calendar geometry passed (`9/10` / `8/10`).

**Current unverified release boundaries (remain open):**
- Temporary Smoobu test values (`100 EUR`/night, max `2` guests, `0 EUR` fees, no connected external portals) do **not** verify final production rates, seasonal rules, cleaning/mandatory fees, or OTA synchronization.
- Widget search/selection checks do **not** establish real booking submission, payment-provider handoff/failure recovery, booking confirmation emails, or guest confirmation/QR behavior (`SMOOBU-TX-CONFIRM`).
- Customer-approved licensed photography (7–10 landscape images per unit) and copy/legal notices, live external mail (`LOCAL-LIVE-CONTACT`, `LOCAL-LIVE-RECOVERY`, `MAIL-LIVE`), paid Render Persistent Disk durability across restarts (`RENDER-DISK-PERSISTENCE`), Render backup/restore (`RENDER-BACKUP-RESTORE`), and final client acceptance remain open. No production-readiness claim follows from passing staging/local tests.

## Local S3 media & Smoobu QA procedure (3 December 2026)

See [QA_STATUS.md](QA_STATUS.md) for current scores and open items across the two
separate baselines (`4bd93b4ba76b180dcdbb03066326b80aead6d06f` on Render staging
and `03452125e19488fc39bf8647b668faa77bd0efb5` locally).

### 1. Local baseline (`MEDIA_STORAGE=local`)

With Node `>=24.22.3 <25`, `pnpm@11.25.0`, and an isolated local PostgreSQL 17
instance hosting `support_review_test` (with all `S3_*` variables unset):

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test
MEDIA_STORAGE=local corepack pnpm build
MEDIA_STORAGE=local TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:5433/support_review_test corepack pnpm test:cms
```

Verified on `03452125e19488fc39bf8647b668faa77bd0efb5`: `11` unit tests and `115`
backend assertions (`16` bootstrap, `37` content/mail, `25` multipart media HTTP,
`37` CMS/auth) passed without S3 credentials.

### 2. Local private S3 verification (`MEDIA_STORAGE=s3`)

Run S3 tests strictly against an isolated local PostgreSQL database and a local
loopback HTTP S3-compatible server (`http://127.0.0.1:<port>`, SigV4-authenticated,
path-style bucket):

- **Configuration (`S3-CONFIG`):** Verify unset `MEDIA_STORAGE` defaults to `local`,
  invalid modes/missing S3 settings fail closed (`HTTP 503` on `/api/health`,
  non-zero CLI exit) without exposing secret values, `http://` endpoints are
  permitted only for loopback (`127.0.0.1`, `localhost`, `[::1]`), and S3 errors
  never fall back to `MEDIA_DIR`.
- **Schema migration (`S3-MIGRATION`):** Verify `20261203_170057_private_media_storage`
  on both an empty database and a pre-S3 database seeded with published apartments,
  gallery captions, pages, and local media. Note: existing local files in
  `MEDIA_DIR` are **not** automatically copied to S3 when switching `MEDIA_STORAGE=s3`.
- **Single-image lifecycle (`S3-UPLOAD`, `S3-ACCESS`, `S3-RESTART`, `S3-CLEANUP`):**
  Upload one owned test image (`>= 1200x900`), verify private S3 object creation
  (main + `card` derivative) with `0` files in `MEDIA_DIR`, guest `403` before
  approval and immediately after revocation on known `/api/cms/media/file/...`
  URLs, `200` direct Payload response (`Cache-Control: private, no-store`, no
  public bucket URL or `302` presigned redirect) when approved, matching SHA-256
  checksums of downloaded files across an application restart with an empty
  `MEDIA_DIR`, `400` block while referenced, and S3 object deletion after
  detaching references.
- **Fault injection (`S3-FAILURE`):** Verify unreachable loopback S3 ports and
  invalid synthetic S3 credentials fail (`HTTP 500`) with `0` persisted DB rows,
  `0` local fallback files, and `0` leaked secret values in responses or logs.
- **External R2 gate (`R2-LIVE` — superseded / not selected on 4 December 2026):**
  Local loopback S3 verification does **not** verify real Cloudflare R2 credentials,
  bucket policies, backups, or Render durability. Per the 4 December 2026 hosting
  decision (`DECISIONS.md`), external R2/S3 is **not selected** (`R2-LIVE` marked
  `superseded / not selected`, never `PASS`); the optional S3 code remains unchanged
  in the repository while Render Persistent Disk is selected instead.

### 3. Smoobu embedded booking & mobile calendar verification (4 December 2026)

Verified against Render deployment `dep-dc899859fdbs73b24log` (commit
`4bd93b4ba76b180dcdbb03066326b80aead6d06f`):

- **Temporary QA test parameters (must be replaced before go-live):** No external
  booking portals are connected; `Neuastenberg` (`3587886`) and `Silbach`
  (`3587887`) carry temporary test rates of `100 €` per night for `10.–13.02.2027`
  inclusive (`400.00 €` for `10.–14.02.2027`), minimum stay `2` nights, maximum
  `2` guests, and `0 €` fees. Replace all temporary Smoobu values with approved
  production rates, capacities, fees, and payment settings prior to launch.
- **Responsive testing note:** Reload `/buchen` after switching browser DevTools
  to `375px` mobile emulation so the embedded Smoobu Bootstrap Datepicker
  computes mobile stacked field widths (`232px` inside the `335px` padded iframe)
  and mobile popover coordinates (`left: 38.4px`, `right: 319.0px`) rather than
  retaining cached desktop resize offsets. Verify both arrival-triggered auto-open
  and direct clicks on `Abreise`, full date readability (`10.02.27` / `14.02.27`),
  result cards, and inline guest-form expansion without submitting a reservation.

### 4. Selected Render Persistent Disk topology & Contact/Recovery QA plan (4 December 2026)

- **Hosting & durable storage topology (`DECISIONS.md`):** Website runtime,
  managed PostgreSQL, and durable image storage remain on **Render** using a
  **Render Persistent Disk** (`MEDIA_STORAGE=local`, `MEDIA_DIR` mounted outside
  `public/`). Planned production target budget: ~50–60 EUR/month on Render. Stay on
  free staging now; any paid provisioning requires an itemized quote and explicit
  operator approval first.
- **Render durability gates (replacing `R2-LIVE`):**
  - `RENDER-DISK-PERSISTENCE`: Verify uploads in `MEDIA_DIR` on the Render Persistent
    Disk survive service restarts and redeployments with intact checksums, approval
    access controls, and single-instance scaling boundaries.
  - `RENDER-BACKUP-RESTORE`: Rehearse managed Render PostgreSQL backup/restore and
    Persistent Disk snapshot recovery before production handover.
- **Contact & Admin Recovery isolated local QA (`756bb44f4a985a97103813fc716fb2642b0c286a`):**
  Requires Node `>=24.22.3 <25`, `pnpm@11.25.0`, an isolated local PostgreSQL 17
  database (`MEDIA_STORAGE=local`), Playwright Chromium, synthetic content, and a
  strictly local test mailbox (no external emails to Finn or real recipients, no
  resets of real admin accounts):
  - `CONTACT-BASELINE`: `pnpm install --frozen-lockfile`, `typecheck`, `lint`, `build`,
    and existing contact/mail unit & CMS checks.
  - `CONTACT-VALIDATION`: `/` and `/kontakt` at Desktop and `375px` (invalid fields
    and missing privacy consent blocked; API validation, honeypot, and `Origin` checks).
  - `CONTACT-PENDING`: Delayed server response (`aria-busy="true"`, disabled inputs and
    submit button, single `POST` per form on rapid clicks, no auto-retry or input loss).
  - `CONTACT-RESULTS`: Only `status=accepted` confirms and resets form; `400`, `429`,
    `503`, network drop, and invalid JSON keep inputs, re-enable controls, clear stale
    status on next submit, and state unconfirmed delivery when a response is lost.
  - `CONTACT-LOCAL-MAIL`: Browser → local API → mail adapter → local test mailbox
    (or local TLS/AUTH SMTP test server with trusted test cert without weakening SMTP
    security) verifying recipient, sender, `Reply-To`, body, and error handling; mocks
    marked explicitly as non-proof of SMTP transport. `MAIL-LIVE` stays separately `BLOCKED`.
  - `RECOVERY-LOCAL`: Disposable local test admin password-reset flow (captured local
    reset link, valid reset switches password and invalidates old password, rejects
    invalid/expired/reused tokens, min password length, throttling, no user enumeration).

### 5. Reproducible user-local Windows QA setup & Contact/Recovery verification (5 December 2026)

To run the full local QA suite on a clean Windows host without Administrator/UAC
elevation, system-wide installers, or modifying repository lockfiles:

1. **Provision isolated user-local binaries outside the repository** (e.g., under
   `%LOCALAPPDATA%\rf-qa-tools`, never inside the Git working tree):
   - **Node.js `v24.22.3` (`>=24.22.3 <25`):** Download `node-v24.22.3-win-x64.zip`
     and `SHASUMS256.txt` from `https://nodejs.org/dist/v24.22.3/`, verify the exact
     SHA-256 checksum (`e612af99f626ab415ea225af6bce5c971feb448cb5cae250bb1c3fa50c5f7d9f`),
     and extract to `%LOCALAPPDATA%\rf-qa-tools\node-v24.22.3-win-x64`.
   - **`pnpm@11.25.0`:** Install via bundled `npm.cmd` into a user-local prefix
     (`npm.cmd install --global --prefix "%LOCALAPPDATA%\rf-qa-tools\pnpm-global" pnpm@11.25.0`).
     On Windows hosts where local antivirus/TLS inspection injects a system root CA
     into the Windows store, pass `NODE_OPTIONS=--use-system-ca` during package
     downloads rather than disabling TLS verification. Invoke `pnpm.cmd` in
     PowerShell so default Windows `ExecutionPolicy` does not need to be relaxed.
   - **PostgreSQL `17.x` (`17.7` verified):** Extract the official Windows x64
     binary archive (`postgresql-17.7-1-windows-x64-binaries.zip`) to
     `%LOCALAPPDATA%\rf-qa-tools\pg17`, initialize a local data cluster with
     `initdb.exe -U postgres -A scram-sha-256 --pwfile=<untracked-local-secret> -E UTF8 --locale=C`,
     start `postgres.exe -D <data-dir> -h 127.0.0.1 -p 5433`, and create isolated
     databases (`support_review_test` and `contact_recovery_qa_test`). Never commit
     credentials or connect local tests to Render.
   - **Playwright Chromium:** Run `pnpm.cmd install --frozen-lockfile` followed by
     `pnpm.cmd exec playwright install chromium` (installs into `%LOCALAPPDATA%\ms-playwright`).
2. **Run contact & baseline suites:**
   ```powershell
   pnpm.cmd install --frozen-lockfile
   pnpm.cmd typecheck
   pnpm.cmd lint
   pnpm.cmd test
   $env:MEDIA_STORAGE = 'local'; pnpm.cmd build
   $env:TEST_DATABASE_URL = 'postgresql://postgres:<LOCAL_PW>@127.0.0.1:5433/support_review_test'; pnpm.cmd test:cms
   pnpm.cmd exec playwright test tests/e2e/contact-boundary.spec.ts tests/e2e/contact-ux.spec.ts tests/e2e/public.spec.ts --workers=2
   ```
   *(Note: if local Windows antivirus scans newly installed browser binaries on cold
   launch, use `--workers=1` or `--workers=2` to avoid initial `page.goto` timeouts).*
3. **Local mail & TLS-SMTP notes on Windows:**
   - Process-local HTTP-adapter capture (`MAIL_PROVIDER=resend` redirected via Node
     `--import` preload to a loopback HTTP sink) verifies Browser → `/api/kontakt` /
     `/api/cms/admins/forgot-password` → `emailAdapter()` formatting, `Reply-To`,
     provider error handling (`503`), and DB rate limits (`429`), but must always be
     labeled as a transport mock (not proof of SMTP socket delivery).
   - For live local TLS/STARTTLS SMTP verification (`MAIL_PROVIDER=smtp` on ports
     `465`/`587` with `requireTLS: true`), hosts running Avast Web/Mail Shield
     intercept loopback TLS and replace CAs absent from `Cert:\CurrentUser\Root`
     with `CN=Avast Web/Mail Shield Untrusted Root`. Either confirm a short-lived,
     `nameConstraints`-restricted (`DNS:localhost, IP:127.0.0.1`) CA in
     `Cert:\CurrentUser\Root` interactively during the test and remove it
     immediately afterwards, or run `CONTACT-LOCAL-SMTP-TLS` on a host without
     antivirus TLS re-signing where `NODE_EXTRA_CA_CERTS` suffices directly. Never
     weaken `requireTLS` or `rejectUnauthorized` in application code.
4. **Reset-password minimum-length regression (`fe40e8479d8ca5cc2fcf73aa774e6474fe1df29e`):**
   - `pnpm.cmd test:cms` now executes `125` backend assertions (`47` in
     `tests/content.integration.ts`), verifying that `resetPassword` rejects `< 14`-character
     and empty passwords (`HTTP 400`, `"Das Passwort muss mindestens 14 Zeichen lang sein."`)
     without altering `hash`, `salt`, `reset_password_token`, or
     `reset_password_expiration`, and then accepts an exact `14`-character password
     on the same unused token.
   - Targeted `RECOVERY-LOCAL` verification (`5 December 2026`) additionally confirmed
     rejection of non-string password payloads (`number`, `Array`, `object`, `boolean`,
     `null`), Browser UI `/admin/reset/<token>` retry with `14` characters after a
     rejected `13`-character attempt, rejection of reused/invalid/expired tokens (`403`),
     unknown-email non-enumeration, `429` request throttling, and `Admins` `create`/`PATCH`/UI
     name-only updates without altering existing password hashes.
5. **Live local TLS 1.3 SMTP & Render post-rollout smoke verification (`5–6 December 2026`):**
   - `CONTACT-LOCAL-SMTP-TLS` passed (`31/31` contact checks + `21/21` recovery checks,
     `TLS_AES_256_GCM_SHA384` + `SMTP AUTH PLAIN` on `127.0.0.1:465` via `NODE_EXTRA_CA_CERTS`
     with `requireTLS: true` and `rejectUnauthorized: true` untouched) against `fe40e84`.
   - On Render deployment `dep-dc9n4huk1f9s73ff39b0` (`589c5fa` / `fe40e84`), operator
     Firefox verification completed `ADMIN-SMOKE`, `CONTACT-STAGING` (Desktop + `375px`,
     `CONTACT_ENABLED=false`), and `MEDIA-LOCAL-SMOKE` (`1600x1200` synthetic PNG,
     `403` before approval and after revocation, visible when approved, cleaned up),
     with `HEALTH-PRE` and `HEALTH-POST` returning `HTTP 200 {"status":"ok"}`.
6. **Multi-image bulk upload, gallery ordering & approval revocation (`MULTI-IMG`, `6 December 2026`):**
   - Verified on Render deployment `dep-dc9n4huk1f9s73ff39b0` (`589c5fa` / `fe40e84`) using
     three owned synthetic `900x675` PNGs (`A`, `B`, `C`) and disposable apartment
     `qa-multi-test-20261206`.
   - **UI entry-point note:** Opening `/admin/collections/media/create` (via Dashboard `+`
     or `Neu erstellen`) opens Payload's single-document upload view (1 file per picker);
     multi-file selection in a single file chooser dialog is provided by the
     `Mehrere Dateien hochladen` pill button on `/admin/collections/media`.
   - Verified draft gallery persistence & guest isolation, `C–A–B` and `B–C–A` published
     gallery/cover ordering with preserved per-image captions & `alt` texts, immediate
     `C–A` fallback + `403` direct-URL denial upon revoking `B`'s approval, clean
     deletion (apartment first, then media), and `HEALTH-PRE`/`HEALTH-POST` `200` with
     `0` `server_failed`/OOM/error events in Render Logs & Events. Does not verify
     persistence across server restarts (`RENDER-DISK-PERSISTENCE` remains open).
7. **Per-apartment Smoobu booking mapping & physical iOS Safari acceptance (`10 December 2026`):**
   - **Track A (local QA on `95840c04d50a383bf7335c819c7fd6cf7476c963`, not deployed on Render):**
     Verified frozen install, `typecheck`, `lint`, `13` unit tests, `build`, `125` `test:cms`
     assertions, and Playwright + real Smoobu widget tests at `http://127.0.0.1:3260` against
     isolated `PostgreSQL 17.4` (`qa_smoobu_mapping_20261210`) plus a `DEVELOPMENT_FIXTURES=true`
     `next dev` boundary check at `http://127.0.0.1:3261`. Confirmed `apartmentGroups[]=3587886`
     returns only `Neuastenberg`, `apartmentGroups[]=3587887` returns only `Silbach`, general
     `/buchen` returns both, missing `smoobuApartmentId` shows `"Online-Buchung derzeit nicht verfügbar"`
     with working `/buchen` & `/kontakt` links, unknown/draft/empty/duplicate/fixture slugs
     return `404` with `0` leaked draft data or Smoobu requests, visitor query parameters
     cannot alter provider URLs, SPA/back/forward navigation remounts cleanly via `key={url}`
     with `1` matching iframe, blocked script triggers the honest failure panel, and Desktop
     (`1280px`) + Mobile (`375px`) + floating help panel show `0` outer overflow.
   - **Track B (physical iPhone 17 Pro, `iOS 27.2.1`, native Apple Safari on `dep-dc9n4huk1f9s73ff39b0` / `589c5fa`):**
     Verified landing page, mobile `Menü` navigation (noting `.site-header` is non-sticky on
     long scroll), floating `Hilfe` open/scroll/`×` close, portrait + landscape `/buchen`
     Smoobu search (`10.–14.02.2027`, `2` guests, both cards visible without overflow), iOS
     virtual-keyboard reachability & preserved input values across `Hilfe` toggle, page scroll
     recovery, and `DEVICE-HEALTH` pre/post `HTTP 200 {"status":"ok"}` (`0` Render crash/OOM
     events). `DEVICE-SAFARI-LISTINGS` remains `BLOCKED` until published apartments and
     `95840c04` are present on staging.
