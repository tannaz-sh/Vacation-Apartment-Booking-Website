# Quality review and release plan

> **Current status pointer (14 December 2026):** Public client brand is now **Design Apartments Winterberg** (`505e10b4a9b433e9429bdb7bd1cec356c1eac7f3` on `review/quality-gate`, replacing the earlier working title *RF Sauerland Immobilien* preserved in the historical checkpoints below). For authoritative current QA scores (`BRAND-BUILD`, `BRAND-NAME`, `BRAND-HERO`, `BRAND-NAV`, `MULTI-IMG`, `MAP-*`, and physical iOS Safari `DEVICE-SAFARI-LISTINGS`/`SAFARI-MAP`/`SAFARI-NAV` on `dep-dcdgive1egvs73adaqtg` / `41373bc`), see [QA_STATUS.md](QA_STATUS.md) and [TEST_PLAN.md](TEST_PLAN.md). For the complete list of open release prerequisites (`LOCAL-LIVE-CONTACT`/`LOCAL-LIVE-RECOVERY`/`MAIL-LIVE`, `RENDER-DISK-PERSISTENCE`, `RENDER-BACKUP-RESTORE`, customer copy/photos, legal notices, `SMOOBU-TX-CONFIRM`, and final acceptance), see [DEPLOYMENT.md](DEPLOYMENT.md) and [TASKS.md](TASKS.md). All sections below are preserved as **historical checkpoints** (19 November – 1 December 2026).

## Historical checkpoint — 1 December 2026: reproducible media regression checks

The accumulated work was published as `2c72ee52b4740daa45337db4b5e202fad0dcd9d3`
on `review/quality-gate`. Its complete remote tree matched the locally tested
tree (`7e44ea503ebba41b8b9c4b4b422da794068a1cc4`). However, [Quality run
46516570845](https://github.com/tannaz-sh/Vacation-Apartment-Booking-Website/actions/runs/46516570845)
failed in the media integration test; that revision is not a passing CI release.

The failure was reproduced locally without `TEST_UPLOAD_IMAGE`. The fallback
fixture was 64×48, while the assertion required an 800×600 derivative. Payload
intentionally omits derivatives larger than both source dimensions. The revised
test supplies its own 3200×2400 image for downscaling/thumbnail checks and retains
the small fixture as a separate no-enlargement regression. No application image
behavior or assertion was weakened.

- Fresh isolated PostgreSQL: **99 backend checks passed** (37 CMS/HTTP,
  37 content/mail, 25 multipart media), both without a supplied image and with
  the user's JPEG kept private. The three added assertions cover small-image
  optimization, omitted oversize thumbnail and actual decoded dimensions.
- Lint, typecheck and diff whitespace check passed. The original missing-thumbnail
  failure is preserved above as negative evidence. No external email was sent.
- Fixture correction and remote delivery: **9/10**. Published as
  `b32462341fac176aaa68e5d98373470803f1b55d`; [Quality run
  46561283463](https://github.com/tannaz-sh/Vacation-Apartment-Booking-Website/actions/runs/46561283463)
  passed frozen install, typecheck, lint, all 11 unit tests, production build and
  all 99 backend assertions. The full remote and local trees matched
  `59db2c93c83f8a4ba9fb301b0802bc19084a1166`. Optional browser steps were skipped,
  not passed. A GitHub action-runtime deprecation warning remains non-blocking.
- Interactive admin image selection, real mail/Render/Smoobu acceptance and the
  other external boundaries below remain open. Older counts are historical.

The user's reduced browser acceptance scope is one image in one uninterrupted
workflow: select, preview, save and reopen the saved record. Do not repeat the
passing backend suites just to demonstrate another upload. A single-image pass
does not establish simultaneous multiple-file uploads. The interactive check
remains **6/10, open**: no signed-in preview session is available and the secure
browser sign-in helper returned `locator_invalid` for the visible login fields.
No credentials were exposed and authentication was not bypassed.

## Update — 30 November 2026

The user confirmed save/publish in the preview, then authorized the agent to
perform the remaining tests. No new completed browser suite is claimed. Eleven
domain/configuration/mail-adapter tests passed earlier. An isolated PostgreSQL 17
database now passed migrations, 37 CMS/HTTP checks, 37 content/mail checks and
22 multipart media/relationship/rendering checks (96 total). The new media checks
used the supplied JPEG for private upload and an owned generated fixture for
publication. Latest test lint/typecheck pass; the earlier production build passed.
Transport is intercepted: this is not real external mail delivery.

| New work | Score | Evidence and remaining boundary |
| --- | --- | --- |
| Apartment/page editing and publication | 8/10 | User confirmed preview save/publish; HTTP tests additionally verify saved image assignments and edited captions; full page acceptance remains pending |
| Media uploads and release controls | 9/10 | Supplied JPEG passes real multipart upload, decoding and thumbnail checks; relationship persistence, public rendering and access controls pass; interactive file chooser still pending |
| Contact and recovery backend | 8/10 | Fixed recipient/sender, reply-to, privacy prerequisite, atomic concurrent quotas, rejection handling and single-use recovery token |
| Actual email delivery | 6/10 — open | SMTP/HTTPS adapters added; approved sender/account and real inbox delivery still required |
| Render preparation and staging protection | 7/10 — open | Host command, health endpoint, private staging access and guide; actual Render service not yet inspected/deployed |
| Visual/form acceptance | 6/10 — open | Agent now authorized; environment restart removed browser login. Secure login helper could not bind fields; manual sign-in needed for actual file-chooser test |
| Temporary preview reliability | 6/10 — open | Repeated stopped sessions observed; restarts restore API but do not establish long-running availability |
| Isolated database/media recovery rehearsal | 9/10 | 15 assertions pass after full stopped-cluster/media restore with original paths unavailable; missing-media probe correctly fails |
| Provider backup operations | 6/10 — open | Local rehearsal does not verify Render backup jobs, encryption, retention, offsite storage or restore procedures |

Temporary preview uses an isolated local database/admin, not the permanent Render
setup. Customer content, actual Smoobu acceptance, guest account/QR functionality
and production recovery/release remain open. Older tables below are historical
where this update supersedes them.

Review date: 2026-11-29. Baseline `f5fa3ba`; remote branch `review/quality-gate`.
Authorized destination: `tannaz-sh/Vacation-Apartment-Booking-Website`, identity
`pashmak2233`. No default-branch merge, production deployment or live reservation.

## Scope and evidence

RF Sauerland Immobilien: embedded Smoobu account 1947006, floating support
questions/answers and protected admin editing by page and section label.
Smoobu remains the reservation/payment source of truth. No custom guest accounts,
booking database, generative AI answers or full apartment/media CMS were added.
Approved customer inventory, imagery, legal texts and guest answers are missing.

Latest complete successful CI: [run 46306534838](https://github.com/tannaz-sh/Vacation-Apartment-Booking-Website/actions/runs/46306534838)
at `568ef11b2abb2249729f20b399790ee9018efc29`.
Job status and actual logs confirm all tests passed, including dashboard entry.
The missing dashboard-component warning is absent from this final run.

## Scoring

2 = missing/blocked; 3–5 = partial; 6–7 = meaningful acceptance gap;
8 = defined task works with relevant checks; 9 = negative/regression evidence;
10 = complete acceptance including external systems where applicable.
Below 8 stays open; mocks and unrelated passing tests do not resolve a blocker.

## Ordered work and evaluation

| Task | Score | Evidence / next step |
| --- | --- | --- |
| Requirements, repository and scope review | 9/10 | Brand, repository, supplied embed, boundaries and missing inputs recorded |
| Contact request parsing | 9/10 | JSON, origin, size and UTF-8 regressions pass; actual delivery remains separate |
| Support topic model and publication/page filtering | 9/10 | Domain tests, real PostgreSQL and guest UI checks exclude private drafts and revisions |
| Floating support panel across desktop/tablet/mobile | 8/10 | Topic/answer selection, section label, long text bounds, focus/Escape and contact navigation pass |
| Support CMS backend and access control | 9/10 | 37 real DB/HTTP checks cover authentication, CRUD, drafts, versions, unauthorized writes and CSRF |
| Admin form lifecycle and dashboard entry | 8/10 | Dashboard entry, draft/publish, edit, add/remove questions, unpublish and delete pass through real forms on all three viewports |
| Initial real Smoobu embedding | 8/10 | Actual form/search observed on 23 November inside `/buchen`; no redirect or booking |
| Complete provider booking/payment/confirmation | 6/10 — open | Requires configured inventory and agreed test procedure; no transaction submitted |
| German error pages and existing route behavior | 9/10 | Unknown root, nested and apartment paths return German 404 with recovery link; legal URLs remain available |
| Build and executable regression checks | 9/10 | Frozen install, typecheck, lint, 8 domain tests, production build, 37 CMS assertions and 51 public checks pass |
| Browser test reliability | 9/10 | Child failures now fail the job after cleanup; CI deliberately verifies the nonzero failure path |
| Authorized branch transfer and remote CI | 9/10 | Feature files pushed only to tannaz-sh as pashmak2233; remote and local trees compared; complete successful run verified from logs |
| Handover and evidence records | 8/10 | Updated plan, limitations, administrator guide and reproducible test instructions |

## Findings fixed during real CI

- Separate Next root layouts lost the German unknown-page fallback. Added the
  documented global fallback and replaced the broad legal slug route with three
  explicit URLs. Existing placeholder texts were preserved.
- Payload's CLI exits successfully after a resolved script import and ignored
  the browser child status. The runner now throws after cleanup on failure.
  A deliberate invalid-project probe verifies this behavior in every CI run.
- Admin tests selected hidden duplicate action controls and reused identical FAQ
  questions across device projects. Selectors now target the visible action and
  uniquely identified question within its FAQ entry; assertions were retained.
- A successful lifecycle run exposed an empty dashboard import map in its server
  logs. Generated the official map at an explicit path and extended the workflow
  test to enter the create form using the actual dashboard card.

The 51 public executions comprise 30 browser scenarios and 21 HTTP scenarios
(17 scenarios across three project configurations), not 51 physical-device tests.
The three admin cases each exercise the complete lifecycle using real forms and
isolated PostgreSQL. Chromium emulates tablet/mobile; native Safari and physical
devices have not been tested. Synthetic data is removed by the runner.

The real provider check was a no-availability search for 23–24 November 2026,
one guest, with English provider UI. Automated widget cases use a script harness
and do not prove payment, confirmations or later provider navigation.

## Remaining product work

| Work | Score | Required next step |
| --- | --- | --- |
| Full apartment/media/page CMS | 3/10 | Add collections, mapping, media rights/alt/order, publication and runtime slug handling |
| Real apartment/gallery content and final design | 5/10 | Approved inventory, imagery/assets and reference-based visual acceptance |
| Contact delivery and support escalation | 3/10 | Approved inbox/transport, durable abuse control, privacy and real delivery tests; link exists but sending is still disabled |
| Approved FAQ/legal/operator content | 2/10 | Customer approval and content entry; do not invent prices, cancellation or payment rules |
| Booking email/link/QR/provider guest capabilities | 2/10 | Verify actual supported provider capability and agreed acceptance flow |
| Production CMS setup and account recovery | 3/10 | Host/database/secrets, administrator bootstrap, HTTPS, mail recovery and operator ownership |
| Release/domain/SEO/backup/handover | 2/10 | Host/cost approval, restore rehearsal, client acceptance and separate deployment authorization |

Next: arrange approved content, production configuration and provider acceptance. The support feature can be
reviewed independently of these remaining product tasks.

**Disposition: no production release or whole-project acceptance is claimed.**
