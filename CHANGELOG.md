# Changelog

All notable changes to the Dobeu AI Coaching site are documented here.

## Unreleased

- Booking: the endpoint accepts only the JSON request that the form sends.
- Screen readers and keyboards reach the cookie notice right after the skip link, under
  the name "Cookie notice". Choosing an option on a phone no longer loses the reader's place.
- Phones and tablets: the headline lines up with the text below it, and the booking
  section no longer gets a box around it.
- Booking: untouched fields are no longer reported as invalid.
- Small phones: the cookie bar no longer covers "Book a session" on a first visit,
  and no longer shows a scrollbar on Android.
- Contact: the site shows jeremyw@dobeu.net, the address in the published Session
  Terms and Privacy Policy.
- Booking: a request that hangs, or a return from checkout, no longer leaves the
  button stuck. Checkout opens only after the endpoint confirms the notice.
- Booking: each notice carries a reference that Stripe also receives, and says that
  payment is not confirmed.
- Booking: a retry of the same request keeps its reference and sends one notice.
- Booking: a visitor who sends too many requests is told how long to wait.
- Payments are recorded in Stripe only. The site no longer sends a payment event to
  PostHog, which receives only what visitors opt in to. The settings
  `STRIPE_SANDBOX_PAYMENT_LINK_ID`, `POSTHOG_SANDBOX_KEY` and `POSTHOG_SANDBOX_HOST`
  are no longer read.
- Previews answer 503 until they have a test payment link and
  `BOOKING_SANDBOX_TO_EMAIL`.
- Page: online, refund, recording and results terms appear before booking, and the
  receipt repeats the cancellation terms.
- Cookie controls show keyboard focus.
- The three hero discs travel along the whole curve. They used to stop near the top.
- The hero step dots sit on the curve, and show on phones and with reduced motion.
- Add structured data and `llms.txt`.
- Add two motion options, both off by default.
- Upgrade Resend 4 to 6, which clears the five high `npm audit` findings.
- Remove the unused `lucide-react` package and unused Tailwind theme entries.
- Add a Playwright config, and rewrite the README, contributor guide, agent notes
  and roadmap.

Changes between 1.0.1 and this entry are recorded in the
[roadmap archive](docs/archive/roadmap-2026.md) and Git history.

## [1.0.1] — 2026-07-15

### Security
- Upgrade Next.js 14.2.5 → 14.2.35, resolving 2 critical and 7 high advisories
  (RSC cache poisoning, CSP-nonce XSS, image-optimization DoS, SSRF via WebSocket
  upgrades, and i18n middleware bypass). `eslint-config-next` bumped to match.
- Add a Content-Security-Policy header alongside the existing HSTS, X-Frame-Options,
  X-Content-Type-Options, Referrer-Policy, and Permissions-Policy headers.
- Booking API: enforce the per-IP rate limit before parsing the request body, and
  return a `Retry-After` header on 429 responses.
- Strip control characters from the user-supplied name before it reaches the email
  subject line.

### Added
- Themed `not-found` (404) and `error` boundary pages matching the Dobeu design system.

### Notes
- Verified before release: `lint`, `typecheck`, 10/10 unit tests, and `next build` all pass.
