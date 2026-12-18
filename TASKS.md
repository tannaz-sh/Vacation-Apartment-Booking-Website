# Actionable backlog

## Current status & remaining release prerequisites — 18 December 2026

Authoritative QA evidence and scores for **Design Apartments Winterberg**: [QA_STATUS.md](QA_STATUS.md) (`505e10b` on `review/quality-gate`; last documented staging deployment `dep-dcg9epmc6qcc73e57p4g` / `866b014`), [TEST_PLAN.md](TEST_PLAN.md), [DEPLOYMENT.md](DEPLOYMENT.md), and [DECISIONS.md](DECISIONS.md). All sections dated 19–30 November 2026 below are preserved strictly as **historical implementation milestones**.

### Completed & verified in staging / isolated local QA (not production sign-off)

- [x] Payload `3.94.1` + PostgreSQL `17` collections (`admins`, `support-topics`, `media`, `apartments`, `pages`), draft/publish isolation, version history, SEO fields, approval-gated media streaming (`Cache-Control: private, no-store`), reference-deletion protection, and multi-image bulk upload/ordering/revocation (`MULTI-IMG`, `9/10` on Render staging, 6 Dec).
- [x] Advisory-locked staging admin bootstrap in `start:host` (`4bd93b4`) and `>= 14`-character admin password minimum across `create`, `update`, and `resetPassword` (`fe40e84`).
- [x] Contact form concurrent-submit lock, input preservation on error, and honest unconfirmed-delivery messaging on dropped responses (`756bb44`), plus configurable SMTP (`465`/`587`, `requireTLS: true`) / Resend adapter and PostgreSQL HMAC rate limiting (`mail_rate_limits`), verified end-to-end locally over real TLS `1.3` SMTP (`CONTACT-LOCAL-SMTP-TLS`, `RECOVERY-LOCAL` `9/10`).
- [x] Hosting architecture decision (`DECISIONS.md`, 4 Dec): keep web runtime, managed PostgreSQL, and durable media on **Render** using a **Render Persistent Disk** (`MEDIA_STORAGE=local`; `R2-LIVE` superseded/not selected; optional `MEDIA_STORAGE=s3` code retained disabled). Read-only Render workspace check (6 Dec) confirmed `Hobby` tier (`$0/month` base fee, `$0` spend limit) with only Free staging web + Free Postgres (expires `31 December 2026`).
- [x] Smoobu account `1947006` `Professional Pre-paid` subscription active; embedded `/buchen` search and per-apartment `/buchen?unterkunft=<slug>` scoping via `apartmentGroups[]` (`95840c04`) verified locally (`MAP-*` `9/10`) and on physical **iPhone 17 Pro (`iOS 27.2.1`, native Apple Safari)** on Render (`dep-dcdgive1egvs73adaqtg`: `DEVICE-SAFARI` `8/10`, `DEVICE-TOUCH` `9/10`, `DEVICE-HEALTH` `9/10`, `DEVICE-SAFARI-LISTINGS` `9/10`, `SAFARI-MAP` `9/10`, `SAFARI-NAV` `9/10`) using temporary QA test rates (`100 EUR`/night `10.–13.02.2027`).
- [x] **Design Apartments Winterberg** branding, customer-supplied homepage hero artwork (`/design-apartments-winterberg.jpg`), compact `<= 700px` mobile help icon leaving search `<select>` arrows uncovered, and localized Payload Admin view titles (`| Design Apartments Winterberg – Verwaltung` with `noindex, nofollow`) verified across Chromium & WebKit (`BRAND-BUILD`, `BRAND-NAME`, `BRAND-HERO`, `BRAND-NAV` all `9/10`) and pushed to `review/quality-gate` (`505e10b`).

- [x] Staging branding rollout, paid PostgreSQL and Persistent Disk provisioning, media persistence after restart and redeploy, and isolated STRATO contact and recovery were verified on 14–15 December. See [QA_STATUS.md](QA_STATUS.md) for scope. The 6 December Free plan and database expiry above are historical.
- [x] Both Smoobu guest forms defaulted to invoice by bank transfer and offered pay on arrival. Valid three- and four-night stays showed EUR 300 and EUR 400. Local application checks passed on 16 December.

- [x] **SMOOBU-STALE-TOTAL — direct guest display (8/10).** On 16 December the [Smoobu rule](ADMIN_GUIDE.md#unavailable-dates-in-the-smoobu-guest-form) hid both stale prices on both units at desktop and phone widths. Valid quotes returned. The underlying values remain in hidden provider elements.

- [x] **Live Smoobu widget on a local host — 16 December (9/10).** The two mapped searches and the general list passed the date sequence at both widths. All four scoped detail checks passed. Desktop availability boundaries and guest counts passed for the test inventory. See [test results](QA_STATUS.md).

- [x] **German search reset and general Render booking page (9/10 each).** The embedded offer now identifies the return to all properties and warns about resetting dates and guest count. Both units passed the [hosted price and navigation sequence](TEST_PLAN.md) on desktop and phone widths on 16 December.

- [x] **Automatic guest confirmation, 17 December.** Enabled and verified the saved **Buchung → Sofort senden** rule for both test units on the website channel only. Check scope again before adding or replacing units. Delivery with production listings remains open.

### Launch priorities — 18 December 2026

1. **Prepare the site while content is pending.** Keep staging private. The source at `f0a26c3` always shows the development notice in `src/app/(website)/layout.tsx`, blocks every crawler in `src/app/robots.ts` and returns an empty sitemap in `src/app/sitemap.ts`. Prepare production behavior behind the launch controls. Verify staging stays protected and the approved public configuration lists only published URLs. No live cutover or runtime test was performed during this review.
2. **Collect the operator's inputs in parallel.** Obtain the two real apartment records and photos, rates, restrictions, payment and cancellation rules, final legal and contact copy and approval for the About draft. Confirm whether the guest guide link meets the QR requirement.
3. **Run one focused acceptance round.** Verify each real apartment through the website, Smoobu, calendar and guest confirmation. Check reply assignment, hosted contact and admin recovery. Keep the skipped bank transfer unscored. No repeat PayPal charge is needed to verify the existing receipt. Complete portal sync before opening inventory on Booking.com.
4. **Agree on recovery and handover.** The operator plans to set up separate backups on the client computer after launch. [Deployment](DEPLOYMENT.md) still calls for an encrypted recovery rehearsal before release. Resolve the timing and name the responsible operator before sign-off. The synthetic run does not cover recovery of actual Render data. Confirm access, costs, domain, HTTPS and final acceptance.

The checklist below tracks the individual items. See [QA status](QA_STATUS.md) and [test evidence](TEST_PLAN.md) for completed work.

### Remaining release prerequisites (all open)

- [ ] **Hosted entry from each CMS apartment.** The Render listing page currently has no published apartment links. After approved publication, follow both mapped detail links and repeat the [hosted booking checks](TEST_PLAN.md) on desktop and phone widths. Confirm the selected heading remains clear when a guest starts a general search. Use approved rates and real mappings. Leave test listings unpublished.
- [ ] **Hosted mail and ownership.** After operator approval of the privacy page and recipient, verify hosted contact and recovery delivery, create the customer admin, remove temporary bootstrap settings and retire review access.
- [ ] **Operating costs.** Keep paid staging resources unchanged. Review the existing recurring costs with the operator before launch. No additional resource or upgrade is authorized.
- [ ] **Media on real listings.** After authorized uploads, verify original images, previews, ordering and public approval for both units.
- [ ] **Backups and recovery.** Paid staging readiness and synthetic tests are documented. Actual Render restore tracks remain open. Coordinate separate copies, retention and restore steps with Finn.
- [ ] **About page.** The operator confirmed the saved German draft on 18 December. Keep it private until approved. After publication check the text and metadata on `/ueber-uns`. See [test plan](TEST_PLAN.md).
- [ ] **Approved customer content & licensed photography:** replace all development/placeholder copy with approved German rental texts for **Design Apartments Winterberg** (`home`, `ueber-uns`, `kontakt`, `support-topics`/`/faq`, SEO metadata) and upload 7–10 licensed landscape photos per real apartment with alt/rights/approval.
- [ ] **Approved legal notices:** publish operator-supplied `Impressum` (§ 5 DDG), `Datenschutzerklärung` (GDPR + Smoobu AVV), and `Buchungsbedingungen`/AGB (§ 312g Abs. 2 Nr. 9 BGB no-withdrawal notice, PAngV total-price compliance).
- [ ] **Booking.com opening (BOOKING-COM-SYNC).** Confirm which real listings Finn wants to open and match each Booking.com property and room to the approved Smoobu unit. Confirm cancellation policies, collection and payouts in the Extranet. Reconcile bookings and manual closures, verify production rates and run the [calendar checks](TEST_PLAN.md) before opening sales. Smoobu still showed “Verbinden” on 17 December.
- [ ] **Smoobu production setup & transaction/QR verification (`SMOOBU-TX-CONFIRM`):** replace temporary `100 EUR` QA rates/capacities with approved production rates, seasonal rules, mandatory fees/cleaning/taxes, cancellation policies, and OTA connections; treat `3587886` and `3587887` as test records only. Verify each real `smoobuApartmentId` in the CMS and update the template scope. The [controlled pay-on-arrival check](TEST_PLAN.md) passed for automatic delivery on one test unit. STRATO sender, inbox receipt, manual reset, cancellation and availability were verified. The follow-up verified the branded reply alias in the email, the EUR label and personal guide access before and after cancellation. No QR image was included. Obtain operator acceptance of the link, verify the real addresses and map pins, repeat checkout and delivery for the real units with approval and follow the reply issue below. Confirm which methods and default Finn wants at launch. On 17 December both direct forms offered PayPal, invoice (selected) and pay on arrival. Stripe card was disabled in Smoobu. The EUR 2.00 Silbach invoice booking, date block, cancellation and release passed. No invoice was generated. Confirm payment instructions and invoicing before opening sales. The EUR 2.00 Neuastenberg PayPal checkout, receipt, calendar block and release passed. Both bookings were cancelled and the temporary code was removed. The recipient reported EUR 1.55 credited. No repeat charge is needed. Verify any refund separately and keep decline handling open.
- [ ] **SMOOBU-REPLY — incorrect reservation matching (4/10).** The branded alias received the reply, but it appeared on another cancelled stay with the same mailbox, unit and arrival. Review Smoobu guidance and retest with approval. Verify the quoted reference and dates manually before acting. Active stays and the previous alias remain untested. See [test evidence](TEST_PLAN.md).

- [ ] **Guest payment instructions before launch.** The operator skipped the live bank transfer test. Keep it unscored. Confirm who sends transfer details and reconciles receipts. Verify the approved payee, bank details, amount, reference and due date for invoice guests. Keep paid PayPal guests free of further payment requests and distinguish pay on arrival. Check delivery on the final units with approval. See the [message review](TEST_PLAN.md).
- [ ] **Final cross-device audit, domain cutover & client acceptance:** complete final visual & accessibility audit with customer content/branding on physical mobile/tablet/desktop devices (including Android Chrome & iOS Safari), disable staging Basic Auth (`STAGING_MODE=false`), bind production domain + HTTPS, enable indexing (`SITE_INDEXABLE=true` + `robots.ts`) only upon launch sign-off, obtain formal client acceptance, and start 30-calendar-day post-launch support.

---

## Historical snapshot — 30 November 2026 (preserved history)

- [x] Apartment, image and page collections with protected editing and draft isolation.
- [x] Published listings/details/galleries and approved page/legal content rendering.
- [x] Configurable contact/recovery transport, shared quotas and backend tests.
- [x] Render host command, health endpoint and private staging access preparation.
- [x] Isolated migrations and 74 backend assertions; 11 unit/config/adapter tests; build/typecheck/lint.
- [ ] User browser acceptance using MANUAL_ACCEPTANCE.md (browser CI now opt-in).
- [ ] Inspect existing Render service; configure persistent database/media/admin.
- [ ] Configure approved sender and verify real inbox delivery and recovery.
- [ ] Obtain approval for the real content, Smoobu configuration, guest guide format and final release.

Older implementation entries below are superseded where applicable. Hosting,
customer assets and external acceptance are not completed by isolated tests.

## Historical quality gate snapshot (2026-11-29)

Latest source of truth: [QUALITY_REVIEW.md](QUALITY_REVIEW.md),
[TEST_PLAN.md](TEST_PLAN.md) and [WORK_LOG.md](WORK_LOG.md). Older milestones below
are historical; do not read them as current acceptance or a new delivery promise.

- [x] Embed supplied Smoobu account form in the website with official initializer.
- [x] Verify actual initial provider form loads in Cloud Browser without redirect.
- [x] Add floating support topic/Q&A panel scoped by page and section label.
- [x] Add Payload support/admin collections, draft/publish and protected bootstrap.
- [x] Verify real PostgreSQL and HTTP auth/CRUD/draft/write/CSRF restrictions (37 checks), including protected admin page output.
- [x] Verify desktop support interactions with labeled isolated test records.
- [x] Update setup/configuration/CI and preserve previous contact fixes.
- [x] Complete real admin form workflows and responsive browser suite in Chromium (desktop/tablet/mobile emulation); final customer design acceptance remains separate.
- [ ] Configure persistent hosting/database/customer admin and recovery transport.
- [ ] Obtain approved content, finish broader CMS/mail features and provider acceptance.
- [x] User approved test-branch push to tannaz-sh/Vacation-Apartment-Booking-Website only (2026-11-23).
- [x] Publish the authorized review branch as pashmak2233 and execute real remote CI.

## Foundation slice
- [x] Inspect empty workspace and remote; clone; create feature branch.
- [x] Create handoff docs and rental-only agent rules.
- [x] Next.js/TypeScript/Tailwind routes and German rental-only preview; visual direction adapted from supplied screenshots.
- [x] Marketing content adapter, explicitly labeled development fixtures, capacity/amenity filters.
- [x] Initial unavailable/link boundary, now replaced by embedded Smoobu form.
- [x] Contact client/server validation and fail-closed delivery endpoint.
- [x] Approved-answer-only FAQ search with unknown-answer fallback.
- [x] Error/404/loading/empty states and noindex defaults.
- [x] Foundation typecheck/lint/unit/build and 18 browser checks passed; visual-slice verification follows.
- [x] Commit and push the authorized review branch to tannaz-sh.

## Next: design and CMS (days 1–6)
- [x] Obtain and inspect user-supplied desktop/mobile screenshots; implement rental-adapted visual direction.
- [ ] Obtain separate approved photo/font assets; replace clearly marked image slots and verify final fidelity.
- [x] Architecture direction approved: Payload + PostgreSQL + Node host; no service purchases.
- [ ] Select/approve host and operational budget; verify Payload/runtime compatibility.
- [ ] Add Payload collections: users, media, apartments, pages, FAQs; versions/drafts and SEO fields.
- [x] Implement server-side access for support/admin collections; other CMS collections remain planned.
- [ ] Configure private preview URLs/session, publish invalidation, migrations and backups.
- [x] Test support anonymous draft/write denial and admin CRUD/publishing with isolated PostgreSQL.
- [ ] Rehearse database restoration.
- [x] CI checks with disposable PostgreSQL and Chromium.
- [ ] Approved persistent private staging.

## Public pages/content (days 7–13 and 19–22)
- [ ] Client inventory/count, real photos/rights, galleries, alt/order/featured, amenities/capacity/arrival/rules.
- [ ] Rental-only rewrite of all sales copy, including home/about/contact/footer/detail/filter modules.
- [ ] Approved FAQ, host bio, operator contact/legal text; no invented policies.
- [ ] Verified inbox/mail transport, durable rate limiter and privacy/retention policy; actual delivery tests.
- [ ] Per-route approved SEO/canonicals; sitemap published records only; enable indexing only at launch acceptance.

## Smoobu (days 14–18)
- [x] Receive official non-secret Booking Engine embed for account 1947006.
- [ ] Verify operator account setup and apartment mapping.
- [ ] Verify dates, capacity, minimum stays, mandatory fees/taxes, seasonal rates and cancellation settings.
- [ ] Ask provider about cleaning tiers; no local workaround.
- [ ] Verify payment handoff and genuine confirmation via agreed test facility; no unauthorized live booking.
- [ ] Determine supported guest overview capability; otherwise omit.

## QA and delivery (days 23–30)
- [ ] Mobile/tablet/desktop visual/accessibility audit against actual design.
- [ ] Provider outage, failed payment and confirmation test procedure/results.
- [ ] Client acceptance; approved corrections; backups/restore/rollback rehearsal.
- [ ] Separate production deployment authorization, DNS/HTTPS/monitoring verification and admin handover.
- [ ] Begin agreed 30-calendar-day technical support after delivery.

Target is 30 working days, dependent on access, content and approvals. No schedule completion claims.

Final current-slice checks (historical foundation snapshot, 19–29 November 2026): lint, TypeScript, production build, 4 domain tests and 24 browser tests passed. Local production preview: http://127.0.0.1:3000. Historical result only: subsequent apartment/media/page CMS, configurable SMTP/Resend transport, local TLS 1.3 mail/recovery verification, and Render staging checks are documented in the 6 December 2026 section above and in [QA_STATUS.md](QA_STATUS.md) (`MAIL-LIVE` external inbox delivery remains an open release prerequisite).

- [x] Local commits saved on feat/rental-foundation; working tree verified clean before delivery notes.
- [x] Historical push blocker resolved through authorized GitHub browser access; remote CI executed.
