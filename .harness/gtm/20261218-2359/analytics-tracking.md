# Measuring first tutorials

> Changed on December 29, 2026: the server no longer sends `booking_confirmed`. Count paid sessions in Stripe. The text below records the earlier setup; the browser signals still apply.

Use confirmed paid checkouts for the primary outcome. Reconcile the Stripe records with the server's booking_confirmed events after launch. The webhook checks the configured tutor Payment Link and paid status. A signed fixture verifies that a failed capture returns a retryable response and the retry sends the same event ID and amount. External analytics delivery remains unverified. The current event does not establish first-time customer status. Determine repeat bookings in the authorized transaction system.

| Signal | Interpretation |
| --- | --- |
| click_book_cta | The hero action was activated. Direct links into #book may skip this. |
| view_book_section and view_final_cta | Browser intersection observations, once per mounted session. They do not prove attention. |
| click_pay_link | Attempt after local validation, before the booking POST. Retries can repeat. |
| booking_confirmed | Server event for a paid checkout, deduplicated using the Stripe event. Neither an email notification nor viewing the receipt establishes payment. |

Client capture requires opt-in and configuration. Respect GPC and DNT, disable autocapture and recording, and exclude form values from funnel events. The server confirmation path is separate. Verify test-mode delivery, retries, opt-out and reporting isolation before launch. Compare weekly counts of first paid sessions and checkout attempts separately. Consent coverage and cross-origin boundaries prevent reliable attribution from dividing these totals.

## December 19 sandbox check

Dobeu Tech Solutions LLC test mode recorded one completed, paid USD 249.00 Checkout Session for the tutorial. The browser returned to /request-received. Stripe produced checkout.session.completed with live mode off. A local replay of the selected event fields, signed with a fixture secret, passed the failed-capture and successful-retry assertions with an identical deduplication ID.

This check started at hosted checkout. It did not submit the booking form or send mail. The account had no dedicated tutor test endpoint. Configure the preview endpoint and an isolated PostHog project, then run the form through checkout with an approved test inbox. Verify one delivered booking notice and one deduplicated server event. Do not repurpose other projects’ webhook destinations.
