# Manual acceptance — content and support revision

> **Ownership & current status (updated 3 December 2026):** Reusable test steps and expected outcomes live below. Live test status, scores, and blockers are tracked in [QA_STATUS.md](QA_STATUS.md); the permanent task split and access rules are in [ANTIGRAVITY_HANDOFF.md](ANTIGRAVITY_HANDOFF.md). **Antigravity** executes all frontend, backend, integration, and acceptance checks and maintains GitHub QA documentation; **Codex** handles code fixes, deployments, and targeted test assignments.

Historical note: The user initially performed browser checks and confirmed save/publish; on 30 November the user authorized direct agent testing before formalizing Antigravity QA ownership. Automatic browser suites remain available through deliberate CI workflow dispatch; they are not run on every push.
Use temporary test records. Do not make real bookings, payments or guest messages.

| Check | Action | Expected result |
| --- | --- | --- |
| Navigation | Open home, apartments, booking, FAQ and contact; repeat in a narrow window. | Pages load; navigation and support button remain usable. |
| FAQ draft | In `/admin`, create a support topic with a question and answer; save a draft. | Guests cannot see the draft. |
| FAQ scope | Publish it for the booking page; open that page and another page. | It appears only in the chosen scope and displays the saved answer. |
| FAQ changes | Edit, add/remove questions, unpublish and delete the test topic. | Changes appear after reloading; unpublished/deleted content disappears. |
| Apartment | Create a labelled test apartment with capacity and amenities; draft, then publish. | Draft is private; published record has a working detail URL and filters. |
| Images | Upload an owned test image with alt text and rights note; attach, approve, reorder and revoke. | Only approved images appear; descriptions/order match; revocation hides the file. |
| Page | Draft an About page, then publish and edit it. | Draft stays private; published text appears on `/ueber-uns`. |
| Cleanup | Delete test records; remove image references before deleting the image. | Test content disappears; deleting an image still in use is blocked. |

Report each row as `OK` or `Error + action + observed result`.

## Smoobu booking prerequisites and NAV-1 booking retest

Preconditions: use a network that can reach `*.onrender.com`. The operator's university WLAN blocks the Render edge (TCP 443 times out); a timeout there is not a service failure. The operator signs into Smoobu personally; never record credentials.

| Check | Action | Expected result |
| --- | --- | --- |
| SMOOBU-ACCOUNT | Log into Smoobu and open the dashboard. | No redirect to `/billing/new-plans`; no "Testphase ist vorbei" banner; menu items not labelled "Nur für Professional-Konten". |
| SMOOBU-CONFIG | Read-only: Core functions > Booking system and Integrate into website. | Booking system enabled; preview renders a form; intended units selected with prices; "Ergebnisse in einem neuen Browser-Tab öffnen" disabled; public embed URL equals `https://login.smoobu.com/de/booking-tool/iframe/1947006`, otherwise send the new snippet to Codex. |
| SMOOBU-PROBE | `GET https://login.smoobu.com/de/booking-tool/iframe/1947006` | HTTP 200 with non-empty `html`. `{"html":"","success":true}` means the provider serves no form; stop and do not run website retests. |
| HEALTH | `GET /api/health` before and after the retest. | 200 `{"status":"ok"}`; no restart/OOM in Render events. |
| NAV-1 booking | Open `/buchen` on desktop and at 375px; click to load; choose dates/guests; search. | Exactly one usable iframe; results stay embedded on the website; no horizontal overflow; no relevant console/network errors. Never submit a booking or payment. |
Mark checks passed only with user-reported results or actual observed evidence.
The supplied image passed 22 additional multipart HTTP/media/rendering checks in
an isolated database; the corresponding admin file-chooser flow still needs a
signed-in browser session after the environment reset. It is not marked passed.

Separate acceptance still needed: actual Render/persistence/admin, verified sender
and inbox delivery, approved content/legal text, Smoobu settings/guest experience/
QR confirmation, authorized transaction tests, backups/restore and final release.
The temporary preview disables email sending. Backend tests capture mail locally.
