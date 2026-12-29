# Finished roadmap work, 2026

Moved from the [roadmap](../../ROADMAP.md) on December 28, 2026. Pull request states and the code were checked that day. Items marked **not verifiable from here** depend on the studio repository and rest on the earlier record.

## tutor.dobeu.net design system

The approved landing copy and the existing Inter font carry the dobeu.net mark, route and white canvas into Learn with Dobeu.

1. **Phase 1 · Landing handoff** (criteria 1–16 and 28–35 on the landing), merged in #35: landing tokens, persistent header and progress stations, the four visible workflow steps, the animated mark, and arrival only for a qualifying studio referral.
2. **Phase 2 · Booking and shared pages** (criteria 17–38), merged in #38: booking form, confirmation, 404, error boundary, cookie controls and the internal notification heading and subject.

## GTM and UX review

The [launch scorecard](../../.harness/gtm/20261218-2359/readiness.md) holds the evidence.

- [x] Phase 1 landed in #35. Studio links into the tutor and the tutor links back.
- [x] QA coverage from #44 and #45 consolidated into #38: form errors, retry, checkout navigation, consent and shared pages.
- [x] Mobbin patterns reviewed, two mobile directions compared in Figma, palette and mark aligned with the studio in light, dark and system appearance.
- [x] Public pages, metadata, redirects and the source of all 28 studio dashboard routes reviewed ([dashboard checks](../../.harness/gtm/20261218-2359/dashboards.md)).
- [x] Studio dashboard counts, read failures, signed-in portal checks and contrast fixes (studio #435 and #438). Not verifiable from here.
- [x] Studio mobile rendering profiled against the [December 19 measurements](../../.harness/gtm/20261218-2359/qa.md#live-sites-and-preview) (studio #437). Not verifiable from here.
- [x] On December 22, 2026 the owner kept `tutor.dobeu.net` with the paid tutorial: booking page, checkout return and Stripe webhook (#56).
- [x] Both systems and mobile studies linked in a [shared Figma guide](https://www.figma.com/design/kaAediuy2aDwfEOPqmc7RZ?node-id=11-3) with light and dark variables.
- [x] Owner approval to merge and publish after release checks pass, as recorded at the time.
- [x] Sandbox isolation and booking delivery and retry covered with local tests (#53, #54, #55).
- [x] Landing copy, contact address and page metadata (#50), token contrast (#49) and the runner-policy guard (#52).
- [x] Legal approval on `fcf7ded`, relayed on December 23, 2026 after the [review request](https://github.com/Dobeu-tech-eco/ai-tutor/pull/56) (#57 records it). It covers #49 and #50; #47 had passed at `f944e31`. Live checks had passed on `tutor.dobeu.net` at `257e2ee` and on `dobeu.net` at `c57ccb7` ([scores](../../.harness/gtm/20261218-2359/qa.md#live-sites-and-preview)).
- [x] Published: GitHub records a production deployment of `fcf7ded` on December 22, 2026. The external delivery check is still open on the roadmap.

## Redesign follow-up

[Phase 2](https://github.com/Dobeu-tech-eco/ai-tutor/pull/38) merged with the keyboard fixes from #46. See the [studio and tutor designs](../../.harness/gtm/20261218-2359/competitor-profiling.md).

- [x] Preview at `348d918`: consent persisted and checkout showed $249 with the email filled in. Testing stopped before payment.
- [x] Keyboard focus stays on the page after saving from the banner and on the opener after saving from the footer. Duplicate space around the receipt and 404 footer removed.
- [x] Chromium CI step for booking, motion, appearance and axe checks against the production build.
- [x] [Legal review](../../.harness/gtm/20261218-2359/consent-review.md) repeated on `fcf7ded`.
- [x] Error boundary reset after a one-time header failure in Chromium, Firefox and WebKit.
- [x] Preferences stay open on close and immediate reopen; unconfirmed edits are discarded.
- [x] Returning visitors and short windows before hydration in all three browser engines.
- [x] Paid $249 hosted Stripe test checkout, receipt return and isolated local retry.
- [x] Live Stripe endpoint subscribed to `checkout.session.async_payment_succeeded` on 2026-12-29; Stripe lists both events.
- [x] Full sandbox run on `3d614ca` on 2026-12-28: one notice, a paid test checkout with the same reference, and the event accepted on delivery and on a resend. The check for one stored analytics event was dropped when the payment event was removed.
- [x] Legal approval of the contact address change (#59), relayed on 2026-12-29. The site and both policies show jeremyw@dobeu.net.

## Branch review and engineering backlog

Reviewed against `main` at `a37fdc9` and Phase 2 at `348d918` on December 19, 2026. On December 28 none of these branches was on the remote.

| Source branch | Reviewed tip | Coverage |
| --- | --- | --- |
| `add-claude-github-actions-1781977416118` | `4fff5d121d1a2526e2850fa0f9cecc11c895a68e` | PR review and mention-triggered assistance, separate from CI |
| `chore/next15-migration-2026-07-25` | `a4cd2e105211e972f067e2be61fbb34d2b952faf` | Headers, booking limits and recovery pages landed separately |
| `chore/sentry-instrumentation-2026-07-25` | `d0c9ecb7e684419609e22b2000708b2b1e562221` | Browser, edge and server error reporting |
| `backup/2026-07-26` | `318994ed4393981c54b7a7518ff46327b0501065` | Migration and Sentry history plus local tooling and session state |
| `ecc-tools/ai-tutor-1786521392182` | `bc035ab12f3b47271256ef07822247672f08ba56` | Project conventions and role definitions |
| `cto/t16-inputs` | `b24f7646be2f3a5ce104b9877d73399c02835cb2` | All 105 reference files match [the inputs](../t16-inputs/BRIEF.md) (#28) |

- [x] CSP and security headers, throttling before parsing, Retry-After, 404 and error handling on main.
- [x] **Lint migration**: ESLint 10 with the Core Web Vitals flat config (#42).
- [x] **Framework and dependencies**: supported Next.js and React upgrade (#47).
- [x] **Observability**: Sentry evaluated and left out; see [the decision](../../CONTRIBUTING.md#optional-integrations).
- [x] **Automation**: automatic Claude review left off.
- [x] **Contributor tooling**: review roles consolidated in the [contributor guide](../../CONTRIBUTING.md#review-roles).
