# Learn with Dobeu

The site at [tutor.dobeu.net](https://tutor.dobeu.net/#book). A business owner books and pays for one 60-minute AI tutorial at $249. [Dobeu](https://dobeu.net) handles project work separately.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS, Resend, Zod and Vitest.

## Set up

You need Node 22, the version CI uses.

```bash
npm ci
cp .env.example .env.local
npm run dev                  # http://localhost:3000
```

The copied file needs no keys. The pages work, and the booking form answers that booking is not configured. [`.env.example`](.env.example) explains each setting.

| Settings | What they do |
| --- | --- |
| `RESEND_API_KEY`, `BOOKING_FROM_EMAIL`, `BOOKING_TO_EMAIL` | Send the booking request by email |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Optional. Keep the booking rate limit in Upstash Redis instead of in memory |
| `NEXT_PUBLIC_TUTOR_V2` | The motion version of the page. On in production today |
| `NEXT_PUBLIC_SESSION_PAYMENT_LINK` | The checkout link. Unset means **live checkout** |
| `STRIPE_WEBHOOK_SECRET` | Checks that webhook calls come from Stripe |
| `NEXT_PUBLIC_POSTHOG_*` | Optional analytics, only for visitors who opt in |

## Routes

| Path | What it does |
| --- | --- |
| `/` | The landing page and booking form |
| `/request-received` | Where Stripe returns a buyer. Hidden from search |
| `/book` | Redirects to `/#book` |
| `/privacy`, `/terms` | Redirect to the policies on dobeu.net |
| `POST /api/booking` | Checks a tutorial request and emails it |
| `POST /api/stripe/webhook` | Checks Stripe's signature and answers. Sends nothing on |

## Test safely

**The default checkout is live.** Do not finish a payment from a local build or a preview that uses it.

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The unit tests need no keys or network. The browser tests run against the production build, so build first. The booking test stands in for the booking endpoint and Stripe. The config starts a server on port 3103 if nothing is already listening there.

For the browser tests, either run `npx playwright install chromium` once or point `PLAYWRIGHT_CHROMIUM_PATH` at a Chromium you already have. To test a server you started elsewhere on this machine, set `PLAYWRIGHT_BASE_URL`. `PLAYWRIGHT_BROWSER=firefox` or `webkit` picks another installed browser. Only Chromium is cut off from outside hosts, so run the others with the network off.

To try a payment, set `NEXT_PUBLIC_SESSION_PAYMENT_LINK` to a Stripe **test** link before building, and set the sandbox settings in [`.env.example`](.env.example). Outside production, a test link sends booking mail to `BOOKING_SANDBOX_TO_EMAIL` only, which must be an approved test inbox and differ from `BOOKING_TO_EMAIL`. The form and the webhook answer 503 if their settings are incomplete. A booking email or a return page does not prove payment. Follow [sandbox verification](docs/sandbox-verification.md).

## Deploy

Vercel builds the `ai-tutor` project from GitHub. Pull requests get a preview and `main` goes to production. Settings live in Vercel, never in this repository. `NEXT_PUBLIC_*` values are fixed at build time, so rebuild after changing one.

Check the preview before merging. Changes to visible wording, consent, checkout or contact details need Legal review ([how](CONTRIBUTING.md#legal-review)). Open work is in the [roadmap](ROADMAP.md).
