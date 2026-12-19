# Learn with Dobeu

Business owners can book one 60-minute AI tutorial for $249 at [tutor.dobeu.net](https://tutor.dobeu.net/#book). [Dobeu](https://dobeu.net) handles project discovery separately.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS** with DS v3 tokens
- **Resend** — booking email notifications
- **Zod** — request validation · **Vitest** — unit tests

## Quick start

```bash
npm ci
cp .env.example .env.local   # fill in your keys
npm run dev                  # http://localhost:3000
```

### Required environment variables

See [`.env.example`](./.env.example):

- `RESEND_API_KEY`, `BOOKING_FROM_EMAIL`, `BOOKING_TO_EMAIL` — power the booking form.
- `KV_REST_API_URL`, `KV_REST_API_TOKEN` — optional Upstash rate limiting (fails open without).

The app degrades gracefully: if a key is missing, the booking endpoint returns a
clean `503` instead of crashing.

## Routes

| Path | Runtime | Purpose |
|------|---------|---------|
| `/` | — | Landing page (hero, how it works, who it's for, booking) |
| `POST /api/booking` | node | Validates and emails a tutorial request via Resend |
| /request-received | static | Return from Stripe, excluded from search |
| POST /api/stripe/webhook | node | Verify a paid tutor checkout and send the server event |

## Scripts

```bash
npm run dev        # local dev server
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run test       # vitest unit tests
npm run lint       # ESLint CLI with the Next.js Core Web Vitals rules
npm run test:e2e   # Playwright against a local production server on port 3103
```

CI runs on Node 22. See the [browser test instructions](.harness/gtm/20261218-2359/qa.md#repeat-locally) and [contributor guide](CONTRIBUTING.md).

## Deployment and payment testing

The Vercel project is ai-tutor. The booking link is [/#book](https://tutor.dobeu.net/#book). A successful booking POST sends the owner a request before checkout. The receipt alone cannot prove payment.

**The default checkout is live.** For sandbox QA, set NEXT_PUBLIC_SESSION_PAYMENT_LINK to a Stripe test link before building. Configure the matching test link ID, test webhook secret and a separate PostHog destination using the four sandbox settings in [.env.example](.env.example). Leave browser analytics off and route booking mail to an approved test inbox. Rebuild after changing the public link.

In test mode the webhook rejects incomplete isolation settings with 503. It requires the signed event and checkout to match the expected mode and paid link. Confirm delivery and retries in the sandbox before publishing. Production uses STRIPE_WEBHOOK_SECRET and the public PostHog project settings. Never commit keys or signed event payloads.

See [launch readiness](.harness/gtm/20261218-2359/readiness.md) for the outstanding review checks.
