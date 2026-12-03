# QA status — 3 December 2026

This checkpoint tracks the current QA status, scores, blockers, and next steps; historical evidence remains in [ANTIGRAVITY_HANDOFF.md](ANTIGRAVITY_HANDOFF.md).

## Ownership and scope

- **Antigravity** owns all frontend, backend, integration, and acceptance tests, reproduces defects with reproducible evidence, maintains all project documentation on GitHub, and commits/pushes documentation updates to `review/quality-gate` without modifying application code or deployment configuration.
- **Codex** owns development, code fixes, and necessary deployments, explains changes, prepares targeted test assignments, and uses Antigravity's results and GitHub documentation when continuing work. Codex does not perform QA testing or maintain GitHub QA documentation.
- The operator forwards prompts and sanitized results between Antigravity and Codex; no direct agent-to-agent connection exists.
- Only `tannaz-sh/Vacation-Apartment-Booking-Website`, branch `review/quality-gate` (GitHub operator `pashmak2233`). No Thirtyfold, default-branch merge, production deployment, or paid upgrade.
- Failed checks below 8/10 remain open until corrected and retested. Blocked/unexecuted checks have no score. Scores apply to the observed scope, not complete release readiness.

## Supplied QA evidence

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
| NAV-1 | FAIL | 6/10 | Other navigation/layout checks pass; Smoobu returns empty form HTML and booking cannot load. |
| CLEAN-1 | PASS | 9/10 | Referenced-image deletion blocked with 400 in both admin views; cleanup succeeds after references are removed. |
| MULTI-IMG | BLOCKED | — | Not run under the agreed single-image scope; multiple upload/sorting not established. |
| MAIL-SMOOBU-TX | BLOCKED | — | CONTACT_ENABLED=false; delivery, checkout, payment and confirmation not tested. |

This verifies one small upload and reload within the observed running instance, not persistent media across restarts or general memory headroom. Free staging storage and production durability remain separate gates.

## NAV-1 diagnosis and decision

The supplied provider probe returned HTTP 200 with {"html":"","success":true} at https://login.smoobu.com/de/booking-tool/iframe/1947006, also for the English variant and with Referer.

Codex source review found the configured account URL matches 1947006. BookingEmbed initializes the official provider script after consent, watches for an iframe and shows the reported fallback after 20 seconds. The empty provider response explains the missing iframe. The underlying account/configuration cause is unconfirmed; expiry, disabled booking or missing priced units are hypotheses.

No application code, timeout, credentials or Render settings changed for this checkpoint. No new tests were run by Codex. The ten reported passes are accepted as external QA evidence; NAV-1 remains 6/10. Shortening the timer would not restore a missing provider form.

## Next handoff: SMOOBU-CONFIG, then NAV-1 only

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
