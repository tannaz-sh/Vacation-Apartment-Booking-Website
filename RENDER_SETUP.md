# Render staging setup

Use the existing operator-owned Render account. This document does not create,
upgrade or deploy any service. Inspect existing services and costs first.

Repository: `https://github.com/tannaz-sh/Vacation-Apartment-Booking-Website`
Branch: `review/quality-gate` (never another owner's repository).
Runtime: Node 24.22.3; package manager: pnpm 11.25.0.

- Build command: `pnpm install --frozen-lockfile && pnpm build`
- Migration command before starting the new revision: `pnpm cms:migrate`
- Start command: `pnpm start:host`
- Health check: `/api/health`
- Connect PostgreSQL using the secret `DATABASE_URL`; run migrations on an empty
  staging DB first. `PAYLOAD_SECRET` needs a persistent random value of 32+ characters.
- Set `SITE_URL` to the exact HTTPS staging origin without a trailing slash.
- Set `DEVELOPMENT_FIXTURES=false`, `SITE_INDEXABLE=false`, `STAGING_MODE=true`; use staging access
  credentials to keep unfinished content private.
- Store uploads in a mounted persistent directory and set `MEDIA_DIR` to it.
  Never point it into `public/`. An ephemeral Render filesystem is unsuitable for
  images that must survive deployments. No paid disk is provisioned by this code.
- Set a verified mail sender and either SMTP or Resend settings. Render Free
  blocks SMTP ports 25/465/587; use a supported HTTPS email provider or an existing
  suitable paid service. Do not upgrade automatically.
- Set the user-confirmed recipient privately as `CONTACT_TO`. Enable
  `CONTACT_ENABLED=true` only after publishing the approved privacy notice.
- Bootstrap the first admin privately with `pnpm cms:bootstrap`, then remove
  both bootstrap variables. No default or shared password is shipped.
- Keep automatic production deploys disabled during review. Do not connect the
  customer domain or enable indexing before separate release approval.

Free Render PostgreSQL expires after 30 days. Durable staging/production storage
and ownership need an explicit choice; do not describe the free preview as a
permanent customer deployment. A test link is complete only after the actual
service, persistence, admin login and recovery have been verified.

References: https://render.com/docs/web-services, https://render.com/docs/free,
https://render.com/docs/disks.
