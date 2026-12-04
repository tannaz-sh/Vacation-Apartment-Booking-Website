# Administrator guide

## Current administration

Payload administration at `/admin` includes support topics, administrator
accounts, apartments, images and page texts. Reservations, prices, availability
and payments remain in Smoobu.

Apartment and page drafts stay private; publish only approved information. The
apartment slug creates its public detail URL without rebuilding. Gallery order
is editable; only approved images are displayed. Supply descriptive alt text and
an internal rights note before approving an image. Remove references before
deleting an image. Unapproving an image denies public file access immediately.

Page entries cover home, About, contact information and legal notices; they have
drafts, sections and SEO fields. Text is rendered safely without executing HTML.
Do not invent legal text or policy; obtain the operator's approved copy.

Mail now supports configured SMTP or Resend. Set an approved sender and inbox in
the hosting secret store. Contact additionally requires `CONTACT_ENABLED=true`
and a published privacy page. Admin recovery uses a 30-minute single-use token,
request throttling and the same transport. No email leaves the local preview.
See RENDER_SETUP.md and MANUAL_ACCEPTANCE.md for hosting and user checks.

The preview disables administration until PostgreSQL and a persistent
`PAYLOAD_SECRET` (at least 32 characters) are configured. No customer administrator
account has been created. Do not send credentials in chat or commit them.

### First setup (developer/operator)

1. Provision an approved PostgreSQL database and configure `DATABASE_URL`,
   `PAYLOAD_SECRET` and the exact public `SITE_URL` through the host's secret store.
   HTTPS is required for production; the admin cookie is secure on HTTPS origins.
2. Back up an existing database before migrations. Run `pnpm cms:migrate`.
   Schema auto-push is disabled; committed migrations are the source of truth.
3. Temporarily supply `BOOTSTRAP_ADMIN_EMAIL` and a strong
   `BOOTSTRAP_ADMIN_PASSWORD` (at least 14 characters), then run
   `pnpm cms:bootstrap`. This refuses to run when any administrator exists.
   Remove these two bootstrap variables afterwards.
4. Configure durable image storage before uploading production media:
   - **Selected production strategy (4 December 2026):** Keep `MEDIA_STORAGE=local`
     (default when unset) and mount a **Render Persistent Disk** at `MEDIA_DIR`
     outside `public/`. Later pre-production QA must verify Render Persistent Disk
     persistence (`RENDER-DISK-PERSISTENCE`) and backup/restore
     (`RENDER-BACKUP-RESTORE`).
   - **Optional S3 / R2 capability (not selected for Render production):**
     `MEDIA_STORAGE=s3` remains available unchanged in code (`0345212`), storing
     original WebP conversions and generated `card` thumbnails under the `media/`
     prefix in a **private** S3-compatible bucket (`S3_BUCKET`, `S3_REGION`,
     `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`; `http://`
     endpoints are accepted only on loopback for isolated local testing). Never
     expose a bucket publicly; Payload enforces approval checks and
     `Cache-Control: private, no-store` on `/api/cms/media/file/...`. External R2
     (`R2-LIVE`) is marked `superseded / not selected`.
   - **Important migration requirement:** Existing local images in `MEDIA_DIR` are
     **not** automatically transferred when changing `MEDIA_STORAGE` from `local`
     to `s3`. Perform a verified transfer (including generated derivatives under
     `media/` and checksum verification) before switching storage backends.
5. Sign in at `/admin`. Public registration is disabled. Further administrators
   can only be created by an authenticated administrator. All administrators have
   equal content/account permissions; no editor role is implemented.
6. Configure and verify email transport and recovery before production handover.
   Password-reset delivery is deliberately unavailable until then; it must not
   log reset secrets or pretend to send mail. Agree a secure recovery procedure.

### Developer maintenance

The generated `src/app/(payload)/admin/importMap.ts` registers Payload's dashboard
components. Its explicit path is configured in payload.config.ts. When changing
admin components, run `pnpm exec payload generate:importmap` and commit the result
before building. The UI test enters the support create form from the dashboard.

### Editing support answers

Open **Support-Themen** and create a topic. Set the title, page, optional page
section and display order. Add one or more questions and answers. Save as a draft
while reviewing. Only publish customer-approved answers. Published questions also
appear in the main FAQ search. The floating panel shows general topics plus
those assigned to the current page; apartment-detail scope covers all detail pages.

The page section is a descriptive label, such as Ausstattung or Anreise. It does
not track scroll position. Answers are plain text; HTML is not executed. You can
edit questions, remove individual questions, unpublish a topic or delete it.
Payload retains up to 20 document versions; version history is admin-only.
Refresh the public website after publishing changes; already-open visitors do
not receive a live content update. A navigation resets the open help panel.

No answers have been approved yet. Empty and unavailable states link to the
contact page. Contact delivery itself still needs an approved inbox and transport.
This is a curated FAQ helper, not generative AI and not a live chat inbox.

## Smoobu

The provided Booking Engine snippet for account `1947006` is integrated using
Smoobu's official initializer. The guest explicitly loads the third-party form;
normal form display stays within `/buchen`. The `/de/booking-tool/iframe/...`
endpoint returns widget data and must not be used directly as an iframe source.

Configure apartment inventory, language, currency, dates, rates, minimum stays,
fees, cancellations, payment methods and confirmation messages inside Smoobu.
Disable Smoobu's option to open results in a new tab if applicable. In the observed
preview the real form loaded in English. A search for 23–24 November 2026 and
one guest returned no available accommodation without leaving the website.
No booking or payment was submitted.
Verify later booking steps and payment-provider handoffs under an agreed test
procedure; initial embedded rendering does not prove the entire checkout flow.

## Still planned

Apartment/gallery/page/SEO editing, real photography, legal text, approved guest
answers, mail delivery, backups and restore rehearsal remain separate open tasks.
Do not publish placeholders as a finished customer service.
