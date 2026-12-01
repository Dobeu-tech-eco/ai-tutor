# T-16 cloud agent brief — Dobeu-tech-eco/ai-tutor

Paste the prompt in the fenced block below into a Cursor cloud agent. Do not merge the resulting PR. Do not deploy, publish, edit live Stripe, or change secrets.

```
Work in Dobeu-tech-eco/ai-tutor.

Read the inputs in docs/t16-inputs/ on branch cto/t16-inputs (this branch). Start from:
- docs/t16-inputs/BRIEF.md (this file)
- docs/t16-inputs/SESSION-TERMS.md
- docs/t16-inputs/drafts/HANDOFF.md and drafts/MOTION.md
- docs/t16-inputs/handoff-tutor-brand-fix/HANDOFF.md and patches/

Then create a new working branch off cto/t16-inputs (do not commit on cto/t16-inputs itself). Open one ordinary (non-draft) PR against main. Never merge, never deploy, never publish, never touch Stripe live mode, never change secrets, never add a Stripe secret key to the frontend, the repo, or env samples. Do not touch RouteReady or Fleet checkout.

Build the tutor.dobeu.net booking experience from the CCD drafts and the brand-fix pack in docs/t16-inputs/. Canonical booking URL is https://tutor.dobeu.net/#book.

DoD:
- Add /book as a redirect to /#book, preserving query strings including ?state= and ?price=. Do not render a second booking page.
- Port Look C typography/tokens, header mark, form states (empty, focus, error, sending, success), dark mode, 404, and optional /request-received (noindex). Honor prefers-reduced-motion (drafts/MOTION.md).
- Keep POST /api/booking as the request form. Do not build custom Stripe Checkout. Do not add any server-side Stripe SDK or Stripe secret key. If a server-side Stripe call were ever needed later, its key would come from Doppler — do not add that now.
- The pay control uses only the already-public Payment Link URL. Set NEXT_PUBLIC_SESSION_PAYMENT_LINK (preview only) to https://buy.stripe.com/cNi14ncYa8LT5aya147bW02, or to a test-mode Payment Link if one is provided in env. Prefer the test-mode link when present.
- Add lib/session-price.ts from the brand-fix pack and set SHOW_SESSION_PRICE = true. Use the approved “shown” copy in hero, #book intro, and success only. Never put $249 in OG, title, or sitemap.
- Next to the pay control, place this sentence word for word: "I agree to the Learn with Dobeu Session Terms. I get a full refund if I cancel 24 or more hours before my session, one free reschedule, and a full refund if Dobeu cancels." Link the words "Learn with Dobeu Session Terms" to /terms on this host.
- Legal pages ship in this same preview PR (checkout must not point at 404s):
  - /privacy: redirect to https://dobeu.net/privacy, which is already live (HTTP 200, x-matched-path: /privacy, checked Dec 1, 2026, 8:16 AM ET).
  - /terms: a tutor page that holds the tutor preamble plus the 9-section "Learn with Dobeu Session Terms" from docs/t16-inputs/SESSION-TERMS.md, including session length of 60 minutes and the approved fill-ins support@dobeu.net, 2 business days, and 30 days. Use that file verbatim (fill-ins already applied).
  - Footer Privacy may go to /privacy (the redirect) or directly to https://dobeu.net/privacy. Footer Terms and the checkbox must go to /terms on this host, not to https://dobeu.net/terms (that page is general site terms; Legal flagged a conflict with the $249 refund rule).
- This is a preview PR, not a publish. Going live, including T-17 (publishing Session Terms in production and turning on the live Payment Link terms checkbox), stays gated. Leave live Stripe alone.
- Fix canonical, OG, sitemap, favicon, and apple-touch so they use https://tutor.dobeu.net, not dobeu.tech.
- Tests for the /book redirect, /privacy redirect, /terms page, price-flag copy, and booking validation. Run typecheck, lint, and tests. Click-by-click browser check at 390px and desktop against the CCD 1440/390 stills; honor reduced motion.
- PR body must include: "Merge-danger: merging deploys tutor.dobeu.net to production" plus a before/after evidence table. Also state that /terms and the /privacy redirect are in this preview only and that production publish is gated.
- Reply with the PR link, head SHA, and git diff --stat origin/main.
```

## Notes for the agent (already folded into the prompt)

- Inputs live on `cto/t16-inputs` because cloud agents cannot see the box filesystem.
- `docs/t16-inputs/` is reference material. Leave it on the working branch; do not treat it as production site content.
- No Stripe secret key in the frontend or the repo (CTIO). The pay button needs only the public Payment Link URL.
- RouteReady Fleet checkout stays off (CSO). This work does not touch RouteReady.
- Confirmed live Dec 1, 2026, 8:16 AM ET: `https://dobeu.net/privacy` and `https://dobeu.net/terms` both return HTTP 200. The latter is not the Session Terms page.
