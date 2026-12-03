# QA status — 3 December 2026

This checkpoint tracks the current QA status, scores, blockers, and next steps; historical evidence remains in [ANTIGRAVITY_HANDOFF.md](ANTIGRAVITY_HANDOFF.md).

## Ownership and scope

- **Antigravity** owns all frontend, backend, integration, and acceptance tests, reproduces defects with reproducible evidence, maintains all project documentation on GitHub, and commits/pushes documentation updates to `review/quality-gate` without modifying application code or deployment configuration.
- **Codex** owns development, code fixes, and necessary deployments, explains changes, prepares targeted test assignments, and uses Antigravity's results and GitHub documentation when continuing work. Codex does not perform QA testing or maintain GitHub QA documentation.
- The operator forwards prompts and sanitized results between Antigravity and Codex; no direct agent-to-agent connection exists.
- Only `tannaz-sh/Vacation-Apartment-Booking-Website`, branch `review/quality-gate` (GitHub operator `pashmak2233`). No Thirtyfold, default-branch merge, production deployment, or paid upgrade.
- Failed checks below 8/10 remain open until corrected and retested. Blocked/unexecuted checks have no score. Scores apply to the observed scope, not complete release readiness.

## Current blocker — Smoobu trial expired (3 December 2026)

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
