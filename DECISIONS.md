# Decisions

2026-11-19
- Confirmed: rental-only RF Sauerland Immobilien; Smoobu booking truth; German site; no paid service or production action.
- Empty local workspace inspected; public GitHub repository size 0; clone succeeded with network permission.
- GitHub connector permissions: pull true, push false. Git credential manager exists, but CLI write permission is not yet proven. Git identity absent at initial inspection.
- Feature branch: feat/rental-foundation. Git metadata writes require environment approval.
- Node 24.22.3 installed; npm/gh absent from PATH; bundled pnpm located and used.
- Next.js/TypeScript/Tailwind foundation follows handoff; no hosting/CMS purchase.
- Proposed, not approved: Payload + PostgreSQL + Node-compatible hosting.
- Booking Engine direct link is officially supported; actual account configuration/URL not verified.
- Figma metadata accessible; screenshot/high-fidelity context blocked by Starter quota. Neutral scaffold only.
- No approved apartment/FAQ/legal content supplied; empty production data is intentional.
- Contact remains unavailable until delivery/spam/privacy requirements are complete.

- User subsequently approved Payload + PostgreSQL direction; hosting and costs remain pending. User reaffirmed removal of buying/selling across every section. Selecting home frame did not remove Starter MCP quota blocker.

2026-11-20: User supplied 23 PNG design exports as authorized Figma fallback. Rebuilt visual direction using inspected references; independent approved photo/font assets still pending. No screenshot was embedded as app UI. All sales messaging removed from implemented pages.

Git delivery outcome: initial automatic review rejected the push for missing explicit authorization. The handoff's repository URL and explicit push instruction were re-read, the exact origin and tracked file set verified, and review then allowed the attempt. Git CLI authentication was unavailable (interactive credential prompt disabled); no branch was pushed. No force push or main modification occurred. GitHub connector remains read-only. Use normal Git Credential Manager sign-in outside chat before retrying the feature-branch push.

2026-11-29: The user authorized push/CI to tannaz-sh/Vacation-Apartment-Booking-Website
as pashmak2233. Browser upload and the GitHub web editor transferred the review
branch despite connector write restrictions. No default branch was changed.
Real CI exposed and verified fixes for German 404 routing and CMS browser-test
failure propagation. Keep failed-run history and inspect actual logs, not just
the job badge. The generated Payload import map is explicitly configured so the
support dashboard cards are present and tested through their normal entry link.

2026-12-04: Production hosting and durable media decision
- **Selected hosting topology:** Website (Next.js / Payload CMS), managed PostgreSQL, and durable image storage will all remain on **Render**.
- **Durable media storage:** Images will use a **Render Persistent Disk** (`MEDIA_STORAGE=local` with `MEDIA_DIR` mounted outside `public/`). External Cloudflare R2 / S3 object storage (`R2-LIVE`) is **superseded / not selected** (not `PASS`).
- **Optional S3 code preparation:** Existing opt-in `MEDIA_STORAGE=s3` code (`03452125e19488fc39bf8647b668faa77bd0efb5`) remains unchanged in the repository, disabled by default.
- **Budget and purchasing gate:** Later production target budget on Render is approximately **50–60 EUR/month**. Currently the project remains strictly on the free Render tier; any paid provisioning requires an itemized cost breakdown and explicit operator approval beforehand.
- **Required future verification:** Instead of `R2-LIVE`, later pre-production QA must verify **Render Persistent Disk persistence** across restarts/redeploys (and account for Render's single-instance Persistent Disk attachment constraint) plus **Render PostgreSQL and disk backup/restore** procedures.

2026-12-06: Read-only Render workspace & base-fee baseline
- **Verified Render workspace tier (`tea-dc29knd6e07s73b6g760`, `My Workspace`):** Read-only dashboard inspection confirmed the workspace is on the **`Hobby` plan (`$0/month` workspace base fee)** with a **`$0` monthly spend limit** and `Starter` build pipeline (`500` free build minutes/month).
- **Existing recurring fees (`$0/month`):** Only the temporary Free Web Service (`rf-sauerland-form-test-cjwe`) and Free PostgreSQL 17 instance (`rf-sauerland-form-test-db-cjwe`, expires `31 December 2026`) exist; `0` paid compute services, persistent disks, or paid workspace seats are active. Future itemized production quotes (~50–60 EUR/month target) therefore start from `$0/month` existing Render base fees unless team seats or higher build pipelines are requested.

2026-12-13 / 2026-12-14: Customer brand identity update (`505e10b`)
- **Confirmed public brand name:** **Design Apartments Winterberg** (`DAW` monogram initials), replacing the earlier working name *RF Sauerland Immobilien* across all public pages, metadata titles, 404 boundaries, contextual help dialog, Payload Admin view titles (`| Design Apartments Winterberg – Verwaltung` via `generatePageMetadata` with `noindex, nofollow` and unconfigured fallback `Inhaltsverwaltung | Design Apartments Winterberg`), and outgoing email display names (`defaultFromName`).
- **Customer-supplied homepage hero artwork:** Embedded `public/design-apartments-winterberg.jpg` (`1600×800`, SHA-256 `beec2bf81d9c8bde7053529155ef1e280889c050b2a32c1800607ba4d9b4005b`) rendered undistorted (`2:1` `contain`) over `#001b10` above `h1`/intro/CTAs in both default and CMS-published homepage states.
- **Preserved technical & regional identifiers:** Regional `"Sauerland"` / `"Hochsauerland"` copy remains permitted, and technical package/resource identifiers (`package.json` `rf-sauerland-immobilien`, Render staging services `rf-sauerland-form-test-cjwe` / `rf-sauerland-form-test-db-cjwe`) remain unchanged to avoid unnecessary infrastructure churn.
