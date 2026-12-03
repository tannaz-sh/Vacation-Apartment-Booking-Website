# QA status — 3 December 2026

This checkpoint tracks the current QA status, scores, blockers, and next steps; historical evidence remains in [ANTIGRAVITY_HANDOFF.md](ANTIGRAVITY_HANDOFF.md) and in the preserved sections below.

## Ownership and scope

- **Antigravity** owns all frontend, backend, integration, and acceptance tests, reproduces defects with reproducible evidence, maintains all project documentation on GitHub, and commits/pushes documentation updates to `review/quality-gate` without modifying application code or deployment configuration.
- **Codex** owns development, code fixes, and necessary deployments, explains changes, prepares targeted test assignments, and uses Antigravity's results and GitHub documentation when continuing work. Codex does not perform QA testing or maintain GitHub QA documentation.
- The operator forwards prompts and sanitized results between Antigravity and Codex; no direct agent-to-agent connection exists.
- Only `tannaz-sh/Vacation-Apartment-Booking-Website`, branch `review/quality-gate` (GitHub operator `pashmak2233`). No Thirtyfold, default-branch merge, production deployment, or paid upgrade.
- Failed checks below 8/10 remain open until corrected and retested. Blocked/unexecuted checks have no score. Scores apply to the observed scope, not complete release readiness.

## Checkpoint — 3 December 2026 (22:35–23:25 CET): Smoobu post-subscription QA & local S3 media QA

Two strictly separated application baselines were verified during this session (recorded in the documentation commit atop `03452125e19488fc39bf8647b668faa77bd0efb5`):

1. **Baseline A — Smoobu & Render Staging (`https://rf-sauerland-form-test-cjwe.onrender.com`):**
   - Verified live Render deployment: `dep-dc899859fdbs73b24log`
   - Verified deployed application commit: `4bd93b4ba76b180dcdbb03066326b80aead6d06f` (`fix: complete tested staging bootstrap rollout`)
   - Note: S3 storage commit `03452125e19488fc39bf8647b668faa77bd0efb5` is **not** deployed on Render yet.
   - Environments used: PowerShell HTTP probes, Antigravity built-in Chromium browser (read-only Render Dashboard, public `booking.smoobu.com`, and operator-authenticated Smoobu Cockpit), operator Mozilla Firefox session against `https://rf-sauerland-form-test-cjwe.onrender.com/buchen`, plus local Playwright/Edge layout/load diagnostic against identical `BookingEmbed` source (`0` diff lines between `4bd93b4` and `03452125`).
2. **Baseline B — Opt-in Private S3 Media Storage (Local Isolated Environment Only):**
   - Verified application commit: `03452125e19488fc39bf8647b668faa77bd0efb5` (`feat: complete opt-in private S3 media integration [skip ci]`)
   - Environment: Windows x64 (`Node v24.22.3`, `pnpm 11.25.0`, isolated local `PostgreSQL 17.4` on `127.0.0.1:5433`, AWS SigV4-authenticated loopback HTTP S3 test server, headless Microsoft Edge via Playwright).
   - No external S3/Cloudflare R2 account exists yet; no paid services were created and no Render settings or deployments were modified.

### Commands and exit codes (3 December 2026, 22:37–23:21 CET)

- `Invoke-WebRequest https://rf-sauerland-form-test-cjwe.onrender.com/api/health` (`HEALTH-PRE` at `22:37:42+01:00` and `HEALTH-POST` at `23:05:28+01:00`) → exit code `0` (`HTTP 200 {"status":"ok"}`).
- `Invoke-WebRequest https://login.smoobu.com/de/booking-tool/iframe/1947006` (`22:37:42+01:00`) → exit code `0` (`HTTP 200`, `502` bytes with active iframe markup).
- `corepack pnpm install --frozen-lockfile` → exit code `0`
- `corepack pnpm typecheck` → exit code `0`
- `corepack pnpm lint` → exit code `0`
- `corepack pnpm test` → exit code `0` (`11/11` unit tests passed)
- `MEDIA_STORAGE=local corepack pnpm build` (no `S3_*` variables set) → exit code `0`
- `MEDIA_STORAGE=local TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:5433/support_review_test corepack pnpm test:cms` → exit code `0` (`115/115` checks passed: `16` bootstrap, `37` content/mail, `25` media HTTP, `37` CMS/auth)
- Isolated local S3 verification suites (`S3-CONFIG`, `S3-MIGRATION`, `S3-UPLOAD`, `S3-ACCESS`, `S3-RESTART`, `S3-FAILURE`, `S3-CLEANUP`, plus Playwright/Edge `/admin` file-chooser S3 upload check) → exit code `0` (`84` S3-specific assertions + UI upload check passed).

### Baseline A results — Smoobu & Render (`4bd93b4ba76b180dcdbb03066326b80aead6d06f` / `dep-dc899859fdbs73b24log`)

| ID | Status | Score /10 | Expected | Observed | Evidence | Next action |
| --- | --- | --- | --- | --- | --- | --- |
| HEALTH-PRE | PASS | 9/10 | `/api/health` returns `HTTP 200 {"status":"ok"}`; confirm actual deployed Render revision. | `/api/health` returned `HTTP 200 {"status":"ok"}` in `115 ms` at `22:37:42 CET`. Render Dashboard confirmed live deploy `dep-dc899859fdbs73b24log` at commit `4bd93b4ba76b180dcdbb03066326b80aead6d06f`. | HTTP probe (exit `0`) + read-only Render Dashboard (`srv-dc7k2cp7lnhs73c0o7ng`) | None. |
| SMOOBU-ACCOUNT | PASS | 9/10 | Active Smoobu subscription in account `1947006`; trial lock cleared. | Account `1947006` has active plan **Professional Pre-paid** (monthly, 2 units) on `/de/billing/plan`. Trial-expired lock banner is gone; all core Smoobu menus are unlocked. | Read-only Smoobu Cockpit inspection (`23:17–23:21 CET`, operator interactive login) | Supersedes the 17:21 CET trial-expired blocker below. |
| SMOOBU-BOOKING-ENABLED | PASS | 9/10 | Booking system enabled; embed URL matches `1947006`; open-in-new-tab disabled. | `Aktiviert` is checked on `/de/booking-tool/bookingToolSettings`. Public iframe URL on `/de/booking-tool/bookingToolIframeSettings` matches `https://login.smoobu.com/de/booking-tool/iframe/1947006`. `"Öffne die Ergebnisse in einem neuen Browser-Tab."` (`#newTabAfterSearch`) is unchecked (`false`). Currency `EUR`, `Rechnung (Überweisung)` enabled. *(Note: single-unit embed selector `#SettingsApartment` lists `Unterkünfte` [All] and `Neuastenberg`, omitting `Silbach` as a standalone single-unit option, whereas `Unterkünfte` [All] queries both).* | Read-only Smoobu Booking System settings (`23:18 CET`) | No embed snippet code change required in repository. |
| SMOOBU-UNITS-RATES | FAIL | 3/10 | Units, guest capacities, nightly prices, and availability configured so date searches return bookable results. | Two units exist and are unblocked: `3587886` (`Neuastenberg`) and `3587887` (`Silbach`), returned in `availableApartments: [3587886, 3587887]`. **However:** (1) Under `/de/settings/prices/calendar`, nightly base prices (`Basispreis`) are completely empty (`- €` / unset across all 352 inspected cells in Dec 2026–Feb 2027), causing `checkAvailability` to return `prices: {}` and `apartments: []` (`"Es wurden keine Apartments für den Zeitraum gefunden."`). (2) Under Booking System unit settings, `Max. Anzahl an Personen` is set to `1 Person` on both units, restricting the guest dropdown to `['1']`. No settings or rates were modified by QA. | Smoobu `/de/settings/apartments`, `/de/settings/prices/calendar`, and `GET /9A1947006/checkAvailability` response (`HTTP 200`) | **Operator / Finn in Smoobu:** configure approved nightly rates (`Basispreis`/seasonal prices) and actual `Max. Anzahl an Personen` for `Neuastenberg` (`3587886`) and `Silbach` (`3587887`), then retest `SMOOBU-UNITS-RATES`, `SMOOBU-PREVIEW`, and `NAV-1`. |
| SMOOBU-PREVIEW | FAIL | 6/10 | Smoobu Booking Tool preview renders and completes a working availability search. | Preview (`https://booking.smoobu.com/9A1947006`) renders the German search form (`Anreise`, `Abreise`, `Personen: 1`, `Suche`) cleanly with `0` initial console/network errors, and searches stay inline. Searching `10.02.27–14.02.27` or `10.04.27–14.04.27` returns `"Es wurden keine Apartments für den Zeitraum gefunden."` because nightly prices are unset (`SMOOBU-UNITS-RATES`). | Smoobu preview inspection (`23:19 CET`) | Retest once Smoobu rates and max occupancy are configured (`< 8/10` stays open). |
| SMOOBU-PROBE | PASS | 9/10 | `https://login.smoobu.com/de/booking-tool/iframe/1947006` returns usable embed HTML, not empty `html: ""`. | Returned `HTTP 200` (`502` bytes): `{"html":"...<iframe src=\"https://booking.smoobu.com/9A1947006\" id=\"booking-tool-iFrame-allApartments\" ...></iframe>...","success":true}`. Target `https://booking.smoobu.com/9A1947006` returned `HTTP 200` (`19,187` bytes of live booking widget HTML). | PowerShell HTTP probes (`22:37–22:40 CET`, exit `0`) | None. |
| SMOOBU-EMBED | PASS | 9/10 | Clicking `"Buchungsformular laden"` on `/buchen` renders the interactive Smoobu form inside the website without fallback timeout. | Confirmed live on Render `/buchen` in Firefox: form loads inline inside `/buchen`, date/person/search controls are interactive, and no 20s error banner occurs. Diagnostic timing on identical `BookingEmbed` code measured `1,108 ms` (Desktop `1280x800`) and `1,675 ms` (Mobile `375x812`), `1` iframe, `0` failed requests. | Operator Firefox session on Render (`23:12–23:17 CET`) + Playwright/Edge diagnostic | None for initial embed loading; re-verify result cards once Smoobu prices exist. |
| NAV-1 | FAIL | 7/10 | Desktop and `375px` mobile `/buchen`: layout/scrolling, date & guest selection, availability search, no full-site redirect to Smoobu. | Host page layout, scrolling, and containment pass on Desktop (`1280px`) and Mobile (`375px`, `docScrollWidth: 375`, no outer horizontal overflow); searching stays embedded on `/buchen` without redirecting to Smoobu. **Remains `< 8/10` (open) because:** (1) `Personen` only offers `1` and searches return `"Es wurden keine Apartments für den Zeitraum gefunden."` until Smoobu rates/capacities are configured; (2) inside Smoobu's cross-origin iframe at `375px` (`335px` inner frame width), Smoobu's own `85.5px` date inputs clip the final digit of the 2-digit year (`05.03.2`) and auto-opening the `Abreise` popover overflows horizontally inside the iframe (`x: 355px`; clicking `Abreise` directly positions within bounds at `x: 33px`). | Firefox on Render + Chromium `1280x800` & `375x812` inspection (`22:41–23:17 CET`) | Retest `NAV-1` on Render after Smoobu prices & guest capacities are entered. |
| HEALTH-POST | PASS | 8/10 | `/api/health` returns `HTTP 200 {"status":"ok"}` after checks; inspect logs for OOM/crashes/restarts without treating missing Free RAM graphs as proof. | After ~25 min of inactivity the Free service spun down as expected; wake-up probe returned `HTTP 200 {"status":"ok"}` (`26.3 s` after cold-start trigger, `23:05:28 CET`). Render Logs (`Last hour`, `Last 24 hours`, `Last 7 days`) show clean migrations, `Administrator already initialized. Existing accounts unchanged.` across repeat spin-ups, and **zero** OOM, exit `137`, or crash events. Paid memory/CPU graphs remain unavailable on Free tier (not counted as memory-headroom proof). | HTTP probe (`23:05:28 CET`, exit `0`) + Render Logs/Events | Keep monitoring during future media/booking tests; do not upgrade automatically. |

### Baseline B results — Local S3 Media Storage (`03452125e19488fc39bf8647b668faa77bd0efb5`, not deployed on Render)

| ID | Status | Score /10 | Expected | Observed | Evidence | Next action |
| --- | --- | --- | --- | --- | --- | --- |
| S3-BASELINE | PASS | 9/10 | Frozen install, typecheck, lint, unit tests, production build, and existing CMS/media integration tests pass with `MEDIA_STORAGE=local` and no S3 access. | All commands exited `0`: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` (`11/11`), `pnpm build`, and `pnpm test:cms` (`115/115` assertions on isolated PostgreSQL 17.4 with `MEDIA_STORAGE=local` and all `S3_*` variables unset). | Local CLI run (`22:50–22:53 CET`, exit `0`) | None. |
| S3-MIGRATION | PASS | 9/10 | Migration `20261203_170057_private_media_storage` succeeds on both a fresh DB and a DB pre-seeded with synthetic legacy records; existing media links and content survive. | Passed (`9/9` checks): (1) Fresh DB ran all 4 migrations cleanly (`media.prefix` default `'media'`, `media._objectkey` nullable). (2) Pre-S3 schema DB seeded with synthetic published apartment + gallery caption, `ueber-uns` page, and local WebP file migrated cleanly (`prefix='media'`, `_objectkey=NULL`); `/ferienwohnungen/legacy-test-apt`, `/ueber-uns`, and `/api/cms/media/file/legacy-photo.webp` rendered intact in `local` mode. Switching `MEDIA_STORAGE=s3` without copying files returned `HTTP 404` for the unmigrated local file, confirming local uploads are **not** auto-transferred. | Isolated PostgreSQL 17.4 `qa_s3_mig_fresh` & `qa_s3_mig_legacy` (`22:59 CET`, exit `0`) | Before enabling `MEDIA_STORAGE=s3` on any environment with existing local uploads, perform and verify an explicit file migration. |
| S3-CONFIG | PASS | 9/10 | Missing `MEDIA_STORAGE` defaults to `local`; invalid modes/incomplete S3 settings fail clearly without leaking secrets; HTTP endpoints allowed only on loopback; no silent fallback to local storage. | Passed (`46/46` checks): unset `MEDIA_STORAGE` resolved to `local`; invalid modes (`r2`, `Local`, `S3`, blank, untrimmed) threw `MEDIA_STORAGE must be local or s3.`; missing/blank/untrimmed `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` threw `Missing or invalid storage setting: <NAME>.` with zero canary secret leakage; non-loopback `http://` endpoints, path/query/credential URLs, and `S3_REGION=auto` without `S3_ENDPOINT` were rejected; `http://127.0.0.1`, `http://localhost`, `http://[::1]`, and `https://` origins succeeded. With incomplete S3 env at runtime, `payload migrate` exited non-zero, `/api/health` returned `HTTP 503`, `/api/cms/media` returned `HTTP 500`, and `0` files were written locally. | Unit + runtime/CLI config checks (`22:59 CET`, exit `0`) | None. |
| S3-UPLOAD | PASS | 9/10 | With `MEDIA_STORAGE=s3`, upload 1 owned test image, verify preview, alt text, rights note, persistence, apartment assignment, and private S3 object storage (`0` local files). | Passed via both multipart HTTP (`7/7` checks) and headless Edge `/admin` file chooser (`S3_BROWSER_UI_PASS`): 1 synthetic `1600x1200` PNG uploaded with alt & rights note (`approved=false`), stored in private loopback S3 bucket as `media/qa-owned-s3.webp` (`1600x1200`) and `media/qa-owned-s3-800x600.png` (`800x600` card derivative), `0` files in `MEDIA_DIR`, `/admin` thumbnail rendered (`naturalWidth > 0`), and draft apartment gallery assignment persisted across reload. *(Note: main file converts to `.webp` via `Media.upload.formatOptions`, while `imageSizes.card` retains source `.png` format unless per-size `formatOptions` is specified — non-blocking).* | Loopback SigV4 S3 + PostgreSQL 17.4 + Playwright/Edge (`22:59–23:01 CET`, exit `0`) | Optional note for Codex: add `formatOptions: { format: 'webp' }` on `imageSizes[0]` only if WebP thumbnails are desired for PNG uploads too. |
| S3-ACCESS | PASS | 9/10 | Unapproved image/preview blocked for guests; approved served via `/api/cms/media/file/...`; revoked blocked even on known URLs; no public bucket URLs or presigned redirects; `Cache-Control` includes `private, no-store`. | Passed (`11/11` checks): unapproved main & card returned `HTTP 403` to guests; direct unauthenticated S3 bucket URL returned `HTTP 403 AccessDenied`; after approval both `/api/cms/media/file/...` URLs returned `HTTP 200` (`Location: null`, no `302` redirect) with `Cache-Control: private, no-store`; rendered apartment HTML and `/api/cms/media/<id>` JSON exposed neither S3 endpoint/bucket nor `rightsNote`; revoking approval immediately returned `HTTP 403` on the exact previously known file URLs. | HTTP access-control suite (`22:59 CET`, exit `0`) | None. |
| S3-RESTART | PASS | 9/10 | Restart application process with zero local image copies while preserving DB and S3; image, preview, apartment assignment, and downloaded file checksums before/after restart match. | Passed (`5/5` checks): stopped Next.js server, deleted `MEDIA_DIR`, started new server process with a fresh empty `MEDIA_DIR` (`0` local files). Downloaded `/api/cms/media/file/...` bytes matched exact pre-restart SHA-256 checksums (`main`: `160115ef6e67dfeb0e740af932fbc690728fe11d849e460e185cf2e83b9aca4b`, `card`: `82c78686d2b10a758677ff3dcd1831395ffba9e0438522a3bd6519590b1094ad`), and `/ferienwohnungen/qa-s3-apt-test` rendered the gallery caption and image intact. | Process restart + SHA-256 comparison (`22:59 CET`, exit `0`) | None. |
| S3-FAILURE | PASS | 9/10 | Unreachable S3 store and invalid synthetic S3 credentials fail without false save success, silent local fallback, or secret leakage in responses/logs. | Passed (`9/9` checks): (1) Unreachable loopback port (`127.0.0.1:19876`) returned `HTTP 500` on upload, `0` DB rows saved, `0` files in `MEDIA_DIR`. (2) Invalid SigV4 secret key against live S3 server (`403 SignatureDoesNotMatch`) returned `HTTP 500` on upload, `0` DB rows saved, `0` S3 objects written, `0` local files written. Neither HTTP error bodies nor server stdout/stderr contained canary access/secret keys. | Fault-injection suite (`23:00 CET`, exit `0`) | None. |
| S3-CLEANUP | PASS | 9/10 | Referenced media deletion remains blocked; after detaching synthetic apartment reference, media deletion removes both DB record and S3 objects. | Passed (`6/6` checks): `DELETE /api/cms/media/<id>` while referenced by the test apartment returned `HTTP 400` (`"Das Bild wird noch verwendet..."`) and kept both S3 objects intact; after deleting the synthetic apartment, `DELETE /api/cms/media/<id>` returned `HTTP 200`, subsequent file fetch returned `HTTP 404`, and S3 bucket object list was empty (`0` remaining objects). | Cleanup verification (`23:00 CET`, exit `0`) | None. |
| R2-LIVE | BLOCKED | — | Verify real external Cloudflare R2 / S3 bucket, production backup/restore, and Render durable deployment. | No external R2/S3 account exists yet, and commit `03452125` is not deployed on Render. Local loopback S3 checks do not certify external R2 credentials, TLS/CORS/IAM bucket policy in Cloudflare, production backups, or Render runtime durability. | Scope boundary (`3 December 2026`) | Keep `BLOCKED` until operator approves/creates a private R2 bucket and authorizes staging/production rollout. |

### Summary of required follow-up actions

- **Codex (application code):** **No blocking code defect found** in either the Smoobu embed (`4bd93b4`) or the opt-in private S3 integration (`03452125`). *(Optional minor polish only if desired: `Media.upload.imageSizes[0]` currently keeps PNG format for `card` thumbnails when a PNG is uploaded, whereas main images convert to WebP).* Do **not** deploy `03452125` to Render with `MEDIA_STORAGE=s3` until an external private S3/R2 bucket is provisioned, and note that existing local uploads are never auto-migrated to S3.
- **Operator / Client in Smoobu (Account `1947006`):** Configure approved nightly prices (`Basispreis` / seasonal rates under *Preisgestaltung*) and actual `Max. Anzahl an Personen` (under *Buchungssystem → Einstellungen für Unterkünfte*) for `Neuastenberg` (`3587886`) and `Silbach` (`3587887`).
- **Retests required afterwards:** Re-run `SMOOBU-UNITS-RATES`, `SMOOBU-PREVIEW`, and `NAV-1` on `https://rf-sauerland-form-test-cjwe.onrender.com/buchen` (Desktop + `375px`), plus `R2-LIVE` once an external R2 bucket is provisioned.

---

## Historical blocker — Smoobu trial expired (3 December 2026, 17:21–17:39 CET, superseded above)

**Root cause of NAV-1 identified: the Smoobu account 1947006 has no active subscription. Its free trial has ended and every Smoobu feature, including the Booking system, is locked.** The website application is not the cause. No code change can restore the form; the client must decide on a Smoobu subscription.

- Session: 3 December 2026, 17:21–17:33 CET. Antigravity built-in browser (Chromium-based), desktop. Operator logged into Smoobu personally; no credentials were seen or recorded.
- Tested application: not re-tested. Last deployed application remains `4bd93b4ba76b180dcdbb03066326b80aead6d06f` / `dep-dc899859fdbs73b24log`. No website test run was started, because Smoobu still serves an empty form.
- Read-only inspection: no setting, price, plan, payment term or subscription was changed. No plan was selected and no payment data was opened.
- The operator confirmed that the client only used a Smoobu trial and never purchased a subscription.

| ID | Status | Score /10 | Expected | Observed | Evidence | Next action |
| --- | --- | --- | --- | --- | --- | --- |
| SMOOBU-ACCOUNT | FAIL | 2/10 | Account 1947006 is active; Core functions > Booking system is reachable. | After login Smoobu redirects to `/de/billing/new-plans?useProfessionalFunction=true` with the banner "Deine kostenlose Testphase ist vorbei. Upgrade auf Professional, um das volle Potenzial von Smoobu nutzen." Every menu item except My account/Help is disabled and labelled "Nur für Professional-Konten" (including Unterkünfte, Preisgestaltung, Buchungssystem, API-Schlüssel). `/de/booking-tool` and `/de/cockpit` also redirect to the plans page. No active subscription and no remaining trial days are shown. | Screenshot of the plans page with the trial banner (kept locally, not committed); "Mein Konto" shows user ID 1947006. | Client decides on and purchases a Smoobu plan (see the options below). Operator approval required; agents never purchase. |
| SMOOBU-BOOKING-ENABLED | BLOCKED | — | Booking system is enabled. | Cannot be inspected: menu disabled, route redirects to billing. | As above | Re-check after the subscription is active. |
| SMOOBU-PREVIEW | BLOCKED | — | Smoobu preview renders a form. | Not reachable. | As above | Re-check after the subscription is active. |
| SMOOBU-UNITS-RATES | BLOCKED | — | Units and nightly prices are configured. | Unterkünfte and Preisgestaltung are locked. | As above | Re-check after the subscription is active; do not invent rates. |
| SMOOBU-EMBED | BLOCKED | — | Current public embed code matches `https://login.smoobu.com/de/booking-tool/iframe/1947006`; "Ergebnisse in einem neuen Browser-Tab öffnen" is disabled. | The integration page is not reachable. The repository still uses the URL above and script `https://login.smoobu.com/js/Settings/BookingToolIframe.js` (`src/lib/booking-embed.ts`, `src/components/booking-embed.tsx`). | Source review | Compare after activation. Send a changed embed code to Codex only if it differs. |
| SMOOBU-PROBE | FAIL (provider) | — | Iframe endpoint returns form HTML. | `GET https://login.smoobu.com/de/booking-tool/iframe/1947006` → HTTP 200, body `{"html":"","success":true}` at 17:27:23 CET and again at 17:39 CET from a second network. Same result as on 2–3 December. Consistent with the locked account. | PowerShell `Invoke-WebRequest` and `curl.exe`, exit code 0 | Repeat once after activation, before NAV-1. |
| HEALTH-PRE (university WLAN) | BLOCKED | — | `/api/health` → 200 `{"status":"ok"}`. | At 17:27–17:33 CET the TCP connection to the Render edge on port 443 timed out from the operator's university WLAN (curl code `000` after about 21 s; browser `net::ERR_CONNECTION_TIMED_OUT`; `dashboard.render.com` also timed out). The operator confirmed that this network blocks Render. This is a local network restriction, not a service failure. | `curl.exe -v` (connect timed out), exit code 1 | Superseded by the next row. |
| HEALTH-PRE (other network) | PASS | 8/10 | Health 200; unauthenticated site/admin 401; no crash/OOM. | The first request at 17:37:04 CET woke the sleeping free instance and hit the 120 s client timeout (curl `000`). Render logs show the cold start ran from 17:37:58 to 17:39:21 CET: migrations, then "Administrator already initialized. Existing accounts unchanged.", then Next.js 16.4.6 "Ready", listening on port 10000. So the wake-up took about 2 min 17 s. Afterwards `/api/health` returned 200 `{"status":"ok"}` three times (0.20–0.25 s). `/` and `/admin` returned 401 with `WWW-Authenticate: Basic realm="Website-Vorschau"`. Service status "Live", live deploy `dep-dc899859fdbs73b24log` / `4bd93b4`, Free plan (512 MB, 0.15 CPU), Frankfurt. The Events tab shows only the deploys of 1–2 December; there are no `server failed`, restart, suspension or OOM events, and the logs for 17:35–17:42 CET contain no errors/OOM/`Killed`. Memory metrics are only available on paid plans. | `curl.exe` (exit code 0); Render Events/Logs (read-only) | Cold start is expected on the free plan: it delays the first request by more than 2 minutes, which an always-on paid instance would avoid. Do not add keep-alive traffic. |

Runtime observations (read-only, 3 December 2026) and Codex source review:

- An earlier instance (`cxpsc`) became ready at 16:56:16 CET and logged `[ELIFECYCLE] Command failed.` at 17:13:39 CET. That is about 17 minutes later, which matches the free-plan inactivity spin-down. No matching `server failed` event exists.
- **Codex source review (`scripts/start-host.mjs`):** `scripts/start-host.mjs` already forwards `SIGTERM` (and `SIGINT`) to the child web server (`server.kill(signal)`) and treats a `SIGTERM`-induced exit with `code === null` as exit code `0` (`code ?? (signal === 'SIGTERM' ? 0 : 1)`). The cause of the `ELIFECYCLE` message remains unconfirmed because this was strictly a source-code inspection and not a live shutdown test.
- **Decision:** No confirmed blocking application defect is currently established; therefore no code fix or new deployment is warranted. Existing test results and scores remain unchanged.
- Every start runs `payload migrate` (about 48 s on 0.15 CPU) before Next.js starts. This is the main part of the cold-start delay.
- Free database `rf-sauerland-form-test-db-cjwe`: available, PostgreSQL 17, 6.81 % of 1 GB used, **expires 31 December 2026** (Render deletes it unless upgraded). Export any required test evidence before that date.

### Smoobu plan options shown on 3 December 2026 (for the client's decision)

Prices exactly as displayed on the plans page, "price for 2 units". VAT treatment was not shown and must be confirmed with Smoobu before purchase. No plan was selected.

| Plan | Monthly | Annual (per month / total) | Booking fee | Note shown |
| --- | --- | --- | --- | --- |
| Professional Flex (Beta) | €41.00 | €36.90 / €442.80 | 0.9 % per booking | "BETA - Kontaktiere uns" |
| Professional Pre-paid | €47.00 | €42.30 / €507.60 | 0 % | Marked most popular; lists "Buchungssystem (inkl. Stripe & Paypal)" |
| Teams Pro + | €67.00 | €60.30 / €723.60 | 0 % | — |

A two-year billing option with a 20 % discount was also shown. This Smoobu fee is separate from the Render hosting costs and must be included in the client's monthly budget.

## Supplied QA evidence (session of 2–3 December 2026)

Source: Antigravity plus operator Firefox session, 2 December 23:10–3 December 01:04 CET. Windows desktop and 375px responsive viewport; admin and private guest contexts.
URL: https://rf-sauerland-form-test-cjwe.onrender.com
Application: 4bd93b4ba76b180dcdbb03066326b80aead6d06f
Render deploy: dep-dc899859fdbs73b24log

| ID | Status | Score | Observed result |
| --- | --- | --- | --- |
| HEALTH-AUTH | PASS | 9/10 | Health 200 throughout; unauthenticated admin 401; no observed crash/OOM. |
| ADMIN-LOGIN | PASS | 9/10 | Normal Payload login succeeds; first-account screen absent. |
| IMG-1 | PASS | 8/10 | One 736x920 JPEG (135 KB): draft upload, preview, alt/rights, assignment and reload succeed; draft remains private. |
| FAQ-1 | PASS | 9/10 | Draft topic hidden from guests. |
| FAQ-2 | PASS | 9/10 | Published booking/payment topic appears only on its selected page. |
| FAQ-3 | PASS | 9/10 | Edit, question deletion, unpublish and topic deletion reflected after reload. |
| APT-1 | PASS | 9/10 | Published apartment and guest-count/WLAN filtering work; unapproved image hidden. |
| IMG-2 | PASS | 9/10 | Approved image and caption visible; revoking approval hides it after reload. |
| PAGE-1 | PASS | 9/10 | About-page draft/publish/edit visibility works. |
| NAV-1 | FAIL | 6/10 | Other navigation/layout checks pass; Smoobu returns empty form HTML and booking cannot load. Root cause confirmed on 3 December 17:27 CET: expired Smoobu trial (see current blocker above). Not retested; score unchanged. |
| CLEAN-1 | PASS | 9/10 | Referenced-image deletion blocked with 400 in both admin views; cleanup succeeds after references are removed. |
| MULTI-IMG | BLOCKED | — | Not run under the agreed single-image scope; multiple upload/sorting not established. |
| MAIL-SMOOBU-TX | BLOCKED | — | CONTACT_ENABLED=false; delivery, checkout, payment and confirmation not tested. |

This verifies one small upload and reload within the observed running instance, not persistent media across restarts or general memory headroom. Free staging storage and production durability remain separate gates.

## NAV-1 diagnosis and decision

The supplied provider probe returned HTTP 200 with {"html":"","success":true} at https://login.smoobu.com/de/booking-tool/iframe/1947006, also for the English variant and with Referer.

Codex source review found the configured account URL matches 1947006. BookingEmbed initializes the official provider script after consent, watches for an iframe and shows the reported fallback after 20 seconds. The empty provider response explains the missing iframe. ~~The underlying account/configuration cause is unconfirmed; expiry, disabled booking or missing priced units are hypotheses.~~ **Superseded on 3 December 2026:** the cause is confirmed as the expired Smoobu trial (see current blocker). Whether booking is enabled and units/prices are configured cannot be checked until the account is active.

No application code, timeout, credentials or Render settings changed for this checkpoint. No new tests were run by Codex. The ten reported passes are accepted as external QA evidence; NAV-1 remains 6/10. Shortening the timer would not restore a missing provider form.

## Next steps (updated 3 December 2026)

Steps 1–4 of the earlier SMOOBU-CONFIG handoff were executed on 3 December. They stopped at the account lock: steps 1–3 are BLOCKED and step 4 identified the missing prerequisite as an active Smoobu subscription. No Smoobu support ticket is needed for this cause. Repeated website retries and re-runs of already passing checks are paused until subscription activation is confirmed.

1. **Client/operator:** decide on and purchase a Smoobu plan, then confirm activation. Agents never purchase.
2. **Antigravity, only after confirmed subscription activation:** run `SMOOBU-ACCOUNT`, `SMOOBU-BOOKING-ENABLED`, `SMOOBU-PREVIEW`, `SMOOBU-UNITS-RATES`, `SMOOBU-EMBED`, and `SMOOBU-PROBE` (read-only: enabled state, preview, selected units, configured prices/payment setup, account banners, current public embed code, `"Ergebnisse in einem neuen Browser-Tab öffnen"` disabled, and one iframe endpoint probe).
3. **Codex:** only if the public embed code differs from the repository URL, implement the new snippet. Otherwise no code change or deployment is needed.
4. **Antigravity:** from a network that can reach Render (the operator's university WLAN cannot; another network worked on 3 December), check `/api/health` before (`HEALTH-PRE`), allow more than 2 minutes for a cold start, then retest `NAV-1` on `/buchen` on desktop and at `375px` (loads after button click, exactly one usable iframe, date/guest/search controls work, results stay embedded, no horizontal overflow or relevant console/network errors), and check `/api/health` again afterwards (`HEALTH-POST`). Report any crash/OOM immediately. Do not submit a booking or payment, and do not repeat already passing checks.

## Earlier handoff: SMOOBU-CONFIG, then NAV-1 only (historical, executed 3 December)

1. With the operator's private Smoobu session, inspect account 1947006 under Core functions > Booking system. Record whether it is enabled and whether its Preview renders a form. No password reset or credentials in reports.
2. Inspect existing accommodation selection, configured prices and payment setup, and any visible account-status restriction. Do not invent rates, enable paid services or change booking/payment policies.
3. Under Integrate into website, compare the current public embed code/account URL with the URL above. Check that opening search results in a new tab is disabled. Return a changed public embed snippet to Codex for implementation; do not edit the application.
4. If the provider preview or response remains empty, report the exact missing setting or sanitized provider error. Stop repeated website retries. Prepare a Smoobu support-ticket draft if needed; do not send it without the operator's instruction.
5. Once the provider supplies a working form, retest /buchen on desktop and at 375px: load on button click, exactly one usable iframe, search/date/guest controls, results remain embedded, no horizontal overflow or console/network errors. Do not submit a booking or payment.
6. Confirm /api/health before/after and inspect runtime logs for restart/OOM. Do not upgrade to obtain paid graphs.
7. Return Markdown in the Antigravity chat for the operator to forward: URL, deployed commit, CET timestamp, browser/viewport; then ID | PASS/FAIL/BLOCKED | Score /10 | Expected | Observed | Evidence | Next action. Failures need minimal reproduction and sanitized HTTP/console evidence. Not-run dependent tests stay BLOCKED without scores.

Do not rerun the ten passing checks unless a subsequent implementation change affects them. Real mail, full booking/payment/QR confirmation, multi-image behavior, approved content and production persistence remain separate work.

## Official configuration references

- https://support.smoobu.com/hc/de/articles/360010836700-Wie-baue-ich-das-Buchungssystem-in-meine-Webseite-ein
- https://support.smoobu.com/hc/de/articles/38213700717586-Das-Buchungsformular-oder-der-BUCHEN-Button-auf-meiner-Webseite-funktioniert-nicht
