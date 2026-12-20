# Administrator guide

## Operator walkthrough | 18 December 2026

Finn uses his own administrator login. Amir demonstrates the first exercise. Finn repeats it independently for the second apartment. Keep public inventory out of training exercises.

1. In Smoobu, locate or create the unit under **Kernfunktionen → Unterkünfte**. Use **Preisgestaltung** for nightly rates and minimum stays. Go to **Kernfunktionen → Buchungssystem → In Webseite integrieren**. Select one unit. Copy only the digits after `apartmentIframe` from the first line. `apartmentIframeAll` means all units. [Smoobu guidance](https://support.smoobu.com/hc/de/articles/360010836700).
2. In `/admin` open **Ferienwohnungen**. Use the plus for a new entry. Enter the unit number and a distinct lowercase slug. Save a draft and reopen. Check imported values if available. Add the description, area and extras. Keep rates, availability and payment information in Smoobu.
3. Under **Bilder** upload JPG, PNG, WebP or AVIF photos up to 25 MiB each. **Mehrere Dateien hochladen** applies this limit to each photo individually. Enter alt text and a private rights note, and release approved files only. If some photos fail, check the library and retry only the missing files. Keep the originals separately. Return to the draft to assign one row per photo. The first approved photo is the cover.
4. Save and reopen the draft. Demonstrate **Änderungen veröffentlichen** in isolation, check the guest page and use the three-dot menu to withdraw it. Calendar closures belong in Smoobu. Never submit a real booking during training.
5. Amir takes only the approved **Impressum** and **Datenschutzerklärung**. In **Seitentexte**, edit or create **Impressum** and **Datenschutz** once each. Keep drafts private until approved. Verify both footer routes and the contact page after publication. Finn maintains later edits.

## Returning from a booking page

On the website, **Zurück zur Wohnung** preserves the search party size for the selected listing. Only the unit selection is sent to the embedded form. Guests choose their actual dates and party size in Smoobu. Opening a copied booking link requires a fresh **Buchen** click.

## Operator settings and photo approvals — 18 December 2026

Finn manages payment methods, payment deadlines, booking terms and cancellations in Smoobu. The developer maintains the integration. A second copy of the terms is optional. With no published CMS entry, **Buchungsbedingungen** shows the path to the offer in Smoobu. Opening this help page makes no booking and loads no external form. A published entry takes precedence. If an old copy exists, Finn should check its accuracy before release.

Finn took the apartment photos. Record the covered files, date of approval and requested attribution once for the set. In **Bilder**, the internal note on each image may reference the same approval. Keep the optional public credit empty if no attribution is requested or required. Give each image a descriptive alternative text. Release only approved images. Do not copy private messages into captions.

## Real listing intake — local review, 18 December 2026

Use these steps after the [staging setup](DEPLOYMENT.md). No real listings have been published by this change. Finn uploads his own images and maintains both listings. No listing questionnaire or photo submission to the developer is needed.

| Owner | Where to edit | Enter once per apartment |
| --- | --- | --- |
| Finn | Smoobu → Unterkünfte | Confirm the real unit ID, name, location, type, guest limit, bedrooms, bathrooms, beds and amenities. Check the calendar and portal assignments for the same unit. |
| Finn | Smoobu → Preisgestaltung and Buchungssystem | Maintain rates by date, minimum stays, closed periods, extra guests, cleaning, deposits, currency, booking rules, payment methods and terms. Check the unit is enabled and appears correctly in Smoobu's own form. |
| Finn | Payload → Ferienwohnungen | Connect the ID to a stable page address. Add the approved description, confirmed floor area, arrival information, house rules and only amenities missing from Smoobu. Review the guest-facing name. |
| Finn | Payload → Bilder | Upload approved pictures with German alt text, rights notes, captions and any required credit. Order the gallery per apartment. |

1. Open **Ferienwohnungen**. Enter the numeric **Smoobu-Unterkunftsnummer** and the **Adresse der Unterseite**. Add the approved description when available. Save as a draft and reopen. When connected, the site imports the guest limit and bedroom count if supplied. A blank draft name can be filled from the account list. Review it for internal labels. Existing titles are preserved. A missing guest limit, bedroom count or title blocks publication.
2. With the API enabled the website refreshes supported facts automatically. Existing capacity and bedroom values remain available during an outage. Verify the saved values after a change. Other absent provider fields stay hidden. The documented [apartment response](https://docs.smoobu.com/) has no floor area, gallery or marketing description field. Leave **Wohnfläche in m²** blank until confirmed. The website does not export its copy or images to Smoobu.
3. In **Bilder**, use **Mehrere Dateien hochladen**. Review rights before checking the release box. A released file can be accessible even when the listing is a draft. In **Bildergalerie**, put the cover first. Two or more approved photos enable arrows and touch navigation on both views. The detail page also provides thumbnails, keyboard navigation and optional playback.
4. After approval, open each published page as a guest. Check the cover, credits, filters, room counts and booking form against the matching unit. When reassigning an ID, check the entire draft again, including saved values, photos and text.

Use a distinct Smoobu number per published listing. A duplicate number is rejected on publication. Compare the unit numbers in the admin list. Drafts can be prepared before the mappings are final.

Enter prices only in Smoobu. Each example uses a stated date range and guest count. Expand varying rates for each night. A base rate can differ from the total due to fees. The guest chooses dates and party size in Smoobu. See [pricing](https://support.smoobu.com/hc/de/articles/360003157139) and [booking engine setup](https://support.smoobu.com/hc/de/articles/360003157159).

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

In the review version, **Buchen** on a detail page opens the selected apartment on `/buchen?unterkunft=<slug>`. Use the button near the price, the bottom button or the navigation. A normal click in the same tab activates Smoobu's `BookingToolIframe.js` once. Opening a copied link, opening a new tab or refreshing requires a fresh click on **Buchen**. Server-side reads for facts and prices are independent of this guest action. A click opens the form without creating a reservation.

Use **Buchen** on the homepage for the full selection. Smoobu handles dates, guest count, availability, totals and confirmation. Confirm the unit in the actual form before proceeding. The initialization URL is for the provider script and cannot serve as a raw iframe `src`.

### Unavailable dates in the Smoobu guest form

On 16 December 2026 we added the following display rule in **Kernfunktionen → Buchungssystem → Einstellungen Buchungssystem → CSS - Individualisiere das Design → Eigenes CSS**. It applies to single-apartment forms across the booking engine. It hides the previous base price and total when the availability error is shown and the booking button is disabled. Smoobu still controls rates, availability and checkout.

```css
/* DAW: unavailable dates */
#book.one-apartment-form:has(.error-message-container:not(.d-none) #availability-validation-error-message):has(#bookingButton.disabled) :is(.basePrice-row,.price-row) { display: none !important; }
```

After changes to the widget or its design, [repeat the two price transitions](TEST_PLAN.md) on both listings and inside the website. The rule depends on Smoobu's markup and browser support for `:has()`. If valid prices disappear or Smoobu fixes the underlying issue, copy the current CSS for safekeeping and remove only the marked comment and the following rule. Preserve the existing `:root` settings. Click outside the field, reload and verify the saved value. Repeat both searches before sign-off. Never enter a replacement price in the website.

### Keeping the selected apartment during a search

To change the dates for the same apartment, use **Anreise**, **Abreise** and **Suche**. The × link now reads **Neue Suche für alle Unterkünfte** with **Reisedaten und Gästezahl werden zurückgesetzt.** in the embedded German offer. It opens [Smoobu's general search](https://support.smoobu.com/hc/de/articles/360015377680). Enter dates and guest count again to compare all units. Confirm the apartment name, dates, guests and total on the offer before proceeding.

To return to the original apartment after a reset, reopen its detail page and choose **Buchen**. Check the current reset behavior with both approved units after deployment.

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

1. Give each apartment a different positive numeric Smoobu ID, up to 20 digits without leading zeros. Use the IDs from the correct Smoobu account. The historical IDs `3587886` and `3587887` are for testing only.
2. The site resolves the published slug on the server. It sends a single configured unit to the booking engine. Additional query parameters cannot override the ID or redirect guests. See [deployment](DEPLOYMENT.md) for per-unit embed settings.
3. If the ID is missing or duplicated, or the embed configuration is invalid, the page displays **Online-Buchung derzeit nicht verfügbar** and **Zum Kontakt**. Fix the mapping before opening bookings. Drafts, unknown slugs, fixtures, empty slugs and repeated `unterkunft` keys return 404.
4. Developer tests use synthetic units and simulated provider data only. Finn manages real inventory and the commercial settings before opening sales.

### Smoobu guest confirmation and operator handover

**Both current listings are for testing only.** Neuastenberg (`3587886`) and Silbach (`3587887`) are examples. The German template `Ihre Buchungsbestätigung | Design Apartments Winterberg` is saved in [Smoobu](https://login.smoobu.com/de/custom-mail) under **Gästeerlebnis → Kommunikation**. On 17 December the operator enabled **Buchung → Sofort senden** for **Gast** on **Webseite** only. Each new matching booking can trigger a real email, including a test booking. Do not send a duplicate manually. Booking.com is excluded.

**Payment handling.** The booking total is the price of the stay. The email makes no statement about funds received. Check payment separately. For bank transfers, provide approved instructions to the relevant guest and verify the actual credit before marking the booking paid. Never request a second payment for a settled stay.

**Company sender.** In **Gästeerlebnis → Kommunikation → Alias & SMTP bearbeiten → Eigener SMTP-Server**, use the approved STRATO mailbox, `smtp.strato.de`, port `465` and `SSL`. Use the company address on `designapartments-winterberg.de` and the name Design Apartments Winterberg. Enter credentials only in the provider dialog. Verify the connection before saving. Keep the Smoobu receiving alias for replies. Check the full `From` address and reply destination in a delivered email. No personal address may be shown. See [Smoobu sender setup](https://support.smoobu.com/hc/de/articles/360003175240-Wie-sende-ich-Nachrichten-von-meiner-eigenen-E-Mail-Adresse) and [STRATO server settings](https://www.strato.de/faq/mail/e-mailserver-adressen-ports-ssl-tls/).

**Business replies.** Under **Alias & SMTP bearbeiten**, keep **Eigener SMTP-Server** selected. The account-wide **Empfangsadresse** now uses the branded Smoobu alias. Keep the approved STRATO sender in place. Compare both addresses in the received message with the handover guide on page 4. Changing the alias affects the whole account. Older messages still contain the original reply address. On 17 December a test reply reached the current alias but appeared under another cancelled reservation using the same mailbox. The previous alias remains untested.

**Before acting on a guest reply.** In **Nachrichten**, compare the quoted booking number, apartment and stay dates with **Buchungen → Mehr anzeigen**. Check the recipient before sending. If details differ, pause any change, cancellation or refund. Confirm the intended reservation without disclosing details of other stays.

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
