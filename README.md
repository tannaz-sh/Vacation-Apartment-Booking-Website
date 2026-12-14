# Design Apartments Winterberg

German holiday-rental website for **Design Apartments Winterberg** (Winterberg, Sauerland). Work in progress; not production-ready. *(Technical package and existing staging resource identifiers such as `rf-sauerland-immobilien` and `rf-sauerland-form-test-cjwe` are intentionally retained unchanged).*

## Run

Use Node 24.22.3 and pnpm 11.25.0. Dependencies are locked.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://127.0.0.1:3000. Use `.env.example` as the configuration reference.
`DEVELOPMENT_FIXTURES=true` enables labeled apartment examples only in development;
production excludes them. Approved apartment content has not been supplied.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
# Dedicated local test database only; never point this at customer data.
TEST_DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:5432/support_review_test pnpm test:cms
pnpm exec playwright install chromium
pnpm test:e2e
```

The CMS test runs real migrations, auth/access checks and HTTP boundary checks
against the built application. It requires the exact isolated database name
`support_review_test` on localhost. CI provisions a disposable PostgreSQL service.

## Implemented in the current review

- **Design Apartments Winterberg** public brand identity (`505e10b`), customer-supplied
  homepage mountain/tree hero artwork (`/design-apartments-winterberg.jpg`), compact
  mobile help trigger (`<= 700px`), and localized Payload Admin view titles
  (`| Design Apartments Winterberg – Verwaltung`).
- Account-provided Smoobu Booking Engine (`1947006`) embedded inline on `/buchen`
  and per-apartment `/buchen?unterkunft=<slug>` (`apartmentGroups[]` mapping via
  `smoobuApartmentId`, `95840c04`), loaded on guest request with honest loading/failure
  states and verified on physical iOS Safari (`dep-dcdgive1egvs73adaqtg`) with
  temporary QA test rates (`Neuastenberg` & `Silbach`). No independent local
  checkout or price calculation exists.
- Payload `3.94.1` + PostgreSQL `17` CMS across all five collections (`admins`,
  `support-topics`, `media`, `apartments`, `pages`) with draft/publish isolation,
  version history, SEO metadata, multi-image bulk upload (`MULTI-IMG`), approval-gated
  private media streaming, protected advisory-locked first-admin bootstrap, and
  `>= 14`-character admin password enforcement across create, update, and password reset.
- Floating contextual support panel (`support-topics`) and `/faq` with expandable
  Q&As, keyboard close/focus return, and contact link.
- Hardened contact endpoint (`POST /api/kontakt`), concurrent-submit protection &
  unconfirmed-delivery handling (`ContactForm`), PostgreSQL HMAC rate limiting
  (`mail_rate_limits`), and configurable TLS SMTP / Resend mail adapter (verified
  locally over TLS 1.3 SMTP; kept disabled on staging via `CONTACT_ENABLED=false`
  until live sender and privacy notice are approved).
- Private HTTP Basic Auth-protected Render Free staging (`rf-sauerland-form-test-cjwe`,
  Frankfurt, `$0/month` `Hobby` workspace).

See [ADMIN_GUIDE.md](ADMIN_GUIDE.md) for CMS operations, [QA_STATUS.md](QA_STATUS.md)
and [TEST_PLAN.md](TEST_PLAN.md) for current verification (`505e10b` locally;
`dep-dcdgive1egvs73adaqtg` / `41373bc` on Render staging), and
[DEPLOYMENT.md](DEPLOYMENT.md) / [TASKS.md](TASKS.md) for all remaining open
release prerequisites (staging rollout of `505e10b`, paid Render Persistent Disk &
backup/restore, live external email `LOCAL-LIVE-CONTACT`/`LOCAL-LIVE-RECOVERY`/`MAIL-LIVE`,
approved customer copy/licensed photography & German legal texts, production Smoobu
rates/transactions/confirmation/QR `SMOOBU-TX-CONFIRM`, and final client acceptance).
No real reservation, successful external email delivery, or paid Render upgrade has
been executed.

## Verification and delivery

The authorized `review/quality-gate` branch is published exclusively to
`tannaz-sh/Vacation-Apartment-Booking-Website` as `pashmak2233`.
See [QA_STATUS.md](QA_STATUS.md) and [TEST_PLAN.md](TEST_PLAN.md) for verified
staging, Smoobu, local TLS SMTP, and CI results, and [QUALITY_REVIEW.md](QUALITY_REVIEW.md)
for preserved historical milestones. No default-branch merge or production
deployment is authorized or performed.
