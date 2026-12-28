# Verify booking notices and payment events

The booking form sends a request notice **before checkout**. Only a matching signed, paid checkout event triggers `booking_confirmed`. A receipt page or a delivered email alone cannot confirm payment.

## Local checks

Use Node 22. These checks need no service credentials or running server.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test -- __tests__/booking-delivery.test.ts __tests__/sandbox-webhook.test.ts __tests__/booking-route.test.ts __tests__/stripe-webhook.test.ts
```

[Booking delivery](../__tests__/booking-delivery.test.ts) calls the booking and webhook handlers in one process. It replaces Resend, rate limiting and outbound HTTP with mocks. A valid booking sends one notice. When analytics fails, the webhook returns 500. A retry with a new signature sends the same UUID and `$insert_id` without another email. Two attempted captures with the same ID show that the application supports deduplication. Only the receiving project can confirm how many events it stored.

[Webhook isolation](../__tests__/sandbox-webhook.test.ts) configures both destinations with synthetic values. It checks the signing secret, event and session modes, payment link, destination and exact analytics fields. An incomplete sandbox configuration returns 503. An invalid signature returns 400. A valid signature on an unrelated event can return 200 with **no capture**.

[Booking route](../__tests__/booking-route.test.ts) covers delivery errors and HTML escaping in the notice. [Webhook handling](../__tests__/stripe-webhook.test.ts) covers signatures, retries and event types that must not capture.

## Separately authorized hosted verification

The [previous sandbox run](../.harness/gtm/20261218-2359/analytics-tracking.md) started at checkout. The remaining check starts at the form and verifies both external deliveries together.

Use an isolated preview and check its [environment settings](../.env.example) before submitting anything. **Set `BOOKING_SANDBOX_TO_EMAIL` to an approved test inbox.** A preview, or a local run with a test link, sends booking mail there and nowhere else. Compare `POSTHOG_SANDBOX_KEY` with the production project's key by hand: with browser analytics unset, the app has no production key to compare against. Stop if any destination or mode is uncertain.

If the preview uses Vercel Deployment Protection, Stripe's request is blocked unless the test endpoint URL includes the `x-vercel-protection-bypass` query parameter ([Vercel bypass for automation](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation)). Its value is a secret. Never record it, including as part of the endpoint URL.

| Setting | Required value |
| --- | --- |
| `NEXT_PUBLIC_SESSION_PAYMENT_LINK` | A Stripe test link beginning with `https://buy.stripe.com/test_`, set before the preview build. An unset link, or any value that is not a recognised test link (`https://buy.stripe.com/` with a path containing `/test_`), selects live checkout. |
| `STRIPE_SANDBOX_PAYMENT_LINK_ID` | The matching test link's `plink_` ID. |
| `STRIPE_SANDBOX_WEBHOOK_SECRET` | Signing secret for a dedicated test endpoint at the preview's `/api/stripe/webhook`, subscribed to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. |
| `POSTHOG_SANDBOX_KEY`, `POSTHOG_SANDBOX_HOST` | A separate test project's `phc_` key and ingestion host. Leave browser analytics settings unset. |
| `RESEND_API_KEY`, `BOOKING_FROM_EMAIL` | Test mail configuration. |
| `BOOKING_SANDBOX_TO_EMAIL` | The approved test inbox. It must differ from `BOOKING_TO_EMAIL`. Without it, or without a test payment link, a preview answers 503 and does not open checkout. |

1. Confirm the preview build, Stripe test mode and test inbox. Submit a single synthetic request. Verify one notice, note its reference, and check there is no paid event.
2. Confirm the checkout is in test mode before using Stripe test data. Check that the event and session both have `livemode: false` and the session is paid. Check that the session's `client_reference_id` matches the notice.
3. Verify endpoint delivery and one `booking_confirmed` event in the sandbox project. Redeliver the same event from the test endpoint. Confirm one stored event after deduplication and no extra notice. PostHog [deduplicates in the background](https://posthog.com/docs/data/events), usually within minutes, and insights and SQL count both copies until then. Wait and recheck before treating two rows as a failure.
4. Record the preview commit, date, delivery statuses, inbox count and stored event count separately from local results. Omit credentials, signed payloads and customer details.
