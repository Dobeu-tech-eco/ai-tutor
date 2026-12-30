# Verify booking notices and payments

The booking form sends a request notice **before checkout**. Stripe is the only record of payment. The webhook checks Stripe's signature and answers; it stores and forwards nothing. A receipt page or a delivered email cannot confirm payment.

## Local checks

Use Node 22. These checks need no service credentials or running server.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test -- __tests__/booking-delivery.test.ts __tests__/sandbox-webhook.test.ts __tests__/booking-route.test.ts __tests__/stripe-webhook.test.ts
```

[Booking delivery](../__tests__/booking-delivery.test.ts) calls the booking and webhook handlers in one process, with Resend, rate limiting and outbound HTTP mocked. A valid booking sends one notice. Stripe's payment event sends no second email and nothing else.

[Webhook isolation](../__tests__/sandbox-webhook.test.ts) sets both signing secrets and an analytics project. A test checkout accepts only the sandbox secret, and a missing one returns 503. A paid event returns 200 and makes no outbound request.

[Booking route](../__tests__/booking-route.test.ts) covers delivery errors and HTML escaping in the notice. [Webhook handling](../__tests__/stripe-webhook.test.ts) covers signatures and responses.

[Delivery alerts](../__tests__/resend-webhook.test.ts) cover the Resend webhook at `/api/resend/webhook`: a signed bounce, delay, failure or complaint event raises one alert mail to the booking inbox naming the notice reference, while delivered events and the alert's own bounce send nothing.

## Separately authorized hosted verification

The full run, from the form through a paid test checkout, last passed on `3d614ca` on December 28, 2026. Repeat it after a change to booking or checkout.

Use an isolated preview and check its [environment settings](../.env.example) before submitting anything. **Set `BOOKING_SANDBOX_TO_EMAIL` to an approved test inbox.** A preview, or a local run with a test link, sends booking mail there and nowhere else. Stop if any destination or mode is uncertain.

If the preview uses Vercel Deployment Protection, Stripe's request is blocked unless the test endpoint URL includes the `x-vercel-protection-bypass` query parameter ([Vercel bypass for automation](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation)). Its value is a secret. Never record it, including as part of the endpoint URL.

| Setting | Required value |
| --- | --- |
| `NEXT_PUBLIC_SESSION_PAYMENT_LINK` | A Stripe test link beginning with `https://buy.stripe.com/test_`, set before the preview build. An unset link, or any value that is not a recognised test link (`https://buy.stripe.com/` with a path containing `/test_`), selects live checkout. |
| `STRIPE_SANDBOX_WEBHOOK_SECRET` | Signing secret for a dedicated test endpoint at the preview's `/api/stripe/webhook`, subscribed to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. |
| `RESEND_API_KEY`, `BOOKING_FROM_EMAIL` | Test mail configuration. |
| `BOOKING_SANDBOX_TO_EMAIL` | The approved test inbox. It must differ from `BOOKING_TO_EMAIL`. Without it, or without a test payment link, a preview answers 503 and does not open checkout. |

1. Confirm the preview build, Stripe test mode and test inbox. Submit a single synthetic request. Verify one notice, note its reference, and check that Stripe shows no payment yet.
2. Confirm the checkout is in test mode before using Stripe test data. Check that the event and session both have `livemode: false` and the session is paid. Check that the session's `client_reference_id` matches the notice.
3. Check that Stripe shows the event delivered with a 200. Resend it from the test endpoint. Confirm another 200 and no extra notice.
4. Record the preview commit, date, delivery statuses and inbox count separately from local results. Omit credentials, signed payloads and customer details.
