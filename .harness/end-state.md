# End state for Learn with Dobeu

The [roadmap](../ROADMAP.md) holds the open work and the [2026 archive](../docs/archive/roadmap-2026.md) the finished work. The [review](gtm/20261218-2359/readiness.md) records the outstanding release checks.

## Sections

| # | section | serves component | files / area | depends on | complexity | status |
|---|---|---|---|---|---|---|
| 1 | Studio referral and landing | First tutorial | app/page.tsx, components/Hero.tsx | - | design | done |
| 2 | Booking, shared pages and appearance | First tutorial | app, components, hooks | 1 | design | done |
| 3 | GTM review and device test suite | Quality assurance | e2e, .harness/gtm | 2 | normal | done |
| 4 | Signed-in studio and physical device verification | Studio | new-dobeu-net | 3 | normal | in-progress |
| 5 | Shared Figma project placement | Design | Dobeu team drafts | 3 | mechanical | in-progress |
| 6 | Legal review, preview and payment verification | Release | Final candidate | 3 | normal | in-progress |
| 7 | Publish and measure first paid sessions | Release | tutor.dobeu.net | 4, 5, 6 | normal | in-progress |

## Acceptance criteria

### First tutorial

- [x] Verify both studio links and the arrival animation with reduced motion.
- [x] Cover validation, retry, intercepted checkout, appearance, privacy signals and accessible recovery.
- [x] Record local Lighthouse and automated accessibility results.
- [x] Exercise signed-in customer data, recovery and automated accessibility across all 28 populated admin, company and portal templates in Light, Dark and System ([studio #435](https://github.com/Dobeu-tech-eco/new-dobeu-net/pull/435), [studio #438](https://github.com/Dobeu-tech-eco/new-dobeu-net/pull/438)).
- [ ] Finish assistive technology and screen reader checks on physical devices.
- [x] Link both design systems and compare light and dark modes in the shared guide.
- [ ] Put both design systems in the named Figma project.
- [x] Verify consent persistence, immediate keyboard reopen, privacy signals, appearance and reciprocal links on the deployed `257e2ee` build (#47).
- [x] Cover sandbox isolation and booking delivery and retry with local tests (#53, #54).
- [x] Update the landing copy, contact address and page metadata (#50), fix token contrast (#49) and add the runner-policy guard (#52).
- [x] Obtain Legal approval on `fcf7ded`, including the changes in #49 and #50. Jeremy relayed the PASS on December 23, 2026 ([review request](https://github.com/Dobeu-tech-eco/ai-tutor/pull/56)). A later release commit needs a fresh review.
- [x] Verify hosted sandbox payment and local replay of the paid event.
- [ ] Verify external webhook delivery and the owner notification together. Production was deployed on December 22, 2026 with this still open. See [the verification steps](../docs/sandbox-verification.md). This needs authorization and an approved test inbox.
- [x] Keep `tutor.dobeu.net` with the paid tutorial (Jeremy, December 22, 2026).
- [ ] Resolve studio plan item 158 (owner decision on one shared brand: name, font, primary color, shared header and footer) and clean up its wording and blocked status once decided. Studio plan item 92 (moving `tutor.dobeu.net` to Software Rundowns) is already cancelled in `new-dobeu-net` (`0665198`); Software Rundowns moved to `rundowns.dobeu.net`, and `tutor.dobeu.net` stays with Learn with Dobeu (#56).
- [ ] After release, reconcile first paid sessions with Stripe.
