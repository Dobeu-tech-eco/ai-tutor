# End state for Learn with Dobeu

The [roadmap](../ROADMAP.md) defines the approved scope. The [review](gtm/20261218-2359/readiness.md) records the outstanding release checks.

## Sections

| # | section | serves component | files / area | depends on | complexity | status |
|---|---|---|---|---|---|---|
| 1 | Studio referral and landing | First tutorial | app/page.tsx, components/Hero.tsx | - | design | done |
| 2 | Booking, shared pages and appearance | First tutorial | app, components, hooks | 1 | design | done |
| 3 | GTM review and device test suite | Quality assurance | e2e, .harness/gtm | 2 | normal | done |
| 4 | Signed-in studio and physical device verification | Studio | new-dobeu-net | 3 | normal | todo |
| 5 | Shared Figma project placement | Design | Dobeu team drafts | 3 | mechanical | todo |
| 6 | Legal review, preview and payment verification | Release | PR #38 | 3 | normal | in-progress |
| 7 | Publish and measure first paid sessions | Release | tutor.dobeu.net | 6 | normal | todo |

## Acceptance criteria

### First tutorial

- [x] Verify both studio links and the arrival animation with reduced motion.
- [x] Cover validation, retry, intercepted checkout, appearance, privacy signals and accessible recovery.
- [x] Record local Lighthouse and automated accessibility results.
- [ ] Exercise signed-in studio data and recovery and review with assistive technology on physical devices.
- [ ] Put both design systems in the named Figma project.
- [x] Verify consent persistence and the Stripe handoff on the Phase 2 preview at `348d918`.
- [ ] Repeat preview verification and obtain Legal approval on the same final release commit.
- [ ] Verify the sandbox payment, delivery and notification before publishing.
- [ ] After release, reconcile first paid sessions with Stripe.
