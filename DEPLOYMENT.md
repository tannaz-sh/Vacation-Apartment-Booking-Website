# Deployment and recovery

30 November update: apartment/media/page CMS and configurable contact/recovery
transport are implemented and backend-tested. Agent-led testing is now authorized.
RENDER_SETUP.md describes the prepared runtime and private staging.
No Render service has been accessed/deployed in this session; permanent storage,
mail sender and domain setup remain open. A separate temporary local preview has
an isolated database/admin. Older operational requirements remain release gates.

Production is blocked until approved content/legal text, actual design, CMS/auth testing, mail/spam protection, verified Smoobu configuration, host/cost approval and client acceptance. Nothing has been deployed.

Support CMS migration/bootstrap and environment instructions are in ADMIN_GUIDE.md.
The current preview has no persistent customer database/admin; reset email is disabled.

## Local/staging
Install locked dependencies, configure environment outside Git, run typecheck/lint/unit/build/E2E. Use a private staging hostname with authentication and noindex. Set DEVELOPMENT_FIXTURES=false. Keep robots disallow until launch acceptance; SITE_INDEXABLE alone does not remove the deliberate robots block. Do not expose unfinished legal/contact pages as a live service.

## Planned production topology
Node-compatible Next.js host + Payload + PostgreSQL + durable media on **Render** (4 December 2026 decision in `DECISIONS.md`):
- Website runtime, managed PostgreSQL, and durable image storage remain on Render; images use a **Render Persistent Disk** (`MEDIA_STORAGE=local`, `MEDIA_DIR` mounted outside `public/`).
- Later target production budget: approximately **50–60 EUR/month** on Render. Stay on the free tier for now; any paid provisioning requires an itemized cost breakdown and explicit operator approval beforehand.
- `R2-LIVE` is **superseded / not selected** (not `PASS`); the optional `MEDIA_STORAGE=s3` code remains unchanged in the repository, disabled by default.
- Confirm supported Node/Next/Payload matrix, HTTPS, trusted proxy/origin behavior, secret management, Persistent Disk size/single-instance attachment limits, database connectivity, and operator-owned account recovery before deployment.

## Backup procedure to implement/rehearse
Local recovery rehearsal passed on 30 November: 15 assertions verified restored
admin authentication, published/private FAQ separation, page content, gallery
relationships, versions, stored Smoobu ID, exact image checksums, health, HTTP
image delivery and rendered detail content. A deliberately omitted image made
verification fail correctly. This uses synthetic data only. It does not configure
or certify production backups.

The local test stops every writer and PostgreSQL before copying the entire
cluster and matching media, then starts a separate restored copy with the same
PostgreSQL version. Original data paths are unavailable during verification.
See [PostgreSQL's file-system backup requirements](https://www.postgresql.org/docs/17/backup-file.html).
Do not apply this filesystem procedure to a managed Render database; select and
test that provider's supported backup/export process separately.

Reproduce locally with the already installed isolated Postgres test dependency:

```sh
RECOVERY_POSTGRES_MODULE=.local/postgres-tools/node_modules/embedded-postgres/dist/index.js pnpm test:recovery
```

The dependency is a test-environment prerequisite, not a production dependency.
The test creates a fresh `support_recovery_test` database and private directories
under `.local/recovery-*`; it never connects to `DATABASE_URL` from the operator.
Synthetic snapshots remain in those disposable directories for diagnosis.

Provider-specific work still required:

1. Schedule encrypted PostgreSQL backups and media snapshots; record retention, location, owner and restore credentials outside this repository.
2. Before migrations, take a timestamped database dump, media snapshot, deployed commit ID and configuration inventory (without secret values in logs).
3. Restore to an isolated database/media location; apply matching application revision; verify login, published/draft separation, gallery assets, Smoobu mapping and content counts.
4. Record restore time, validation results and recovery objectives agreed with operator. No provider backup/restore capability is claimed until tested there.
5. Verify **Render Persistent Disk persistence** (`RENDER-DISK-PERSISTENCE`) across restarts/redeployments and rehearse Render PostgreSQL + Persistent Disk backup/restore (`RENDER-BACKUP-RESTORE`) prior to production release.

## Rollback procedure
Retain prior built release and environment configuration. If a release fails, disable traffic/new writes, assess migration compatibility, switch to prior compatible release and run smoke checks. For incompatible migrations restore the matching pre-migration database and media snapshot, explicitly accounting for intervening content writes. Never roll back Smoobu reservation records from this website. Restore traffic only after operator verification. Document incident and follow-up.
