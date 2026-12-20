# Architecture

*Updated: 14 December 2026 (reconciled with verified application commit `505e10b4a9b433e9429bdb7bd1cec356c1eac7f3` for **Design Apartments Winterberg** and Render staging deployment `dep-dcdgive1egvs73adaqtg` / `41373bc`).*

## Website and Payload CMS

Next.js `16.4.6` App Router + React `19.3.1` + TypeScript `5.9` on Node `24.22.3` (`>=24.22.3 <25`, `pnpm@11.25.0`) for **Design Apartments Winterberg** (`src/lib/brand.ts`: `siteName = 'Design Apartments Winterberg'`, `siteInitials = 'DAW'`; technical package name `rf-sauerland-immobilien` retained). Public German rental pages live in the `(website)` route group; Payload `3.94.1` lives in `(payload)` (`/admin` and `/api/cms`) with an isolated root layout and dynamic `generatePageMetadata` view titles (`| Design Apartments Winterberg – Verwaltung` with `noindex, nofollow`, falling back to `Inhaltsverwaltung | Design Apartments Winterberg` without DB initialization when `!cmsConfigured()`).

### Implemented CMS collections (`src/cms/`)

All five planned editorial and administrative collections are implemented and verified (superseding the earlier foundation snapshot where only `admins` and `support-topics` existed):

1. **`admins` (`Administratoren`):** Authenticated CMS operators (`tokenExpiration: 7200`, account lockout after 5 failed attempts, 30-minute single-use password-reset tokens with 60s `minRequestInterval`). Public first-register is blocked in both access control and hooks; initial provisioning runs exclusively via guarded CLI/startup bootstrap (`scripts/bootstrap-admin.ts` / `scripts/start-host.mjs` serialized with a PostgreSQL advisory lock). Minimum password length (`>= 14` characters) is enforced across `create`, `update`, and `resetPassword` (`fe40e84`).
2. **`support-topics` (`Support-Themen`):** Draft/publish/versioned Q&A topics scoped to `all`, specific routes, or `/ferienwohnungen/*`, powering both the contextual floating help widget and `/faq`.
3. **`media` (`Bilder`):** Each photo can be up to 25 MiB. Next and Payload allow 26 MiB per multipart request to accommodate headers and form fields. Sharp converts uploads to WebP up to 2400 px wide and creates an 800 × 600 card when the source is large enough. Requires `alt` text, internal admin-only `rightsNote`, and explicit `approved` checkbox. Unapproved files are blocked (`403`) from anonymous access. Approved files stream through Payload (`/api/cms/media/file/...`) with `Cache-Control: private, no-store` so revoking approval takes effect immediately. Deleting media still referenced by any apartment or page is blocked (`400`).
4. **`apartments` (`Ferienwohnungen`):** Draft/publish/versioned rental listings with `slug` (serving dynamic `/ferienwohnungen/[slug]` routes without rebuilds), `description`, integer `capacity` & `bedrooms`, `amenities`, ordered `gallery` (`media` + caption), `arrival`, `houseRules`, optional `smoobuApartmentId`, `featured`, `order`, and `seo` metadata. Development fixtures are gated behind `DEVELOPMENT_FIXTURES=true` and excluded in staging/production.
5. **`pages` (`Seitentexte`):** Draft/publish/versioned singleton-by-slug editorial and legal pages (`home`, `ueber-uns`, `kontakt`, `impressum`, `datenschutz`, `buchungsbedingungen`) with plain-text sections (no raw HTML/script execution) and `seo` fields.

No custom guest accounts, duplicated guest database, or local reservation administration exist.

### Database and media storage

PostgreSQL schema auto-push is disabled (`push: false`). Four committed migrations under `src/migrations/` manage auth/support tables, content/version tables, `mail_rate_limits`, and private media storage metadata (`prefix`, `_objectkey`). CMS routes and `/api/health` fail closed (`503`) unless `DATABASE_URL`, a `>= 32`-character `PAYLOAD_SECRET`, and required migrations are present.

Media storage (`src/cms/media-storage.ts`, `src/lib/media-storage-settings.ts`) defaults to **`MEDIA_STORAGE=local`** (`MEDIA_DIR` outside `public/`), which is the selected production topology using a **Render Persistent Disk** (`DECISIONS.md`). An opt-in private S3 adapter (`MEDIA_STORAGE=s3` via `@payloadcms/storage-s3`, `signedDownloads: false`, `clientUploads: false`) remains available in the codebase, disabled by default; existing local files are never auto-copied if switching backends.

## Booking (Smoobu)

Smoobu is the sole source of truth for inventory availability, nightly/seasonal pricing, minimum stays, fees, guest checkout, payments, and confirmations. No local price calculation, card collection, or synthetic booking confirmation exists.

- Configured public embed endpoint: `https://login.smoobu.com/de/booking-tool/iframe/1947006` (optional `SMOOBU_EMBED_URL` validated strictly against `https://login.smoobu.com/<lang>/booking-tool/iframe/<id>`).
- `BookingEmbed` (`src/components/booking-embed.tsx`) loads Smoobu's official `BookingToolIframe.js` only after guest interaction on `/buchen`, mounts the `#booking-tool-iFrame-allApartments` iframe inline with `iframeResizer`, and displays an honest non-booking fallback if the provider does not load within 20s.
- Smoobu account `1947006` holds an active `Professional Pre-paid` subscription (2 units: `Neuastenberg` `3587886` and `Silbach` `3587887`). Per-apartment `/buchen?unterkunft=<slug>` scoping via Smoobu's official `apartmentGroups[]` filter (`src/lib/booking-embed.ts`, `95840c04`) is verified locally and on physical iPhone Safari against `dep-dcdgive1egvs73adaqtg` (`13 December 2026`). Final production pricing/fees, published production apartment records, authorized end-to-end checkout/payment handoffs, and confirmation/QR flows (`SMOOBU-TX-CONFIRM`) remain open release prerequisites.

## Contact, mail transport, and staging operations

- **Contact endpoint (`POST /api/kontakt`):** Enforces exact `SITE_URL` `Origin` (`403`), strict `application/json` media type (`415`), streamed `24 KB` body cap (`413`), fatal UTF-8 decoding & Zod schema + honeypot validation (`400`), published `datenschutz` page check (`503`), and PostgreSQL-backed HMAC rate limiting (`mail_rate_limits`: 3 per 15 min per hashed sender, 100/h global for contact, 30/h global for recovery → `429` with `Retry-After: 900`).
- **Frontend `ContactForm` (`756bb44`):** Prevents concurrent submissions via synchronous ref lock + `disabled`/`aria-busy="true"` state, resets only on `HTTP 200` `{ "status": "accepted" }`, preserves inputs on errors, and reports dropped connections/unparseable responses as unconfirmed delivery rather than claiming nothing was sent.
- **Email adapter (`src/cms/email.ts`):** Disabled fail-closed until `MAIL_FROM_ADDRESS` and either `MAIL_PROVIDER=smtp` (ports `465`/`587`, `requireTLS: true`, authenticated) or `MAIL_PROVIDER=resend` (`RESEND_API_KEY`) are configured; sanitizes provider errors so recipient addresses and credentials never leak to logs. Verified end-to-end locally over TLS 1.3 SMTP (`b1b5ddd`); live external delivery (`MAIL-LIVE`) remains disabled (`CONTACT_ENABLED=false`) pending approved sender/inbox/privacy copy.
- **Staging & production hosting (`src/proxy.ts`, `RENDER_SETUP.md`, `DEPLOYMENT.md`):** Private Render Free staging (`rf-sauerland-form-test-cjwe`, Frankfurt, HTTP Basic Auth gate + `noindex, nofollow`) runs in a verified `$0/month` Render `Hobby` workspace. Planned production stays on Render (~50–60 EUR/month target budget: paid Web Service + Managed PostgreSQL + Persistent Disk), pending itemized quote and operator approval.

## References

- https://payloadcms.com/docs/getting-started/installation
- https://support.smoobu.com/hc/de/articles/360010836700-Wie-baue-ich-das-Buchungssystem-in-meine-Webseite-ein
- Installed Next.js 16 documentation (`node_modules/next/dist/docs/`).
