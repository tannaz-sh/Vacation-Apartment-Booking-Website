# Administrator guide

## Current administration

Payload administration for **Design Apartments Winterberg** at `/admin` (displaying localized view titles with suffix `| Design Apartments Winterberg – Verwaltung` and `noindex, nofollow`) includes support topics, administrator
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

## Smoobu and per-apartment booking mapping

The provided Booking Engine endpoint for account `1947006`
(`https://login.smoobu.com/de/booking-tool/iframe/1947006`) is integrated using
Smoobu's official `BookingToolIframe.js` initializer. No Smoobu network request
occurs until the guest clicks **Buchungsformular laden**; normal form display and
unit selection remain embedded within `/buchen`. The `/de/booking-tool/iframe/...`
endpoint returns widget initialization data and must not be used directly as a
raw iframe `src`.

### Unavailable dates in the Smoobu guest form

On 16 December 2026 we added the following display rule in **Kernfunktionen → Buchungssystem → Einstellungen Buchungssystem → CSS - Individualisiere das Design → Eigenes CSS**. It applies to single-apartment forms across the booking engine. It hides the previous base price and total when the availability error is shown and the booking button is disabled. Smoobu still controls rates, availability and checkout.

```css
/* DAW: unavailable dates */
#book.one-apartment-form:has(.error-message-container:not(.d-none) #availability-validation-error-message):has(#bookingButton.disabled) :is(.basePrice-row,.price-row) { display: none !important; }
```

After changes to the widget or its design, [repeat the two price transitions](TEST_PLAN.md) on both listings and inside the website. The rule depends on Smoobu's markup and browser support for `:has()`. If valid prices disappear or Smoobu fixes the underlying issue, copy the current CSS for safekeeping and remove only the marked comment and the following rule. Preserve the existing `:root` settings. Click outside the field, reload and verify the saved value. Repeat both searches before sign-off. Never enter a replacement price in the website.

### Keeping the selected apartment during a search

To change the dates for the same apartment, use **Anreise**, **Abreise** and **Suche**. The × link now reads **Neue Suche für alle Unterkünfte** with **Reisedaten und Gästezahl werden zurückgesetzt.** in the embedded German offer. It opens [Smoobu's general search](https://support.smoobu.com/hc/de/articles/360015377680). Enter dates and guest count again to compare all units. Confirm the apartment name, dates, guests and total on the offer before proceeding.

To restore the filter, reopen the desired apartment from the website and use **Verfügbarkeit prüfen** followed by **Buchungsformular laden**. Keep the general search available for guests comparing units. Recheck both paths with the final listings.

### German reset link in embedded offers

On 16 December 2026 we added the following block below the price rule in **Eigenes CSS** in the same booking system settings. This change labels the existing link for all matching embedded German offers. Its destination and reset behavior stay the same. The widget declared English even with German text, so the selector uses the German first-name placeholder. It reads no field values. Changes to the placeholder, classes or link target may cause the original icon to appear alone.

```css
/* DAW: German search reset */
body.iframe #book.one-apartment-form:has(input[placeholder="Vorname"]) #check-availability-container > a.show-in-iframe[href$="?theme=booking-tool"] {
  display: flex;
  flex-direction: column;
  position: relative;
  width: fit-content;
  max-width: 100%;
  min-height: 44px;
  padding: 2px 0 2px 24px;
  margin-bottom: 12px;
  line-height: 0.25;
  color: #214da6;
  text-decoration: none;
}
body.iframe #book.one-apartment-form:has(input[placeholder="Vorname"]) #check-availability-container > a.show-in-iframe[href$="?theme=booking-tool"] > i.fa-times-circle {
  top: 5px;
  left: 0;
  right: auto !important;
}
body.iframe #book.one-apartment-form:has(input[placeholder="Vorname"]) #check-availability-container > a.show-in-iframe[href$="?theme=booking-tool"]::before {
  content: "Neue Suche für alle Unterkünfte";
  line-height: 1.4;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}
body.iframe #book.one-apartment-form:has(input[placeholder="Vorname"]) #check-availability-container > a.show-in-iframe[href$="?theme=booking-tool"]::after {
  content: "Reisedaten und Gästezahl werden zurückgesetzt.";
  line-height: 1.4;
  font-size: 14px;
  color: #465366;
}
body.iframe #book.one-apartment-form:has(input[placeholder="Vorname"]) #check-availability-container > a.show-in-iframe[href$="?theme=booking-tool"]:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
/* DAW: end German search reset */
```

To undo the label, copy the full CSS first. Remove only the block between the two German search reset comments, including the comments. Keep the price rule and the original design. Click outside the field and verify the saved value in a fresh settings view. [Retest the link and price changes](TEST_PLAN.md) after any design update.

### Linking CMS apartments to Smoobu (`Smoobu-Unterkunftsnummer`)

Each published apartment detail page (`/ferienwohnungen/<slug>`) links its
**Verfügbarkeit prüfen** button to `/buchen?unterkunft=<slug>`:

1. **Mapped apartment (`Smoobu-Unterkunftsnummer` set):** In `/admin` under
   **Ferienwohnungen**, enter the property's numeric Smoobu unit ID in
   **Smoobu-Unterkunftsnummer** (`smoobuApartmentId` — positive digits only, up to
   20 digits). The IDs `3587886` and `3587887` are for testing only. Invalid
   formats such as `0`, leading zeros, negative numbers, or URLs/query strings are
   rejected. On `/buchen?unterkunft=<slug>`, the page displays the apartment's
   heading, offers an **Alle Unterkünfte durchsuchen** link back to general
   `/buchen`, and limits the initial Smoobu search to that unit via the official
   `apartmentGroups[]=<smoobuApartmentId>` filter. Visitor-supplied query parameters
   (`apartmentId`, `apartmentGroups[]`, `redirect`, `url`) are never forwarded.
2. **Published apartment without `Smoobu-Unterkunftsnummer`:** If a published
   apartment leaves **Smoobu-Unterkunftsnummer** empty (or if the booking embed URL
   configuration is invalid), `/buchen?unterkunft=<slug>` deliberately does **not**
   fall back silently to all accommodations. Instead, it displays **Online-Buchung
   derzeit nicht verfügbar** (confirming no reservation was made) together with
   working links to **Alle Unterkünfte durchsuchen** (`/buchen`) and **Zum Kontakt**
   (`/kontakt`). Populate and verify **Smoobu-Unterkunftsnummer** before publishing
   any production listing intended for online booking.
3. **Unpublished, unknown, or fixture slugs:** Draft apartments, unknown slugs,
   empty or repeated `unterkunft` query parameters, and development fixtures return
   `404` (**Seite nicht gefunden**) without exposing unpublished content or
   initializing the booking widget.

Configure apartment inventory, language, currency, dates, production rates,
minimum stays, mandatory fees, cancellations, payment methods and confirmation
messages directly inside Smoobu (replacing any temporary QA test rates prior to
launch). Verify end-to-end checkout, payment-provider handoffs, and genuine
booking confirmations under an agreed operator test procedure before go-live.

### Smoobu guest confirmation and operator handover

**Both current listings are for testing only.** Neuastenberg (`3587886`) and Silbach (`3587887`) are examples. The German template `Ihre Buchungsbestätigung | Design Apartments Winterberg` is saved in [Smoobu](https://login.smoobu.com/de/custom-mail) under **Gästeerlebnis → Kommunikation**. On 17 December the operator enabled **Buchung → Sofort senden** for **Gast** on **Webseite** only. Each new matching booking can trigger a real email, including a test booking. Do not send a duplicate manually. Booking.com is excluded.

**Payment handling.** The booking total is the price of the stay. The email makes no statement about funds received. Check payment separately. For bank transfers, provide approved instructions to the relevant guest and verify the actual credit before marking the booking paid. Never request a second payment for a settled stay.

**Company sender.** In **Gästeerlebnis → Kommunikation → Alias & SMTP bearbeiten → Eigener SMTP-Server**, use the approved STRATO mailbox, `smtp.strato.de`, port `465` and `SSL`. Use the company address on `designapartments-winterberg.de` and the name Design Apartments Winterberg. Enter credentials only in the provider dialog. Verify the connection before saving. Keep the Smoobu receiving alias for replies. Check the full `From` address and reply destination in a delivered email. No personal address may be shown. See [Smoobu sender setup](https://support.smoobu.com/hc/de/articles/360003175240-Wie-sende-ich-Nachrichten-von-meiner-eigenen-E-Mail-Adresse) and [STRATO server settings](https://www.strato.de/faq/mail/e-mailserver-adressen-ports-ssl-tls/).

**Business replies.** Under **Alias & SMTP bearbeiten**, keep **Eigener SMTP-Server** selected. The account-wide **Empfangsadresse** now uses the branded Smoobu alias. Keep the approved STRATO sender in place. Compare both addresses in the received message with the handover guide on page 4. Changing the alias affects the whole account. Older messages still contain the original reply address. On 17 December a test reply reached the current alias but appeared under another cancelled reservation using the same mailbox. The previous alias remains untested.

**Before acting on a guest reply.** In **Nachrichten**, compare the quoted booking number, apartment and stay dates with **Buchungen → Mehr anzeigen**. Check the recipient before sending. If details differ, pause any change, cancellation or refund. Confirm the intended reservation without disclosing details of other stays. Use **Hilfe → Ein Ticket eröffnen** for unresolved matching errors. Share only necessary references through the private support channel.

**Total and guest guide.** For these EUR rates keep `[price] €` in the template. Recheck the label if the currency changes. Place `[guestAppLink]` on its own line with a reminder to keep the link private. Smoobu inserts a personal URL for the stay. The tested template uses the link option and has no separate QR image. See [Smoobu’s guest guide instructions](https://support.smoobu.com/hc/de/articles/360017241879-Wie-richte-ich-meine-digitale-G%C3%A4stemappe-ein). Check each actual address and map pin under **Kernfunktionen → Webseiten-Baukasten → Unterkünfte → Details & Fotos**. Keep entry codes and key instructions out of the guide.

**Check what guests can see.** During an approved test, open the URL in the delivered message while the booking is active. Verify the unit, dates, guest and map. Restore the agreed scope and trigger if temporarily changed, cancel the test and reopen that same link in a new tab. Also reload the original tab. The verified response was “Die Gästemappe ist nicht mehr verfügbar.” The internal host preview can show sample information. Never paste the personal URL into reports, screenshots or a third-party QR service.

**Before releasing the real listings**

1. Before adding or replacing listings, pause the template with **Nur manuelles Senden** and verify the saved state. Smoobu currently labels both selected units **Alle Unterkünfte**. Confirm the name and ID of each real unit in Smoobu. Match each one to **Ferienwohnungen → Smoobu-Unterkunftsnummer** in Payload. Verify the booking form opens the intended unit.
2. In the template, replace both test entries under **Anwendungsbereich → Unterkünfte** with the real units. Limit **Buchungsportale** to **Webseite** and select **Gast** as recipient. Check the guest, unit, dates, party size, total and booking reference. Save with **Nur manuelles Senden** and verify the list.
3. Only after explicit operator approval, change **Auslöser, Zeitpunkt und Regeln** to **Buchung** and save. This applies to all matching new bookings. Repeat the [controlled retest](TEST_PLAN.md) for the real listings and check both the conversation and the destination mailbox before cancelling. Verify the calendar is free again.
4. To pause automatic delivery or if the retest fails, restore **Nur manuelles Senden**, save and check the template list. Record any remaining issue in [QA_STATUS.md](QA_STATUS.md).

## Still planned

Apartment/gallery/page/SEO editing, real photography, legal text, approved guest
answers, mail delivery, backups and restore rehearsal remain separate open tasks.
Do not publish placeholders as a finished customer service.
