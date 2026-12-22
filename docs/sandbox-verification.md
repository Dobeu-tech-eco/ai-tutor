# Verify booking notices and payment events

The booking form sends a request notice **before checkout**. Only a matching signed, paid checkout event triggers `booking_confirmed`. A receipt page or a delivered email alone cannot confirm payment.

## Local checks

Use Node 22. These checks need no service credentials or running server.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test -- __tests__/booking-delivery.test.ts __tests__/sandbox-webhook.test.ts
```

[Booking delivery](../__tests__/booking-delivery.test.ts) calls the booking and webhook handlers in one process. It replaces Resend, rate limiting and outbound HTTP with mocks. A valid booking sends one notice. When analytics fails, the webhook returns 500. A retry with a new signature sends the same UUID and `$insert_id` without another email. Two attempted captures with the same ID show that the application supports deduplication. Only the receiving project can confirm how many events it stored.

[Webhook isolation](../__tests__/sandbox-webhook.test.ts) configures both destinations with synthetic values. It checks the signing secret, event and session modes, payment link, destination and exact analytics fields. An incomplete sandbox configuration returns 503. An invalid signature returns 400. A valid signature on an unrelated event can return 200 with **no capture**.

## Separately authorized hosted verification

The [previous sandbox run](../.harness/gtm/20261218-2359/analytics-tracking.md) started at checkout. The remaining check starts at the form and verifies both external deliveries together.

Use an isolated preview and check its [environment settings](../.env.example) before submitting anything. **Replace the example recipient with an approved test inbox.** Stripe test mode does not redirect booking mail. Stop if any destination or mode is uncertain.

| Setting | Required value |
| --- | --- |
| `NEXT_PUBLIC_SESSION_PAYMENT_LINK` | A Stripe test link beginning with `https://buy.stripe.com/test_`, set before the preview build. An unset link selects live checkout. |
| `STRIPE_SANDBOX_PAYMENT_LINK_ID` | The matching test link's `plink_` ID. |
| `STRIPE_SANDBOX_WEBHOOK_SECRET` | Signing secret for a dedicated test endpoint at the preview's `/api/stripe/webhook`, subscribed to `checkout.session.completed`. |
| `POSTHOG_SANDBOX_KEY`, `POSTHOG_SANDBOX_HOST` | A separate test project's `phc_` key and ingestion host. Leave browser analytics settings unset. |
| `RESEND_API_KEY`, `BOOKING_FROM_EMAIL`, `BOOKING_TO_EMAIL` | Test mail configuration with an approved test inbox as recipient. The booking route uses this recipient regardless of Stripe mode. |

1. Confirm the preview build, Stripe test mode and test inbox. Submit a single synthetic request. Verify one notice and no paid event.
2. Confirm the checkout is in test mode before using Stripe test data. Check that the event and session both have `livemode: false` and the session is paid.
3. Verify endpoint delivery and one `booking_confirmed` event in the sandbox project. Redeliver the same event from the test endpoint. Confirm one stored event after deduplication and no extra notice.
4. Record the preview commit, date, delivery statuses, inbox count and stored event count separately from local results. Omit credentials, signed payloads and customer details.
