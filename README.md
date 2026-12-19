# Dobeu AI Coaching — 1-on-1 help setting up AI

Official repository for **tutor.dobeu.net** — personalized, hands-on 1-on-1 coaching on
putting AI to work in your business: choosing the right tools, building real
automations, and learning workflows that stick. Built on the Dobeu Design System v3
(Nunito, indigo/amber).

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** with DS v3 tokens
- **Resend** — booking email notifications
- **Zod** — request validation · **Vitest** — unit tests

## Quick start

```bash
npm install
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
| `POST /api/booking` | node | Validates and emails a coaching request via Resend |

## Scripts

```bash
npm run dev        # local dev server
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run test       # vitest unit tests
npm run lint       # ESLint CLI with the Next.js Core Web Vitals rules
npm run test:e2e   # Playwright against a local production server on port 3103
```

Run lint separately from the production build. Next.js 14’s bundled lint command passes legacy options that ESLint 10 no longer accepts. CI runs both checks on Node 22. See the [browser test instructions](.harness/gtm/20261218-2359/qa.md#repeat-locally).

## Deploy

Deploys to **Vercel** (project `ai-tutor`, domain **tutor.dobeu.net**). Canonical booking URL is `https://tutor.dobeu.net/#book`. `/book` redirects there. Set the environment
variables above in the Vercel project settings. Payment logging is enabled in Production. `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_POSTHOG_KEY`, and `NEXT_PUBLIC_POSTHOG_HOST` were set on Dec 2, 2026. PostHog initialization keeps `mask_all_inputs` enabled and session recording disabled. The public session Payment Link defaults in code; prefer a test-mode link in `NEXT_PUBLIC_SESSION_PAYMENT_LINK` when you have one. Never commit a Stripe secret key.

## Notes

- The booking form includes a honeypot field and per-IP rate limiting for bot protection.
- `*.fig` design source files are git-ignored — keep them in design storage, not the repo.
