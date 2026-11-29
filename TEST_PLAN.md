# Test plan and evidence

Review date: 2026-11-29. See QUALITY_REVIEW.md for scores and release boundaries.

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

## Provider and release limits

Cloud Browser previously loaded the real Smoobu form and searched 23–24 November
2026 for one guest inside /buchen. No availability, redirect, booking or charge
occurred; the provider displayed English. Deterministic widget harness tests do
not establish provider checkout/payment/confirmation behavior.

Device projects emulate Chromium viewports/input. Physical devices and Safari,
customer-approved visual/content acceptance, live contact delivery, recovery mail,
backups/restore, full apartment/media CMS and provider transaction acceptance
remain open. No production-readiness claim follows from these passing tests.
