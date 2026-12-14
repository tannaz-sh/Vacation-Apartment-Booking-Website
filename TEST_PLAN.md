# Test plan and evidence

## Current QA ownership & Render staging baseline (`dep-dcg5a2g473hc73dsep20` / `505e10b`) — 14 December 2026

**Temporary coverage (14 December):** Codex covers QA and documentation until the operator reports that Antigravity is available again.

**Regular QA ownership:** **Antigravity** owns all frontend, backend, integration, and acceptance testing plus GitHub QA documentation on `review/quality-gate`; **Codex** owns application development, fixes, and deployments. *(The temporary 5 December afternoon exception during Antigravity quota exhaustion ended on 5–6 December 2026; see [QA_STATUS.md](QA_STATUS.md)).*

**Latest verified application commit on `review/quality-gate` (now deployed on Render staging):** **`505e10b4a9b433e9429bdb7bd1cec356c1eac7f3`** (`feat: apply Design Apartments Winterberg branding and generate Payload admin titles`, verified Git tree `4192342b97dcb6225304fb184f89fa7f3f147808`, GitHub Actions `Quality` run `49186783738` `SUCCESS`).

**Current verified Render staging deployment:** `https://rf-sauerland-form-test-cjwe.onrender.com`, paid web service, deployment **`dep-dcg5a2g473hc73dsep20`**, deployed commit **`d4e7229c511bfa264adbf6b2f4d1ed1d9f4c21eb`**, application basis **`505e10b4a9b433e9429bdb7bd1cec356c1eac7f3`**. Earlier deployment references in historical sections below are preserved for audit traceability.

### Disk rollout — 14 December 2026

`RENDER-DISK-ATTACH` and `DISK-DEPLOY-HEALTH` passed (9/10 each). For `RENDER-DISK-PERSISTENCE`, confirm `MEDIA_DIR` matches `/var/data/media`. Upload one new synthetic image in the protected CMS. Keep it unapproved. Record its ID and checksums for both stored image and preview using an authenticated, cache-free request. Confirm guest denial. Repeat after a controlled restart and redeploy with storage retained. Clean up only the test record after verification. Pre-attachment files are outside this test. Never restore over this service to test backups.

### Mail handoff — 14 December 2026

1. Local `MAIL-CONFIG-GATES`, `MAIL-FAILURE-MAPPING` and `MAIL-ALIAS-ROUTING` passed (9/10 each, see QA_STATUS.md). A local TLS listener accepted the synthetic alias case. This does not verify STRATO's sender permissions or actual inbox delivery.
2. The operator signed into Webmail with the alias and received a reply. The outgoing message landed in spam. After the reported SPF change, verify a fresh message with a distinct subject, recording only authentication verdicts and initial folder.
3. For `LOCAL-LIVE-CONTACT`, submit one marked synthetic contact message in the isolated local setup. Check SMTP acceptance and actual arrival separately, including spam, subject, sender, guest reply address and umlauts. Stop if delivery is unclear. Only then run `LOCAL-LIVE-RECOVERY` once for a disposable local administrator. Do not open or record reset links.
4. Hosted `MAIL-CONFIG-KEYS` passed (9/10). For `MAIL-LIVE`, confirm the approved privacy page is published, staging stays protected and the sender and recipient are the intended mailbox. Submit one synthetic inquiry. Check acceptance and actual receipt separately, including spam and Reply-To. Stop on failure or uncertainty. Never log credentials, addresses, tokens or message bodies.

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
9. **Isolated local STRATO live SMTP checks (`13 December 2026`, `41373bc` at `http://127.0.0.1:3260` → `smtp.strato.de:465`):** `LOCAL-LIVE-CONTACT` (`BLOCKED`, unscored — TLS 1.3 handshake + Telekom Security OV CA verification succeeded, single `/kontakt` submission returned honest `HTTP 503 {"error":"delivery_failed"}`, and operator STRATO Webmail check reported `LGI-0006` for the submitted login. Neither the specific incorrect field nor the SMTP rejection reason was established) and `LOCAL-LIVE-RECOVERY` (`BLOCKED`, unscored — not triggered pending verified mailbox credentials). The free-compute constraint is historical. Hosted Render delivery (`MAIL-LIVE`) is still `BLOCKED` pending configuration and receipt checks.
10. **`Design Apartments Winterberg` branding & Payload Admin title generation — local QA & Render staging rollout (`14 December 2026`, `505e10b4a9b433e9429bdb7bd1cec356c1eac7f3` / Render `dep-dcfjqejl550s739cctv0`):**
    - **Local QA (`00:59–01:37 CET`):** `BRAND-BUILD` (`PASS`, `9/10`), `BRAND-NAME` (`PASS`, `9/10`, resolving the v1 `7/10` Payload `<title>` defect across all 4 admin cases in Chromium & WebKit), `BRAND-HERO` (`PASS`, `9/10`), and `BRAND-NAV` (`PASS`, `9/10`).
    - **Render staging post-rollout smoke test (`19:02–19:18 CET` on `dep-dcfjqejl550s739cctv0` / `c55eddb`, app basis `505e10b`):** `BRAND-STAGING-DESKTOP` (`PASS`, `9/10` — `/design-apartments-winterberg.jpg` HTTPS `200` + SHA-256 `beec2bf8...b4005b`, `2:1` hero artwork/lettering, header/footer/nav/titles across all public routes & `404` with `0` `RF Sauerland` strings), `BRAND-STAGING-MOBILE` (`PASS`, `9/10` — physical **Apple iPhone 17 Pro, `iOS 27.2.1`, native Apple Safari** in portrait & landscape: complete artwork, readable spacing, compact Help button clear of search selects, `0` horizontal overflow), `BRAND-STAGING-ADMIN` (`PASS`, `9/10` — read-only `/admin/login` `"Anmelden | Design Apartments Winterberg – Verwaltung"`, `/admin` `"Übersicht | Design Apartments Winterberg – Verwaltung"`, `/admin/collections/apartments` `"Ferienwohnungen | Design Apartments Winterberg – Verwaltung"`, all with `noindex, nofollow` and `0` conflicts), and `BRAND-STAGING-HEALTH` (`PASS`, `9/10` — pre/post `/api/health` `200 {"status":"ok"}`, anonymous `401` Basic Auth enforced, `0` crashes/`500`/OOM in Render Events & Logs).

Do not repeat already passing suites without a relevant code or configuration change. Live external mail (`LOCAL-LIVE-CONTACT`, `LOCAL-LIVE-RECOVERY`, `MAIL-LIVE`), paid Render Persistent Disk durability (`RENDER-DISK-PERSISTENCE`), Render backup/restore (`RENDER-BACKUP-RESTORE`), real Smoobu production pricing/transactions/confirmations/QR (`SMOOBU-TX-CONFIRM`), customer content/legal copy, and final client acceptance remain open release prerequisites (see [DEPLOYMENT.md](DEPLOYMENT.md) and [TASKS.md](TASKS.md)); `R2-LIVE` remains **superseded / not selected**.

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
