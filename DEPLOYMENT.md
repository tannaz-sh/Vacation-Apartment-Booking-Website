# Deployment, recovery, and release prerequisites

## Booking.com opening checklist — 17 December 2026

The [direct booking form](TEST_PLAN.md) now offers PayPal alongside invoice and pay on arrival. Verify who collects guest payments and how Finn receives funds separately in the [Booking.com Extranet](https://developers.booking.com/connectivity/docs/payments-api/understanding-the-payments-api). No channel activation or website deployment took place.

1. Keep the intended listing closed during setup. Confirm the real Smoobu unit, Booking.com property ID, room and cancellation policy for each rate plan. Never map test inventory. Reconcile bookings and reproduce manual Booking.com closures in Smoobu before sync. The import skips manual blocks.
2. Follow the [Smoobu connection guide](https://support.smoobu.com/hc/de/articles/360003170920-Wie-verbinde-ich-Booking-com-mit-Smoobu) with operator authorization. Select Smoobu as connectivity provider per property in the Extranet, add the property IDs in Smoobu and verify each room mapping before import.
3. Review both calendars and approved prices before the separate initial rate transfer. Check fees, minimum stays, availability and block propagation per unit. Resolve discrepancies before Finn opens sales. Website launch and portal opening are separate decisions.

## Guest reply check — 17 December 2026

The branded Smoobu alias received the approved reply. Reservation matching failed for two cancelled test stays sharing an email address, unit and arrival date. Keep the [manual cross-check](ADMIN_GUIDE.md#smoobu-guest-confirmation-and-operator-handover) in place pending investigation. Verify active booking behavior separately with approval. No website deployment or change to the mail settings.

## Website confirmation setting — 17 December 2026

The existing Smoobu guest confirmation is active for both test units on **Webseite** only. The saved trigger is **Buchung → Sofort senden**. A website rollback does not change it. To pause, select **Nur manuelles Senden** in [Communication](https://login.smoobu.com/de/custom-mail), save and verify the list. Recheck the scope before switching to real units. See [operator steps](ADMIN_GUIDE.md#smoobu-guest-confirmation-and-operator-handover). The operator skipped the bank transfer test. This template does not acknowledge receipt of funds.

## Booking checkpoint — 16 December 2026

**Direct guest form.** The current test listings both preselect invoice by bank transfer and allow pay on arrival. The operator reported Stripe and PayPal disconnected. [SMOOBU-STALE-TOTAL](TEST_PLAN.md) passed for the direct display (8/10) on both units at desktop and phone widths after a [Smoobu CSS change](ADMIN_GUIDE.md#unavailable-dates-in-the-smoobu-guest-form). The rule lives in Smoobu, outside the application. Rolling back a website release will leave it in place. The private hosted page required authentication. Verify both embedded forms before acceptance and repeat after any widget or design change. No booking, payment or deployment occurred in this retest.

**Hosted update.** Render `/buchen` became accessible in the browser. The general search passed for both units at desktop and mobile widths, including price recovery and the [German reset label](ADMIN_GUIDE.md#german-reset-link-in-embedded-offers). The label is a separate Smoobu CSS block. Recheck it and the earlier price rule after any provider design change. A website rollback leaves both blocks in place. The hosted listing page has no published apartment links, so the two detail-page entries remain pending. No site deployment or access change was made.

### Earlier booking evidence — 15 December 2026

`SMOOBU-CHECKOUT-SUBMISSION` passed (`9/10`) for one real staging booking: Smoobu showed both apartments at 400.00 EUR for 10–14 February 2027 / 2 guests; Neuastenberg (3587886) was booked using the available invoice method, confirmed at 400.00 EUR, then cancelled by the operator. A fresh search confirmed the dates were available again. No card or PayPal transaction was attempted. The first booking did not cover guest guide access.

**`SMOOBU-CONFIRMATION-EMAIL` passed the controlled retest (9/10).** After the first failed attempt (4/10), the STRATO sender was verified and one authorized Neuastenberg booking with `Zahlung bei Ankunft` triggered one confirmation in the Smoobu conversation and Gmail Inbox. The verified company SMTP sender remains saved. The template is back on `Nur manuelles Senden` for both test listings. Cancellation and availability recovery were verified. No online payment was made.

**Revised template verified at 21:40–21:45 CET.** A separate approved checkout delivered one email with the company sender, branded account-wide Smoobu reply alias, `400,00 €` and a personal guide link. The guide showed the stay until cancellation. The original guest URL then showed no booking data. Manual sending was restored for both test listings. This configuration uses Smoobu’s native link without a QR image or extra service.

**`SMOOBU-TX-CONFIRM` remains open.** Before permanent activation, confirm the link format with the operator, check both real units and map pins, verify final rates and terms, and repeat the approved checkout and mail checks. Verify reply routing separately with permission. Payment-provider handoff and failure handling remain open. See [ADMIN_GUIDE.md](ADMIN_GUIDE.md), [QA_STATUS.md](QA_STATUS.md) and [TEST_PLAN.md](TEST_PLAN.md).

*Updated: 15 December 2026 (public brand **Design Apartments Winterberg** verified and deployed on private Render staging at `dep-dcg9epmc6qcc73e57p4g` / `866b014`, application basis `505e10b4a9b433e9429bdb7bd1cec356c1eac7f3`).*

## Current deployment status (15 December 2026)

- **Private Render paid staging is deployed for QA only (no public launch yet):**
  - Service: `rf-sauerland-form-test-cjwe` (`srv-dc7k2cp7lnhs73c0o7ng`, Frankfurt, `https://rf-sauerland-form-test-cjwe.onrender.com`, technical resource name retained), upgraded on 14 December 2026 to paid web compute **`1c-2g`** with a **`1 GB` Persistent Disk** mounted at **`/var/data/media`** (`MEDIA_DIR=/var/data/media`), live deployment **`dep-dcg9epmc6qcc73e57p4g`** (`866b014` / application code `505e10b4a9b433e9429bdb7bd1cec356c1eac7f3`, instance `2kqq9`). Automatic encrypted daily (`24h`) disk snapshots are active with **7-day** retention (`December 15, 2026 at 1:18 AM` snapshot verified covering unapproved test Media ID `17`), and **`RENDER-DISK-PERSISTENCE` passed (`9/10`)** across controlled restart and redeploy.
  - Database: `rf-sauerland-form-test-db-cjwe` (`dpg-dc7k1np7lnhs73c0m46g-a`, PostgreSQL 17, Frankfurt, private network only), upgraded on 14 December 2026 from `Free` to paid compute **`0.1c-256mb`** (`Basic-256mb`, non-expiring) with active **3-day continuous PITR** (`Hobby` `$0/month` workspace; `Pro` `$25/month` offers 7-day PITR; latest restore point verified `2026-12-15 02:34:08 CET`) and **manual logical database exports** (`+ Create export`, retained `>= 7 days`).
  - Protection & mail state: gated behind HTTP Basic Auth (`STAGING_MODE=true`), `SITE_INDEXABLE=false`, `DEVELOPMENT_FIXTURES=false`. All 8 required mail/contact environment keys are present (`MAIL-CONFIG-KEYS: PASS 9/10`), and isolated local STRATO delivery on `505e10b` passed (`LOCAL-LIVE-CONTACT: PASS 9/10`, `LOCAL-LIVE-RECOVERY: PASS 9/10`), while hosted `MAIL-LIVE` awaits publication of the final approved `datenschutz` privacy policy and separate execution approval.
- **Historical 6 December 2026 Render workspace baseline (superseded by the 14 December 2026 operator staging upgrades above):**
  - Workspace `My Workspace` (`tea-dc29knd6e07s73b6g760`) runs on the `Hobby` tier (`$0/month` workspace base fee) with `Starter` build pipeline (`500` free build minutes/month).
- **No public production launch, custom domain cutover, or hosted live email send has occurred.**

*(Historical 30 November 2026 note preserved for audit context: prior to the 1 December Render Blueprint approval, apartment/media/page CMS and configurable mail/recovery transport had been verified only in isolated local environments with no Render deployment).*

## Planned production topology (4 December 2026 decision)

Node-compatible Next.js `16.4.6` + Payload `3.94.1` + Managed PostgreSQL + durable media on **Render** (`DECISIONS.md`):
- Website runtime (always-on paid Web Service, no sleep mode), managed PostgreSQL (with automated backups and no 30-day expiry), and durable image storage remain on Render; images use a **Render Persistent Disk** (`MEDIA_STORAGE=local`, `MEDIA_DIR` mounted outside `public/`).
- Maintain the existing paid staging resources. Any plan change or additional service requires separate operator approval. Review recurring costs with the operator before launch.
- `R2-LIVE` is **superseded / not selected** (never marked `PASS`); the optional `MEDIA_STORAGE=s3` code (`03452125`) remains unchanged in the repository, disabled by default. Note that local files in `MEDIA_DIR` are never auto-transferred if switching storage backends.
- Account for Render's Persistent Disk single-instance attachment constraint (zero-downtime multi-instance horizontal scaling is not used while a single Persistent Disk backs `MEDIA_DIR`).

## Remaining release prerequisites (all open — none marked passed)

Production launch remains blocked until **every** item below is completed and verified with real evidence:

1. **Backup & Recovery Rehearsal (`RENDER-BACKUP-RESTORE-LOCAL`, `RENDER-BACKUP-RESTORE` — both still open; `RENDER-DISK-PERSISTENCE` and `RENDER-BACKUP-READINESS` passed 15 December 2026):**
   - `RENDER-DISK-PERSISTENCE` (`9/10` across restart & redeploy) and read-only `RENDER-BACKUP-READINESS` (`BACKUP-DATABASE` `9/10`, `BACKUP-MEDIA` `9/10`, `BACKUP-RESTORE-PLAN` `9/10`) are verified on paid staging (`1c-2g` web + `1 GB` `/var/data/media` disk + `0.1c-256mb` PostgreSQL 17).
   - **Track 1 — `RENDER-BACKUP-RESTORE-LOCAL` (`BLOCKED`, unscored):** Free (`$0.00` Render fee) local restoration of a Render logical DB export (`.dir.tar.gz`) + read-only `/var/data/media` archive requires a **verified encrypted local volume** (outside cloud sync) for both backup archives and temporary local `PGDATA`/`MEDIA_DIR`. On 15 December 2026 (`02:50 CET`), execution stopped **prior to export** (`0` exports created/downloaded) because the local `Windows 11 Home` workstation had volume encryption disabled (`BootStatus = 0`) and lacked NTFS EFS support (`cipher /e`). Note that a local logical restore also does **not** test Render's native block-snapshot restore mechanism.
   - **Track 2 — Native `RENDER-BACKUP-RESTORE` (`BLOCKED`, unscored):** Render PostgreSQL PITR restores non-destructively into a new `-copy` instance (`~$0.01–$0.03` USD prorated for 1–2h at `$6.30/month`), whereas Render Persistent Disk snapshot restore **overwrites `/var/data/media` destructively in place** (never trigger on active staging) and can only be rehearsed natively on a separate disposable service + `1 GB` disk held ~25h for one snapshot cycle (`~$0.24–$0.27` USD prorated). Execute at least one authorized encrypted recovery rehearsal before production launch and document backup owners outside Git.
2. **Hosted Live Email Delivery & Operator Admin Handover (`MAIL-LIVE` — open; `LOCAL-LIVE-CONTACT`, `LOCAL-LIVE-RECOVERY`, `MAIL-CONFIG-KEYS` passed 14–15 December 2026):**
   - Local STRATO `smtp.strato.de:465` TLS `1.3` delivery on `505e10b` passed on 15 December 2026 (`LOCAL-LIVE-CONTACT` `9/10` Inbox receipt, `LOCAL-LIVE-RECOVERY` `9/10` receipt), and Render staging mail keys are present (`MAIL-CONFIG-KEYS` `9/10`).
   - Execute **`MAIL-LIVE`** on hosted Render only after the final operator-approved privacy notice (`datenschutz`) is published, `CONTACT_ENABLED=true` and sender/recipient settings are confirmed, and Codex authorizes a single controlled hosted inquiry.
   - Provision the operator/client's real production administrator account, remove `BOOTSTRAP_ADMIN_*` variables afterwards, and remove temporary QA/review staging accounts (plus unapproved test Media ID `17` when no longer needed) before public launch.
3. **Customer Content, Licensed Photography & Legal Texts (Content Gate):**
   - Obtain and enter final operator-approved rental copy for **Design Apartments Winterberg** across all pages (`home`, `ueber-uns`, `kontakt`, curated `support-topics`/`/faq`), verified free of any property-sales wording and placeholder notices.
   - Obtain and publish operator-approved German legal texts: `Impressum` (§ 5 DDG), `Datenschutzerklärung` (GDPR, covering Render, Smoobu GmbH AVV, mail provider), and `Buchungsbedingungen` / AGB (including § 312g Abs. 2 Nr. 9 BGB no-withdrawal notice and PAngV total-price compliance).
   - Upload licensed/owned landscape photography (`3:2` / `4:3`, ideally `2400x1600` sRGB JPEG `< 10 MiB`) for both real apartments (7–10 images each) with German alt texts, rights documentation, and explicit publication approval. *(Technical `MULTI-IMG` bulk upload/ordering/revocation and physical iPhone Safari listing/mapping `DEVICE-SAFARI-LISTINGS`/`SAFARI-MAP` passed with synthetic fixtures on 6 & 13 December 2026; real licensed photography remains open).*
   - Configure approved per-route SEO titles/descriptions and verify `sitemap.xml` exposes only published records.
4. **Smoobu Production Configuration, Transactions & Confirmation/QR (`SMOOBU-TX-CONFIRM`):**
   - Replace all temporary QA test values in Smoobu account `1947006` (`100 EUR`/night `10.–13.02.2027`, max `2` guests, `0 EUR` fees) with final operator-approved nightly/seasonal prices, actual guest capacities, minimum stays, mandatory cleaning/tax settings, cancellation terms, and external portal (OTA) calendar connections if applicable.
   - Treat Neuastenberg (`3587886`) and Silbach (`3587887`) as test data only. Verify each real unit ID in Smoobu, map it to `smoobuApartmentId` in the corresponding CMS record, check the booking form and replace the test units in the guest template before enabling it.
   - Confirm accepted payment methods and the default with the operator. Invoice by transfer and pay on arrival do not process money at checkout. For any requested online method, agree on the live test and refund procedure in advance. Smoobu has no simulated card checkout. Cancellation does not issue a refund. Verify provider handoff and failure handling separately from guest email delivery and guide access. See the [payment test plan](TEST_PLAN.md).
5. **Cross-Device QA, Domain/TLS Cutover & Final Client Acceptance:**
   - Perform final visual, responsive, and accessibility audit against customer design expectations across desktop, tablet, and physical mobile devices (including iOS Safari and Android Chrome).
   - Remove staging Basic Auth (`STAGING_MODE=false`), connect custom production domain + verified HTTPS/TLS, set exact production `SITE_URL`, enable `SITE_INDEXABLE=true` and update `robots.ts` indexing rules only upon final launch approval, verify monitoring/health alerts, complete formal client sign-off, and start the agreed 30-calendar-day post-launch support window.

## Local/staging operational baseline

Install locked dependencies (`pnpm install --frozen-lockfile`), configure secrets exclusively outside Git, and run `typecheck`, `lint`, `test`, `build`, `test:cms`, and Playwright suites. Keep `DEVELOPMENT_FIXTURES=false` on all shared environments and keep `robots` disallow active until launch acceptance.

## Local backup rehearsal reference (historical 30 November 2026)

Local filesystem recovery rehearsal passed 15 synthetic assertions on 30 November 2026 (`RECOVERY_POSTGRES_MODULE=.local/postgres-tools/node_modules/embedded-postgres/dist/index.js pnpm test:recovery` against disposable `.local/recovery-*` directories and `support_recovery_test`). Do **not** apply raw PostgreSQL filesystem copying to a managed Render database; see [PostgreSQL's file-system backup requirements](https://www.postgresql.org/docs/17/backup-file.html) and execute `RENDER-BACKUP-RESTORE` using Render's supported PostgreSQL backup/export and Persistent Disk snapshot mechanisms.

## Rollback procedure

Retain prior built release and environment configuration. If a release fails, disable traffic/new writes, assess migration compatibility, switch to the prior compatible release, and run `/api/health` and smoke checks. For incompatible migrations, restore the matching pre-migration database dump and Persistent Disk media snapshot while accounting for intervening content writes. Never roll back Smoobu reservation records from this website. Restore public traffic only after operator verification.
