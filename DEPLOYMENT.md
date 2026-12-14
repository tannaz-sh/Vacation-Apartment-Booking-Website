# Deployment, recovery, and release prerequisites

*Updated: 14 December 2026 (public brand **Design Apartments Winterberg** verified on `review/quality-gate` at `505e10b4a9b433e9429bdb7bd1cec356c1eac7f3`; Render staging at `dep-dcdgive1egvs73adaqtg` / `41373bc`).*

## Current deployment status (14 December 2026)

- **Private Render Free staging is deployed for QA only:**
  - Service: `rf-sauerland-form-test-cjwe` (`srv-dc7k2cp7lnhs73c0o7ng`, Frankfurt, `https://rf-sauerland-form-test-cjwe.onrender.com`, technical resource name retained), live deployment `dep-dcdgive1egvs73adaqtg` (`41373bc` / application code `95840c04`). The verified **Design Apartments Winterberg** branding commit `505e10b` is pushed on `review/quality-gate` and awaits a future Codex staging rollout.
  - Database: `rf-sauerland-form-test-db-cjwe` (`dpg-dc7k1np7lnhs73c0m46g-a`, Free PostgreSQL 17, Frankfurt, private network only, **expires 31 December 2026** unless upgraded).
  - Protection & limits: gated behind HTTP Basic Auth (`STAGING_MODE=true`), `SITE_INDEXABLE=false`, `DEVELOPMENT_FIXTURES=false`, `CONTACT_ENABLED=false`, ephemeral `/tmp/rf-sauerland-test-media` uploads (lost on spin-down/redeploy), Free 512 MB / 0.15 CPU (sleeps after inactivity).
- **Read-only Render workspace & billing baseline (verified 6 December 2026):**
  - Workspace `My Workspace` (`tea-dc29knd6e07s73b6g760`) is on the **`Hobby` tier (`$0/month` workspace base fee)** with `Starter` build pipeline (`500` free build minutes/month) and a **`$0` monthly spend limit** configured.
  - Only the two Free staging resources above exist (`$0/month` current recurring compute/DB/disk fees; `0` paid disks or environment groups).
- **No production deployment, custom domain cutover, live email transport, or paid resource has been provisioned.**

*(Historical 30 November 2026 note preserved for audit context: prior to the 1 December Render Blueprint approval, apartment/media/page CMS and configurable mail/recovery transport had been verified only in isolated local environments with no Render deployment).*

## Planned production topology (4 December 2026 decision)

Node-compatible Next.js `16.4.6` + Payload `3.94.1` + Managed PostgreSQL + durable media on **Render** (`DECISIONS.md`):
- Website runtime (always-on paid Web Service, no sleep mode), managed PostgreSQL (with automated backups and no 30-day expiry), and durable image storage remain on Render; images use a **Render Persistent Disk** (`MEDIA_STORAGE=local`, `MEDIA_DIR` mounted outside `public/`).
- Target production budget frame: approximately **50–60 EUR/month** on Render (separate from the client's Smoobu `Professional Pre-paid` subscription and domain/email provider fees). Keep all Render resources on the Free tier until an itemized quote is approved by the operator.
- `R2-LIVE` is **superseded / not selected** (never marked `PASS`); the optional `MEDIA_STORAGE=s3` code (`03452125`) remains unchanged in the repository, disabled by default. Note that local files in `MEDIA_DIR` are never auto-transferred if switching storage backends.
- Account for Render's Persistent Disk single-instance attachment constraint (zero-downtime multi-instance horizontal scaling is not used while a single Persistent Disk backs `MEDIA_DIR`).

## Remaining release prerequisites (all open — none marked passed)

Production launch remains blocked until **every** item below is completed and verified with real evidence:

1. **Hosting, Persistent Disk & Backup/Restore (`RENDER-DISK-PERSISTENCE`, `RENDER-BACKUP-RESTORE`):**
   - Prepare an itemized Render production cost quote (Hobby `$0` workspace + measured stable paid Web Service + Managed PostgreSQL tier + Persistent Disk GB + bandwidth/build limits, currency/VAT) and obtain explicit operator purchase approval before changing plans.
   - Provision paid non-expiring Render PostgreSQL and mounted Render Persistent Disk (`MEDIA_DIR` outside `public/`), migrate schema cleanly, and export/retire any needed staging evidence before Free DB expiry (`31 December 2026`).
   - Execute `RENDER-DISK-PERSISTENCE`: verify single and multiple high-resolution uploads, generated `card` thumbnails, approval/revocation access control, and SHA-256 checksum survival across Render service restarts and redeployments.
   - Execute `RENDER-BACKUP-RESTORE`: configure encrypted Render PostgreSQL backups and Persistent Disk snapshots, document retention/owners outside Git, and rehearse restoration to an isolated target verifying admin login, draft/published separation, gallery files, and Smoobu IDs.
2. **Live Email Delivery & Operator Admin Handover (`LOCAL-LIVE-CONTACT`, `LOCAL-LIVE-RECOVERY`, `MAIL-LIVE`):**
   - Resolve the external STRATO mailbox credential blocker (`LGI-0006` observed on 13 December 2026) with verified mailbox credentials from Finn, complete local STRATO delivery verification (`LOCAL-LIVE-CONTACT`, `LOCAL-LIVE-RECOVERY`), and configure production transport (`RESEND_API_KEY` or paid-tier TLS `SMTP_*` with `SPF`/`DKIM`/`DMARC`; note Render Free blocks outbound SMTP ports `25`/`465`/`587`) plus private `CONTACT_TO` recipient in Render secrets.
   - Execute `MAIL-LIVE` on hosted Render only after approved privacy notice (`datenschutz`) is published: verify real contact-form delivery to the operator inbox (`Reply-To`, formatting, rate-limit behavior) and real administrator password-recovery email delivery.
   - Provision the operator/client's real production administrator account, remove `BOOTSTRAP_ADMIN_*` variables afterwards, and remove temporary QA/review staging accounts before public launch.
3. **Customer Content, Licensed Photography & Legal Texts (Content Gate):**
   - Obtain and enter final operator-approved rental copy for **Design Apartments Winterberg** across all pages (`home`, `ueber-uns`, `kontakt`, curated `support-topics`/`/faq`), verified free of any property-sales wording and placeholder notices.
   - Obtain and publish operator-approved German legal texts: `Impressum` (§ 5 DDG), `Datenschutzerklärung` (GDPR, covering Render, Smoobu GmbH AVV, mail provider), and `Buchungsbedingungen` / AGB (including § 312g Abs. 2 Nr. 9 BGB no-withdrawal notice and PAngV total-price compliance).
   - Upload licensed/owned landscape photography (`3:2` / `4:3`, ideally `2400x1600` sRGB JPEG `< 10 MiB`) for both apartments (`Neuastenberg` and `Silbach`, 7–10 images each) with German alt texts, rights documentation, and explicit publication approval. *(Technical `MULTI-IMG` bulk upload/ordering/revocation and physical iPhone Safari listing/mapping `DEVICE-SAFARI-LISTINGS`/`SAFARI-MAP` passed with synthetic fixtures on 6 & 13 December 2026; real licensed photography remains open).*
   - Configure approved per-route SEO titles/descriptions and verify `sitemap.xml` exposes only published records.
4. **Smoobu Production Configuration, Transactions & Confirmation/QR (`SMOOBU-TX-CONFIRM`):**
   - Replace all temporary QA test values in Smoobu account `1947006` (`100 EUR`/night `10.–13.02.2027`, max `2` guests, `0 EUR` fees) with final operator-approved nightly/seasonal prices, actual guest capacities, minimum stays, mandatory cleaning/tax settings, cancellation terms, and external portal (OTA) calendar connections if applicable.
   - Map `smoobuApartmentId` (`3587886`, `3587887`) on published CMS apartment records and verify unit correspondence.
   - Under an explicitly agreed operator test procedure (never unauthorized live bookings/charges), execute `SMOOBU-TX-CONFIRM`: verify real or sandbox end-to-end booking submission, configured payment-provider handoff (e.g. Stripe/PayPal/invoice) and failed-payment/outage handling, genuine Smoobu booking confirmation delivery, and guest confirmation/QR behavior (or document exact provider capability boundaries if Smoobu's standard confirmation omits QR codes).
5. **Cross-Device QA, Domain/TLS Cutover & Final Client Acceptance:**
   - Perform final visual, responsive, and accessibility audit against customer design expectations across desktop, tablet, and physical mobile devices (including iOS Safari and Android Chrome).
   - Remove staging Basic Auth (`STAGING_MODE=false`), connect custom production domain + verified HTTPS/TLS, set exact production `SITE_URL`, enable `SITE_INDEXABLE=true` and update `robots.ts` indexing rules only upon final launch approval, verify monitoring/health alerts, complete formal client sign-off, and start the agreed 30-calendar-day post-launch support window.

## Local/staging operational baseline

Install locked dependencies (`pnpm install --frozen-lockfile`), configure secrets exclusively outside Git, and run `typecheck`, `lint`, `test`, `build`, `test:cms`, and Playwright suites. Keep `DEVELOPMENT_FIXTURES=false` on all shared environments and keep `robots` disallow active until launch acceptance.

## Local backup rehearsal reference (historical 30 November 2026)

Local filesystem recovery rehearsal passed 15 synthetic assertions on 30 November 2026 (`RECOVERY_POSTGRES_MODULE=.local/postgres-tools/node_modules/embedded-postgres/dist/index.js pnpm test:recovery` against disposable `.local/recovery-*` directories and `support_recovery_test`). Do **not** apply raw PostgreSQL filesystem copying to a managed Render database; see [PostgreSQL's file-system backup requirements](https://www.postgresql.org/docs/17/backup-file.html) and execute `RENDER-BACKUP-RESTORE` using Render's supported PostgreSQL backup/export and Persistent Disk snapshot mechanisms.

## Rollback procedure

Retain prior built release and environment configuration. If a release fails, disable traffic/new writes, assess migration compatibility, switch to the prior compatible release, and run `/api/health` and smoke checks. For incompatible migrations, restore the matching pre-migration database dump and Persistent Disk media snapshot while accounting for intervening content writes. Never roll back Smoobu reservation records from this website. Restore public traffic only after operator verification.
