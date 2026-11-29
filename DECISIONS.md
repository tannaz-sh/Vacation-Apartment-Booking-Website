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
