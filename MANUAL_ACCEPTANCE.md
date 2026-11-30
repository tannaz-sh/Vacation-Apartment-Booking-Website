# Manual acceptance — content and support revision

The user initially performed these browser checks and confirmed save/publish.
On 30 November the user authorized the agent to continue testing directly.
Automatic browser suites remain available through deliberate CI workflow dispatch;
they are not run on every push.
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
Mark checks passed only with user-reported results or actual observed evidence.
The supplied image passed 22 additional multipart HTTP/media/rendering checks in
an isolated database; the corresponding admin file-chooser flow still needs a
signed-in browser session after the environment reset. It is not marked passed.

Separate acceptance still needed: actual Render/persistence/admin, verified sender
and inbox delivery, approved content/legal text, Smoobu settings/guest experience/
QR confirmation, authorized transaction tests, backups/restore and final release.
The temporary preview disables email sending. Backend tests capture mail locally.
