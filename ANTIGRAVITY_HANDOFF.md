# Antigravity QA handoff

## Current handoff | 18 December 2026

Design Apartments Winterberg. Developer: Amir. Target: 23 December. Read the [December review](REVIEW_2026-12-18.md) and [current tasks](TASKS.md) before resuming. Local tests passed. The GitHub integration could read the repository but rejected writes. Protected staging last reported `866b014`. Leave Render read-only.

### Transfer the cumulative candidate once

- Work only on `tannaz-sh/Vacation-Apartment-Booking-Website`, branch `review/quality-gate`. Use an authenticated fresh checkout of that branch. Expected base: `3206e0935f89c42a892bd49176f06c6e4d328fc5`. The package replaces previous patches. Do not stack them, push reconstructed history or overwrite other work.
- Check `git status --porcelain` is empty and `git rev-parse HEAD` matches the base. If the branch has moved, inspect the diff and reconcile before repeating affected tests. If the target tree is already present, skip applying the patch.
- With `Winterberg-Review.patch` in the parent directory, run `git apply --check --whitespace=error-all ../Winterberg-Review.patch`, `git apply --index --whitespace=error-all ../Winterberg-Review.patch` and `git diff --cached --check`. Compare `git write-tree` with the target in the accompanying project report. Stop on errors or any mismatch.
- For the verified tree, commit with an English message and push `git push origin HEAD:refs/heads/review/quality-gate`. No force, no `main`, no deployment. Verify the remote SHA and inspect its Quality jobs. The optional browser jobs only run on manual dispatch with the browser input. Record the SHA, run link, actual checks and failures in the handover.
- Use only synthetic listings and intercepted provider and mail traffic. No live Smoobu tests, external messages, charges or reply troubleshooting. Finn owns both real listings, image uploads and booking settings. Train him on the admin screens. Request only the two approved legal texts for integration. No separate request for apartment descriptions or media.

## Prior evidence

The following records describe earlier configurations. Treat any pending live provider steps in them as operator references only.

## Low-value checkout follow-up — 17 December 2026

Both EUR 2.00 direct test stays are cancelled. The Silbach invoice booking involved no transfer. For Neuastenberg, PayPal issued a receipt and Smoobu showed paid with zero outstanding. Availability and voucher cleanup passed on both units. Do not repeat these transactions. The recipient reported EUR 1.55 credited. The EUR 0.45 difference is unitemized and any refund remains unverified. After these checkouts, the operator approved immediate guest confirmations for new website bookings on both test units. Smoobu showed **Buchung → Sofort senden** after reload. Keep the approved setting. No other portal is included. The bank transfer test is SKIPPED by request and unscored. Before launch verify the final booking email and separate transfer instructions. Never infer payment from a booking total or send a second payment request to a paid guest. See [QA status](QA_STATUS.md) and [evidence](TEST_PLAN.md).

## Booking.com and direct payments — 17 December 2026

- Codex verified three options on both Smoobu guest forms. Invoice was selected, PayPal and pay on arrival were available. This initial check preceded the paid test above. See [QA status](QA_STATUS.md).
- Booking.com still offered “Verbinden” in Smoobu. Both known IDs belong to the test setup. Leave them unmapped until production identity is confirmed. Obtain the operator's listing, calendar, rate and payment details and follow the [opening checklist](DEPLOYMENT.md) and [sync test](TEST_PLAN.md). No portal changes or reservations were authorized by this check.

## Focused QA handoff — 16 December 2026

- Codex is covering tests while the operator is mobile. Resume operator-led manual checks when the operator confirms the connection is restored. The person executing the work records the evidence.
- **Direct display PASS (8/10), live widget on loopback and general Render booking PASS (9/10 each).** On 16 December both units passed the [price sequence](TEST_PLAN.md) on Render `/buchen` at 1280 × 720 and 390 × 844. The [German reset label](ADMIN_GUIDE.md#german-reset-link-in-embedded-offers) explains that the existing × starts a new search across all units and resets dates and guest count. Use **Suche** to retain the selected unit when changing dates. The earlier Smoobu price rule is intact. Invoice and pay on arrival selection worked locally. Actual payment processing remains untested.
- **Hosted CMS detail entry BLOCKED.** The apartment list showed the preparation notice. Once both approved listings are published, start from each detail page. Verify the initial unit filter, the host heading after a general reset and the price sequence with the final dates and rates. Do not publish fixtures, book, charge, send or change settings based on this handoff. Confirm Finn's preferred methods before live payment tests.

## Shared working agreement (updated 16 December 2026)

**Both agents document their own work.** This supersedes older assignments of exclusive documentation responsibility. Whoever performs a test, investigates an issue, fixes a defect or changes a setting must update the relevant files on GitHub in the same work session. Verify the saved branch and report the commit. If saving fails, identify the unsaved work explicitly.

- **Antigravity** normally handles frontend, backend, integration and acceptance tests. It records reproducible evidence and does not change application code or deployment configuration independently.
- **Codex** handles development, fixes, authorized deployments and focused test assignments. When the operator requests temporary QA coverage, Codex runs the agreed checks and records them directly.
- Record scope, date, actual observations, score where applicable, cleanup, blockers and next steps in [QA_STATUS.md](QA_STATUS.md) and [TEST_PLAN.md](TEST_PLAN.md). Keep [TASKS.md](TASKS.md), [DEPLOYMENT.md](DEPLOYMENT.md) and [ADMIN_GUIDE.md](ADMIN_GUIDE.md) aligned when affected. Omit guest identifiers, private links and credentials.
- **Smoobu handoff, 15 December 2026.** The revised confirmation passed for one test unit. The reservation was cancelled, availability returned and both test units are back on manual sending. That approval is spent. The 17 December approval supersedes that manual setting. Verify both real mappings, rates, map pins and operator acceptance of the personal link before release. Any future live booking, guest communication or payment test needs its own agreed scope.
- No direct connection exists between Antigravity and Codex; the operator forwards prompts and sanitized handoffs between them.
- Only use `tannaz-sh/Vacation-Apartment-Booking-Website`, review branch `review/quality-gate` (GitHub operator `pashmak2233`). Never write to Thirtyfold, push to the default branch, deploy production, or purchase/upgrade paid services.
- Complete one item, retain evidence, fix and retest failures, then move on. Score observed checks from 1 to 10 (only after actually executed checks). A score below 8 stays open. Do not assign a score to `BLOCKED` or unexecuted work, and never hide a defect behind an average.
- Use synthetic records and one owned test image. Do not create real bookings, charges, guest messages, real guest accounts, or unapproved customer content.
- Smoobu remains the source of booking, availability, pricing, payments, and confirmations. Do not add a competing checkout or independent guest database.

## Bootstrap correction — 2 December 2026 (historical checkpoint; verified resolved on 3 December)

Antigravity reported the first-account screen after successful Basic Auth on
1 December at 23:32 CET. This confirms ADMIN-LOGIN failed (4/10); IMG-1 and later
checks were not run. No account was created via that screen and no credentials
were reset. Render returned no initial-hook events or bootstrap output. Its
Blueprint reference documents the hook generally, but available evidence does
not establish why Render omitted it or prove a Free-specific cause.

The fix moves initialization into `start:host` for `STAGING_MODE=true`, after
migrations and before Next.js. The existing private `BOOTSTRAP_ADMIN_*` values
are used only if the admin table is empty. A PostgreSQL advisory lock serializes
concurrent starts. Existing accounts/passwords are never updated or replaced;
removing bootstrap variables after initialization remains supported. A failed
bootstrap stops startup. Do not use the first-account UI or reset passwords.

Local verification: 16 new real PostgreSQL/CLI checks passed, including missing
and weak credentials, failure propagation, concurrent creation, repeat starts,
unchanged credentials, and actual password authentication. The previous 99
backend checks also passed; typecheck, lint and build passed. Local fix: 9/10.
Render rollout and normal browser login must be verified separately.

After the corrected deploy, look for `Administrator created. Bootstrap
authentication verified.` **before** Next.js starts. Subsequent starts log
`Administrator already initialized. Existing accounts unchanged.` Log in with
the existing Render-generated bootstrap credentials, then continue IMG-1.
This procedure supersedes the initial-hook instructions below; older deployment
IDs and measurements are historical. The test URL and secret locations stay the
same. Free dashboard graphs may be unavailable; this does not justify an upgrade.

## Historical working agreement (superseded on 3 December 2026 — see top of file)

- Previously, Codex handled regression checks and GitHub documentation; under the updated agreement above, Antigravity owns all testing and GitHub documentation while Codex owns development, fixes, deployments, and test assignments.

## Verified baseline and open work

- Source requested for the initial Render deployment:
  `8032b0eaecbe947029d981d0a03877f2701d4aa4`.
- GitHub Quality run `46561283463`, job `142349108059`, passed for the preceding
  application revision: install, typecheck, lint, build, 11 unit tests and 99
  backend assertions. The subsequent commit added deployment configuration/docs.
  Optional browser suites were skipped; backend success is not UI acceptance.
- Backend multipart image upload/assignment checks: 9/10. The admin file chooser,
  preview, save and reopen flow remains open. A separately prepared local UI-test
  branch was not browser-verified and is not included in the deployed revision.
- Provider mail delivery, approved content/legal texts, Smoobu guest journey and
  confirmation/QR behavior, authorized payment tests, durable storage and actual
  provider backup/restore remain separate release gates.

## Render deployment checkpoint

- Workspace: `tea-dc29knd6e07s73b6g760` (My Workspace).
- Blueprint: `exs-dc7dic97lnhs73balt2g`, file `render.test.yaml`.
- Approved sync: `exe-dc7did17lnhs73balulg`.
- Dashboard: https://dashboard.render.com/blueprint/exs-dc7dic97lnhs73balt2g/sync/exe-dc7did17lnhs73balulg
## Verified Render rollout — 2 December 2026

This checkpoint supersedes the older deployment/bootstrap status below.

- Deployed application: `4bd93b4ba76b180dcdbb03066326b80aead6d06f` on `review/quality-gate`.
- GitHub Quality run `46939640996`, job `143670406404`: SUCCESS. Typecheck, lint, build, 11 unit tests and 115 integration checks (16 bootstrap + 99 existing) passed. Browser suites were intentionally skipped.
- Render deploy `dep-dc899859fdbs73b24log`: LIVE at 22:01:30 UTC (23:01:30 CET).
- Runtime at 22:01:20 UTC: `Administrator created. Bootstrap authentication verified.` Next.js started afterwards and was ready at 22:01:22 UTC.
- HTTP probes at 22:02:08–22:02:13 UTC: `/api/health` returned 200 with `{"status":"ok"}`; `/admin` and `/` returned 401 with the Basic challenge when unauthenticated.
- No `server_failed` event was reported during this rollout. This does not verify memory headroom during image processing.
- Bootstrap/server gate: PASS, 9/10. Real PostgreSQL/CLI tests also verified repeated and concurrent starts without changing existing credentials. A restart of this Render instance and browser login remain separate acceptance checks.
- ADMIN-LOGIN browser retest and IMG-1: NOT RUN by Codex. Antigravity can now retest the regular login at https://rf-sauerland-form-test-cjwe.onrender.com/admin and, if successful, continue the single-image procedure below.
- Use the existing private Render `STAGING_ACCESS_*` and `BOOTSTRAP_ADMIN_*` credentials. No password was read, published or reset. Do not create an account through the first-account screen.
- Resource plans remain free in Frankfurt. No production deployment, paid upgrade, booking, payment or guest email was performed.

- Region: Frankfurt. Requested plans: free Node web service (512 MB) and free
  PostgreSQL 17. Auto-sync and auto-deploy are disabled.
- The operator authorized applying this exact free test plan on 1 December.
  Both resources were created. PostgreSQL is available and the final initial
  deploy `dep-dc7k2d9gpsas73f6k090` reached `live` at 21:56:08 UTC.
  The Blueprint queued two deployments of the same commit; both succeeded.
  A subsequent read-only Blueprint plan returned `no_changes`.
- Database: `dpg-dc7k1np7lnhs73c0m46g-a`, name
  `rf-sauerland-form-test-db-cjwe`, private-network-only connections.
- Database expiry reported by Render: 31 December 2026, 21:49:20 UTC
  (22:49:20 Europe/Berlin). Export required test evidence before expiry.
- Web service: `srv-dc7k2cp7lnhs73c0o7ng`, name `rf-sauerland-form-test-cjwe`.
- Service dashboard: https://dashboard.render.com/web/srv-dc7k2cp7lnhs73c0o7ng
- Allocated test URL: https://rf-sauerland-form-test-cjwe.onrender.com
- Admin URL: https://rf-sauerland-form-test-cjwe.onrender.com/admin
- HTTP probes passed: `/api/health` returned 200 / `{"status":"ok"}`;
  unauthenticated `/` and `/admin` returned 401 with the Basic challenge.
  Runtime logs confirm migrations completed and Next.js listens on port 10000.
- Observed startup memory samples reached 258,154,500 bytes (about 246 MiB) out
  of 512 MiB. No `server_failed` event was reported in this startup window.
  This is not a measurement of admin/image processing load. A single lifecycle
  exit message occurred during the first instance's replacement; the final
  deployment succeeded. Diagnose new crashes using their instance and event.
- Deployment/readiness/access gate: **8/10** for this limited verified scope.
  **Admin bootstrap/login remains 6/10, open:** no initial-hook completion event
  or `Administrator created` log was returned. Passwords have not been read and
  no signed-in test was performed. The private database correctly rejects the
  connector's external SQL query; its network isolation was not weakened.
- **Antigravity must verify admin login before image acceptance.** If the
  bootstrap is missing or login fails, return that precise blocker to Codex;
  do not declare upload failure or reset/create an admin through a workaround.

Free services can sleep, and uploaded files are ephemeral: restart, redeploy or
sleep can remove them. This phase proves the form within the same running
instance, not permanent storage. Do not add keep-alive traffic to evade free
limits. A prior paid workspace subscription, if present, is separate from these
free resources; it has not been changed. Build/bandwidth allowances still apply.

## Secure access (operator action)

In Render, open the test **Web Service > Environment**. The operator retrieves
the following privately, using their password manager or secure local session:

| Access layer | Username variable | Password variable |
| --- | --- | --- |
| Browser Basic Auth | `STAGING_ACCESS_USER` (review) | `STAGING_ACCESS_PASSWORD` |
| Payload `/admin` | `BOOTSTRAP_ADMIN_EMAIL` (review@example.test) | `BOOTSTRAP_ADMIN_PASSWORD` |

These are different logins. Do not put secrets in Git, chat, shell history,
screenshots, reports, URLs or exported HAR files. Use secure interactive credential
entry; do not ask a language model to read Render secret values.

Before testing, verify the migration finished, `/api/health` is HTTP 200 with
`{"status":"ok"}`, unauthenticated site/admin access is HTTP 401, and the initial
startup bootstrap completed with `Administrator created` (no password output).
The first three checks have passed; bootstrap/login remains open as noted above.
Once bootstrap and login are confirmed, the operator saves the admin credentials privately and removes both
`BOOTSTRAP_ADMIN_*` environment variables. Removing them does not delete the
database admin. Keep staging protection and `PAYLOAD_SECRET`; do not rerun
bootstrap, reset an existing admin, or use the first-admin screen as a workaround.
Coordinate any resulting deploy/restart before uploading the test image.

## First acceptance: exactly one image

1. Authenticate through Basic Auth, open `/admin`, and sign into Payload. Open
   DevTools Console and Network. Use a second, non-admin browser context for
   guest visibility checks; it still needs Basic Auth for this private preview.
2. Under **Ferienwohnungen**, create a record named `QA image test <timestamp>`.
   Use slug `qa-image-<timestamp>`, a synthetic description, capacity 2, bedrooms
   1, and order 0. Leave Smoobu ID empty. Save as a draft.
3. Under **Bildergalerie**, add one row. In **Bild**, create a new media record.
   Select exactly one owned PNG or JPEG, ideally at least 1200 x 900 pixels and
   at most 25 MiB. Record its dimensions and file size, not private file paths.
4. Confirm file selection/preview works. Enter **Bildbeschreibung
   (Alternativtext)** and **Interner Nachweis der Nutzungsrechte**. Leave the
   publication approval unchecked. Save the media and select it for the gallery.
5. Save the apartment draft. Navigate away, reopen it and reload the page.
   The same image/reference and thumbnail must still load, without a second
   upload. The guest context must not see the draft or unapproved image.
6. Record PASS/FAIL, score, timestamps, browser/viewport, sanitized evidence and
   relevant request statuses. Stop and report reproducible errors before moving
   to later tests. One successful image does not verify simultaneous multi-upload
   or the ordering of multiple distinct images.

Expected: no `Failed to fetch`, stuck spinner, failed save or missing thumbnail;
the media upload/save requests under `/api/cms/media` and apartment save under
`/api/cms/apartments` succeed (2xx), and reloaded persisted data matches the form.

## Next acceptance items (MANUAL_ACCEPTANCE.md)

Run these in order after the image flow passes. Reuse the same image.

| ID | Action | Required result |
| --- | --- | --- |
| FAQ-1 | Create a support topic with question/answer; save a draft. | Guest context cannot see it. |
| FAQ-2 | Publish for the booking page with a section label; open `/buchen` and `/kontakt`. | Floating support opens; topic appears on booking but not contact; section label and answer match. The general `/faq` page may aggregate published topics. |
| FAQ-3 | Edit questions/answers and order; remove a question, unpublish and delete the test topic. | Each change persists after reload; hidden/deleted content disappears. |
| APT-1 | Add amenities to the synthetic apartment and publish it. | `/ferienwohnungen/<slug>` works; capacity/amenity filters behave correctly. |
| IMG-2 | Approve the same image; reload the guest detail page. Revoke approval and reload. | Approved image and alt/caption appear; revoked image is no longer accessible to guests. |
| PAGE-1 | If no existing About page is present, draft, publish and edit a synthetic About page. | Draft private; published changes visible at `/ueber-uns`. Preserve existing content. |
| NAV-1 | Open `/`, `/ferienwohnungen`, `/buchen`, `/faq`, `/kontakt` in desktop and narrow/mobile viewport. | Navigation, layout, embedded booking area and support button usable; no accidental booking. |
| CLEAN-1 | Try deleting the still-referenced test image, then detach it and delete only your synthetic records. | Referenced deletion blocked; cleanup succeeds after detaching; content disappears. |

Multiple-image order remains explicitly untested in this one-upload session.
`CONTACT_ENABLED=false` means real contact email delivery is intentionally blocked;
do not report inbox delivery as passed. Production copy, legal approval, Smoobu
payment/confirmation and QR checks need separate agreed inputs/test procedures.

## Diagnostics and report format

- Note the exact reproduction, expected/actual result, timestamp with timezone,
  deployed commit, browser and viewport. Retain sanitized screenshots.
- For failed requests record method, pathname, status and sanitized response.
  Remove Authorization, Cookies, Set-Cookie, tokens, passwords and guest details.
  Do not attach raw HAR or unrestricted logs.
- Check Render **Events / Logs / Metrics** around each failure: memory use and
  limit, CPU, health-check failures, deploy/restart events, OOM or exit 137, 5xx
  and timeouts. Initial cold-start delay is different from a failed save.
- If 512 MB is exhausted or the process crashes, report immediately and pause.
  Never switch to a paid plan automatically. Keep the instance stable throughout
  the one-image test; an ephemeral-file loss after sleep is not durable-storage
  success or proof of a form bug.
- Return one row per check: `ID | PASS/FAIL/BLOCKED | score 1-10 or not run |
  expected | observed | evidence | next action`. A fix requires a targeted retest.
  Send the report back through Amir or commit a sanitized report only to the
  authorized review branch when Git access is available.

## Production planning gate (after acceptance, before purchase)

Prepare an explicit recommendation and current, itemized quote before any paid
provisioning. Initial content: **2 apartments, 7-10 images each (14-20 total)**;
allow growth without overprovisioning. Stack: TypeScript, Next.js 16, React 19,
Payload CMS, PostgreSQL 16+, own HTML/CSS and embedded Smoobu booking engine.

Compare Hobby workspace plus the smallest **measured stable** paid web instance,
managed PostgreSQL with daily backups and no 30-day expiry, and durable image
storage. **4 December 2026 update (`DECISIONS.md`):** Website, PostgreSQL, and
durable image storage are planned to remain on **Render** using a **Render
Persistent Disk** (`MEDIA_STORAGE=local`, `MEDIA_DIR` mounted outside `public/`)
within a later target budget of approximately **50–60 EUR/month**. External
Cloudflare R2 (`R2-LIVE`) is **superseded / not selected** (not `PASS`), while
the optional `MEDIA_STORAGE=s3` code stays unchanged in the repository. Stay on
the free Render tier now; any paid provisioning requires a concrete itemized
cost breakdown and explicit operator approval first, followed by
`RENDER-DISK-PERSISTENCE` and `RENDER-BACKUP-RESTORE` verification. No sleeping
production service; TLS, private environment secrets and migrations must be supported.
Verify actual webhook requirements rather than assuming an iframe provides them.

Break out workspace, compute, DB compute/storage, backup retention/restore,
object storage/API requests, transfer/egress, build quotas and email costs. State
currency, VAT/exchange-rate assumptions and overage limits. Include Smoobu/domain
fees separately if applicable. Confirm the already-purchased workspace plan to
avoid double payment; do not downgrade it automatically. R2 is not yet configured
or part of this test deployment. Test asset access control, image variants and
restore before declaring any storage integration production-ready. Obtain the
operator's approval of the concrete total before booking or changing paid plans.

Verified account facts for cost planning (read-only checks by Antigravity):

- Render, 1 December 2026: workspace `tea-dc29knd6e07s73b6g760` was on the **Hobby** plan ($0/month), with no card on file, no pending charges and a $0.00 November invoice. No paid Render workspace subscription existed at that time, so no double payment needs to be avoided.
- Smoobu, 3 December 2026: account 1947006 has **no subscription**. The trial has expired and all features, including the Booking system, are locked. The plan prices shown for 2 units are in [QA_STATUS.md](QA_STATUS.md). The client must budget a Smoobu plan in addition to hosting.
- Network note: the operator's university WLAN cannot reach `*.onrender.com` (TCP 443 timeout). Test Render from another network.
