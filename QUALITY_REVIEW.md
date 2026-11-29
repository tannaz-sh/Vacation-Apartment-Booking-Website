# Quality review and release plan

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
