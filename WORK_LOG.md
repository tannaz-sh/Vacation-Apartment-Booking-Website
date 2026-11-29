# Current work checkpoint

Updated 2026-11-29. Repository: tannaz-sh/Vacation-Apartment-Booking-Website.
Remote branch: review/quality-gate. Push authorized as pashmak2233 only.
Never push this project to Thirtyfold. No default-branch merge or deployment.

## Current status

All feature work and fixes are on the authorized remote branch. Connector writes
returned 403, so the user-authorized GitHub browser workflow was used. No browser
credentials were extracted. CLI authentication is not required for continuation
through that existing browser session.

Last fully verified CI: run 46306534838, commit 568ef11.
Frozen install, types, lint, build, 8 domain tests, 37 real CMS assertions,
51 public executions and 3 complete admin workflows pass. Read the actual logs:
an earlier green job concealed failed browser cases until its runner was fixed.
The deliberate failure-path probe now also passes.

Current remote commit 568ef11 adds the generated dashboard import map and
requires entering the support create form through the dashboard card.
CI run 46306534838 passed all checks and all three full admin workflows, including
dashboard entry. The missing import-map warning is gone. Local types/lint/build
also pass. The final subsequent commit changes review documentation only.

## Implemented

- Official guest-initiated Smoobu initializer for account 1947006 within /buchen.
- Floating help panel: page scope, section labels, topics, expandable answers,
  keyboard/focus behavior, long-text layout and contact navigation.
- Payload/PostgreSQL support topics and administrators, drafts/versions,
  server-side authorization, no public registration and private CLI bootstrap.
- Shared published FAQ content; no invented customer policy or generative AI.
- German global 404 and explicit legal page routes for multiple root layouts.
- Real database/API/UI tests and reliable CI failure propagation.

## Investigation and fixes

1. Initial CI 45354144651 passed 48/51 public cases and failed three German 404
   cases. Fixed routing and verified all 51 executions pass.
2. Run 46293255326 appeared green but its logs contained three failed admin UI
   cases. Fixed hidden-action selection, device-test data isolation and the
   Payload CLI exit-code behavior; did not weaken application access controls.
3. Run 46293768116 proved the failure path but failed because ripgrep was absent
   from the runner. Used available grep for the diagnostic assertion.
4. Run 46294003803 passed all tests including all three admin workflows. Logs
   revealed missing dashboard CollectionCards; follow-up now repairs this and
   tests the actual dashboard entry path.
5. Run 46306534838 passed the full suite after that fix. All admin workflows
   start through the real dashboard card; no missing-component warning remains.

## Remaining work and boundaries

See QUALITY_REVIEW.md for 2–10 scores and TEST_PLAN.md for exact evidence.
No customer admin, production database, mail recovery or hosting is provisioned.
Contact navigation works, but sending remains deliberately unavailable.
Full apartment/media/page CMS, approved assets/content/legal/FAQ, final design,
provider checkout/confirmation/QR acceptance and backups remain open.
No reservation, charge, production deployment or default-branch merge occurred.

Local Chromium previously failed before assertions because AF_UNIX sockets were
restricted. GitHub's isolated runner executes the real UI suite successfully.
Do not bypass local sandbox protections to repeat those tests.
No automatic quota-reset continuation is scheduled; do not promise one.
