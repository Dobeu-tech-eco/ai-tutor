# Learn with Dobeu launch readiness

**Local checks passed. Release checks remain open.** On 2027-01-01, `b11dbbb` (#67) passed clean install, lint, TypeScript and the production build with `NEXT_PUBLIC_TUTOR_V2=1`. [Local QA](qa.md) recorded 236 Vitest passes across 26 files and 115 Chromium passes across 10 files. Each suite had 0 failures and 0 skips.

## Open checks

- **OPEN — Legal.** Record a PASS naming `b11dbbb`. Previous approval covers [`fcf7ded`](https://github.com/Dobeu-tech-eco/ai-tutor/pull/56) and #58–#62 only.
- **OPEN — Hosted preview.** Repeat the final release checks for appearance storage, cookie preferences, GPC and DNT. The [December live checks](qa.md#live-sites-and-preview) covered `257e2ee` (#47).
- **OPEN — Delivery alerts (#66).** Set `RESEND_WEBHOOK_SECRET` in production and register `/api/resend/webhook` with Resend. Confirm the first live booking notice reaches the production inbox.
- **OPEN — Hosted sandbox.** Obtain authorization and repeat the [isolated booking and payment check](../../../docs/sandbox-verification.md) with `BOOKING_SANDBOX_TO_EMAIL` set to an approved test inbox. The last hosted pass was on `3d614ca`.
- **OPEN — Accessibility.** Test with screen readers on physical devices and record the devices and results in [QA](qa.md).
- **OPEN — Post-launch reconciliation.** Match delivered sessions to paid Stripe checkouts. A booking notice can precede payment, and duplicate requests can share one notice.

## Readiness by area

| Area | Ready (yes/no) | Blocker | Owner |
| --- | --- | --- | --- |
| [Audience and offer](product-marketing-context.md) | Yes | Business owners booking a first tutorial | Product |
| [Design references](competitor-profiling.md) | Yes | Live Mobbin review and two editable directions completed | Design |
| [SEO](seo-audit.md) | Yes | Keep the receipt excluded from indexing | Engineering |
| [Booking UX](page-cro.md) | Yes | All 29 Chromium booking cases passed locally, including validation, retry and intercepted checkout | Tutor |
| [Acquisition copy](copywriting.md) | Yes | Owner task and scheduling promise included | Product |
| [Editorial review](copy-editing.md) | Yes | The paid offer and receipt wording remain consistent | Product |
| [Launch](launch-strategy.md) | No | Legal approval for `b11dbbb`, hosted preview, Resend setup and sandbox verification remain open | Engineering |
| [Measurement](analytics-tracking.md) | No | Verify first-session reporting against Stripe payments after launch | Analytics |
| [Studio dashboards](dashboards.md) | No | Automated 168-check audit of all 28 populated routes passed in [studio #438](https://github.com/Dobeu-tech-eco/new-dobeu-net/pull/438); physical-device assistive technology checks remain | Studio |
| [Accessibility and devices](qa.md) | No | Physical devices and assistive technology remain unverified | QA |
| Figma placement | No | The [shared Figma guide](https://www.figma.com/design/kaAediuy2aDwfEOPqmc7RZ?node-id=11-3) links both systems. Their project folder is unconfirmed. | Design |
| Dependencies | Yes | Clean install passed. npm audited 438 packages and reported 0 vulnerabilities. See [QA](qa.md) for tooling warnings. | Engineering |

The studio links to the tutor and the tutor links back. The [studio booking concept](https://www.figma.com/design/uoTWcuY50aZ5qI1wfFUAHZ?node-id=7-39) and [tutor studies](https://www.figma.com/design/5e7bmkpHY3letDH39wIlSU?node-id=1-74) share the paid offer. Keep studio discovery inquiries out of paid booking totals.

The merged Phase 2 work includes #44, #45 and #46. The decision on #38 confirms that Global Privacy Control overrides analytics opt-in. Keep the final preview, consent review and sandbox payment evidence tied to the release candidate.
