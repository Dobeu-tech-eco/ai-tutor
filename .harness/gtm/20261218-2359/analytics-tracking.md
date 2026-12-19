# Measuring first tutorials

Use confirmed paid checkouts for the primary outcome. Reconcile the Stripe records with the server's booking_confirmed events after launch. Confirm the webhook receives only the intended product or filter the reporting source by product. The current event does not establish first-time customer status. Determine repeat bookings in the authorized transaction system.

| Signal | Interpretation |
| --- | --- |
| click_book_cta | The hero action was activated. Direct links into #book may skip this. |
| view_book_section and view_final_cta | Browser intersection observations, once per mounted session. They do not prove attention. |
| click_pay_link | Attempt after local validation, before the booking POST. Retries can repeat. |
| booking_confirmed | Server event for a paid checkout, deduplicated using the Stripe event. Neither an email notification nor viewing the receipt establishes payment. |

Client capture requires opt-in and configuration. Respect GPC and DNT, disable autocapture and recording, and exclude form values from funnel events. The server confirmation path is separate. Verify test-mode delivery, retries, opt-out and reporting isolation before launch. Compare weekly counts of first paid sessions and checkout attempts separately. Consent coverage and cross-origin boundaries prevent reliable attribution from dividing these totals.
