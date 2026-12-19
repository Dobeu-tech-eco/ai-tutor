# ai-tutor roadmap

## tutor.dobeu.net design system

Use the approved landing copy and the existing Inter font to carry the dobeu.net mark, route and white canvas into Learn with Dobeu.

1. **Phase 1 · Landing handoff** (criteria 1–16, 28–35 on the landing). Centralize the landing tokens, build the persistent header and progress stations, keep the four workflow steps visible, and animate the mark along the workflow. Play the arrival only for a qualifying studio referral. Verify first paint, focus, reduced motion at load and mid-visit, reflow, accessibility and performance.
2. **Phase 2 · Booking and shared pages** (criteria 17–38). Apply the system to the booking form, confirmation, 404, error boundary and cookie controls. Keep confirmation copy and checkout behavior intact. Change the internal notification heading and subject. Verify consent, form states, and the booking POST and intercepted payment navigation at both viewport sizes.

Phase 1 landed on main. Phase 2 now targets main in #38. Verify the Git-integrated Vercel preview for the exact commit under review. For protected previews, measure the local production build without a bypass token. The [fullauto checklist](.harness/end-state.md) tracks release work.

## GTM and UX review

The [launch scorecard](.harness/gtm/20261218-2359/readiness.md) tracks evidence and remaining owners. Keep the verified production offer of one $249 tutorial. Lead with a business owner's recurring task and measure paid first sessions.

- [x] Phase 1 landed in #35. Verify the studio links into the tutor and the tutor links back.
- [x] Consolidate the QA coverage from #44 and #45 into Phase 2 in #38. Exercise form errors, retry, checkout navigation, consent and shared pages.
- [x] Review Mobbin patterns, compare two mobile directions in Figma and align the tutor with the studio's palette and mark. Cover light, dark and system appearance.
- [x] Review public pages, metadata, redirects and the source of all 28 studio dashboard routes. Record the [dashboard checks](.harness/gtm/20261218-2359/dashboards.md).
- [ ] Verify signed-in dashboard states with representative data and assistive technology. Resolve the reporting and recovery risks in the studio project.
- [ ] Move the tutor and studio Figma files together when the named project folder is available.
- [x] Record Jeremy’s approval to merge and publish after release checks pass.
- [ ] Obtain legal approval for the final consent changes, and verify the matching Vercel preview. Recheck the paid event and both directions of the studio handoff before release.
- [ ] Publish after the release checks pass and compare confirmed first sessions after launch.
