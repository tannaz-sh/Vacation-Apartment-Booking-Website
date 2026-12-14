# Render staging setup

## Current workspace & staging status (14 December 2026)

- **Public brand & preserved technical identifiers:** Public website brand is **Design Apartments Winterberg** (`505e10b`, verified on `review/quality-gate` and awaiting future staging rollout). Existing Render Blueprint (`RF Sauerland Formularprüfung`, `Sync paused`) and technical service names (`rf-sauerland-form-test-cjwe`, `rf-sauerland-form-test-db-cjwe`) remain intentionally unchanged.
- **Active private staging:** Deployed on `rf-sauerland-form-test-cjwe` (`srv-dc7k2cp7lnhs73c0o7ng`, Free, Frankfurt, live deployment `dep-dcdgive1egvs73adaqtg` / commit `41373bc` / app code `95840c04`) and `rf-sauerland-form-test-db-cjwe` (`dpg-dc7k1np7lnhs73c0m46g-a`, Free PostgreSQL 17, Frankfurt, **expires 31 December 2026**). Post-rollout smoke checks (`DEPLOY-HEALTH-AUTH`, `ADMIN-SMOKE`, `CONTACT-STAGING`, `MEDIA-LOCAL-SMOKE`), multi-image CMS workflow (`MULTI-IMG`), and physical iPhone Safari listing/mapping/navigation checks (`DEVICE-SAFARI`, `DEVICE-TOUCH`, `DEVICE-HEALTH`, `DEVICE-SAFARI-LISTINGS`, `SAFARI-MAP`, `SAFARI-NAV`) all passed (`QA_STATUS.md`).
- **Read-only workspace & base-fee baseline (`tea-dc29knd6e07s73b6g760`, `My Workspace`):** Verified on 6 December 2026 on the **`Hobby` plan (`$0/month` workspace base fee)**, `Starter` build pipeline (`500` free build minutes/month), **`$0` monthly spend limit**, and **`$0/month` current recurring fees** (`0` paid disks/services). See [DEPLOYMENT.md](DEPLOYMENT.md) for all remaining open production release prerequisites.

## Temporary form acceptance blueprint (historical 1 December 2026 preparation)

`render.test.yaml` proposes a separate free Node web service and free PostgreSQL
17 database in Frankfurt, using only `review/quality-gate` in the tannaz-sh repo.
The operator confirmed the workspace on 1 December 2026; read-only discovery
found no services or Postgres databases. Prepare the Blueprint with `autoSync:
false` and `existingResources: create_new`; review its actual Render plan before
approval. No production release or paid provisioning is authorized by this file.

This temporary configuration has the following boundaries:

- Both compute plans are explicitly free. Included bandwidth/build allowances
  still apply; check account spending settings before applying the plan. No paid
  disk, custom domain, worker, cron, mail transport or automatic deploy is added.
- PostgreSQL accepts private-network connections only. Database credentials and
  three independent secrets are generated/referenced by Render, never committed.
- The entire site is protected by staging Basic authentication; Payload's admin
  login remains required separately. Test username: `review`; test admin email:
  `review@example.test`. Retrieve their generated passwords only through the
  operator's secure Render configuration; do not copy them to Git, chat or logs.
- Build runs without a database connection. Startup migrates the test DB, then
  `start:host` runs the guarded bootstrap whenever `STAGING_MODE=true`, before
  starting Next.js. The first Render deployment did not execute/log the optional
  initial hook; do not rely on it or create the first account through the UI.
  Bootstrap serializes competing starts with a database advisory lock. An empty
  CMS requires the existing private bootstrap variables; it creates exactly one
  admin and verifies that password through Payload authentication. If any admin
  already exists, all accounts and passwords are left unchanged, including when
  the bootstrap variables have been removed or changed. Failure prevents startup.
  Verify the `Administrator created. Bootstrap authentication verified.` log,
  then test normal admin login. Save credentials privately before removing both
  bootstrap variables; restart then logs `Existing accounts unchanged.`
- `/tmp/rf-sauerland-test-media` is deliberately ephemeral. Perform the one-image
  select/preview/save/reopen check in the same running instance. Upload survival
  after a restart is NOT covered; free Postgres expires 30 days after creation.
- Use only synthetic content and owned test images. No guest data, real booking,
  payment, external mail or publication/indexing acceptance occurs in this test.

The Blueprint is preparation, not evidence that a service is deployed or that
the previously blocked browser test has passed. After applying an approved plan,
verify the deploy, health endpoint, access protection, migrations and admin
bootstrap before testing the form. A free 512 MB instance may need additional
resources; diagnose an actual failure before proposing any paid alternative.

## Durable staging and production requirements

Use the existing operator-owned Render account. This document does not create,
upgrade or deploy any service. Inspect existing services and costs first.

**Hosting & durable media decision (4 December 2026, `DECISIONS.md`):**
- Website runtime, managed PostgreSQL, and durable image storage will remain on **Render**.
- Durable image storage will use a **Render Persistent Disk** (`MEDIA_STORAGE=local` with `MEDIA_DIR` mounted outside `public/`).
- Later target budget: approximately **50–60 EUR/month** on Render. Stay strictly on the free tier for now; any paid booking requires an itemized cost breakdown and explicit operator approval first.
- `R2-LIVE` is **superseded / not selected** (not `PASS`). The optional `MEDIA_STORAGE=s3` code remains unchanged in the repository, disabled by default. Later pre-production QA must verify Render Persistent Disk persistence (`RENDER-DISK-PERSISTENCE`) and PostgreSQL + disk backup/restore (`RENDER-BACKUP-RESTORE`). Note that attaching a Render Persistent Disk restricts the web service to a single instance.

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
- Store uploads in a mounted persistent directory and set `MEDIA_DIR` to it, or
  configure opt-in private S3/R2 object storage (`MEDIA_STORAGE=s3`; see below).
  Never point `MEDIA_DIR` into `public/`. An ephemeral Render filesystem is unsuitable for
  images that must survive deployments. No paid disk or paid bucket is provisioned by this code.
- **Opt-in private S3 / Cloudflare R2 media storage (`03452125`, not yet deployed on Render):**
  - Default mode when `MEDIA_STORAGE` is omitted or set to `local` keeps filesystem
    storage in `MEDIA_DIR` without requiring S3 credentials.
  - Setting `MEDIA_STORAGE=s3` requires `S3_BUCKET`, `S3_REGION` (`auto` for R2
    with `S3_ENDPOINT`), `S3_ENDPOINT` (`https://<account-id>.r2.cloudflarestorage.com`
    for R2; plain `http://` is restricted to loopback addresses for isolated local
    tests only), `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` via the host's
    secret store. Incomplete or invalid S3 settings fail closed (`503` on `/api/health`)
    without falling back to local disk.
  - Keep the S3/R2 bucket strictly private (no public domain, public ACL, or public
    bucket policy). Payload serves approved files through `/api/cms/media/file/...`
    with `Cache-Control: private, no-store` (`signedDownloads: false`, `clientUploads: false`)
    so revoking image approval takes effect immediately.
  - **No automatic migration of existing local files:** Enabling `MEDIA_STORAGE=s3`
    does **not** copy existing files from `MEDIA_DIR` into S3/R2. Before switching an
    environment with existing local media to `s3`, copy all media files and generated
    derivatives under the `media/` object prefix into the private bucket and verify
    checksums and `/api/cms/media/file/...` delivery first.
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
