# Completion plan — 30 November 2026

> **Superseded notice (3 December 2026):** Live QA status, blockers, and the current task split are tracked in [QA_STATUS.md](QA_STATUS.md) and [ANTIGRAVITY_HANDOFF.md](ANTIGRAVITY_HANDOFF.md). Under the updated division of responsibilities, **Antigravity** owns all frontend, backend, integration, and acceptance testing plus GitHub documentation (`review/quality-gate`), while **Codex** owns development, fixes, deployments, change explanations, and targeted test assignments. The sections below are preserved as historical planning context.

## Historical handoff — 1 December 2026 (superseded)

The operator authorized the exact free Frankfurt test Blueprint and assigned
browser/acceptance tests to external Antigravity. Follow `ANTIGRAVITY_HANDOFF.md`
for the deployed URL, secure credential locations, one-image procedure, 1–10
report format and production cost-planning constraints. Scores below 8 remain
open; unexecuted tests are not passes. Codex retains deployment/fix/regression
responsibility. There is no direct cross-agent connection; use the operator or
sanitized reports in the authorized review branch to exchange results.

Free web/Postgres are deployed; health and unauthenticated access gates pass.
Admin bootstrap/login is still unverified and is the first acceptance gate.
No paid upgrade or live release is authorized. Earlier status below is history.

## Previous plan

Destination: `tannaz-sh/Vacation-Apartment-Booking-Website`, review branch only.
The user initially performed visual/browser acceptance to reduce duplicated work,
then explicitly authorized the agent to execute the remaining tests. The agent
performs implementation and targeted automated/interactive checks. Do not repeat
already passing tests without a relevant change, failure or remaining concern.

## Delivery rule agreed on 30 November 2026

Complete one open item at a time: implement, run its relevant positive and
negative checks, record evidence and the 2–10 score, then publish the code,
tests and results to `review/quality-gate`. Verify the remote revision and its
applicable CI checks before beginning the next item. A score below 8 or a failing
required check keeps that item open. Missing external access is recorded as a
blocker, never converted into a passing result. Existing push authorization
continues to apply; no default-branch merge or production release is authorized.

## Implementation sequence

Latest delivery gate passed: `b324623` / Quality run `46561283463` (11 unit tests,
99 backend assertions, lint/typecheck/build). Browser suites were skipped by
the optional workflow condition and must not be reported as passing this run.
Per the user's 1 December instruction, keep the remaining interactive upload
acceptance to one image and one select/preview/save/reopen workflow. Reuse the
already verified backend evidence; do not repeat it or infer batch-upload
support from a single-file test. Admin browser sign-in remains a prerequisite.

1. Complete protected apartment, media and page content editing and published-only
   public rendering. Preserve the existing visual direction and Smoobu pricing.
2. Implement configurable contact mail and administrator password recovery with
   durable abuse controls. Operator-approved recipient: supplied privately in
   deployment configuration, not a default public repository value.
3. Prepare Render runtime, health checks, storage and database migration setup.
   Inspect the existing account/service before changing it. No paid provisioning
   or production release without specific approval.
4. Validate backend changes and execute the remaining browser acceptance checks.
5. Complete real hosting/mail/Smoobu acceptance when access and approved content
   are available. Do not mark an external dependency as passed using a mock.

Completed additional local evidence: 22 multipart media checks (96 backend total),
guest browser navigation/filter/detail checks, and 15 recovery assertions plus a
missing-image rejection probe on a fresh isolated database and copied media.
Actual admin file-chooser UI still needs a signed-in browser; provider-hosted
backups, retention and scheduled operation remain unverified.

Inputs confirmed: hosting provider Render; contact recipient provided by user.
Pending: connected Render account/service, approved sender/transport, customer
administrator identity, approved apartment/photos/legal/FAQ content, Smoobu
settings and agreed transaction test procedure. A provider guest guide is not
equivalent to the originally requested account with all past bookings.

Scores: 2 missing/blocked, 3–5 partial, 6–7 acceptance gap, 8 working with relevant
checks, 9 negative/regression evidence, 10 full acceptance. Scores are assigned
after evidence, not raised merely by repeating the same test.
