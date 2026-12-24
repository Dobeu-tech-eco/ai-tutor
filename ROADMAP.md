# ai-tutor roadmap

## tutor.dobeu.net design system

Use the approved landing copy and the existing Inter font to carry the dobeu.net mark, route and white canvas into Learn with Dobeu.

1. **Phase 1 · Landing handoff** (criteria 1–16, 28–35 on the landing). Centralize the landing tokens, build the persistent header and progress stations, keep the four workflow steps visible, and animate the mark along the workflow. Play the arrival only for a qualifying studio referral. Verify first paint, focus, reduced motion at load and mid-visit, reflow, accessibility and performance.
2. **Phase 2 · Booking and shared pages** (criteria 17–38). Apply the system to the booking form, confirmation, 404, error boundary and cookie controls. Keep confirmation copy and checkout behavior intact. Change the internal notification heading and subject. Verify consent, form states, and the booking POST and intercepted payment navigation at both viewport sizes.

Both phases landed on main in #35 and #38. Verify the Git-integrated Vercel preview again whenever the release commit changes. For protected previews, measure the local production build without a bypass token. The [fullauto checklist](.harness/end-state.md) tracks release work.

## GTM and UX review

The [launch scorecard](.harness/gtm/20261218-2359/readiness.md) tracks evidence and remaining owners. Keep the verified production offer of one $249 tutorial. Lead with a business owner's recurring task and measure paid first sessions.

- [x] Phase 1 landed in #35. Verify the studio links into the tutor and the tutor links back.
- [x] Consolidate the QA coverage from #44 and #45 into Phase 2 in #38. Exercise form errors, retry, checkout navigation, consent and shared pages.
- [x] Review Mobbin patterns, compare two mobile directions in Figma and align the tutor with the studio's palette and mark. Cover light, dark and system appearance.
- [x] Review public pages, metadata, redirects and the source of all 28 studio dashboard routes. Record the [dashboard checks](.harness/gtm/20261218-2359/dashboards.md).
- [x] Correct dashboard counts and read failures. Run signed-in portal checks for seven pages across desktop and mobile in Light, Dark and System (landed in #435), then audit all 28 populated admin, company and portal templates and fix `#main` skip targets plus badge and dark-mode destructive contrast in [studio #438](https://github.com/Dobeu-tech-eco/new-dobeu-net/pull/438).
- [x] Profile studio mobile rendering against the [December 19 measurements](.harness/gtm/20261218-2359/qa.md#live-sites-and-preview). Recheck the hero and shared scripts in new-dobeu-net (landed in #437; `main` CI scored 97 Home / 92 Labs and live `dobeu.net` scored 97 Home / 98 Labs mobile).
- [ ] Finish populated studio admin and company checks with screen readers and physical devices.
- [x] Decide which product owns `tutor.dobeu.net`. On December 22, 2026, Jeremy kept it with the paid tutorial. The booking page, checkout return and Stripe webhook stay at this address.
- [ ] Update the studio plan to match. Its items 92 and 158 still move `tutor.dobeu.net` to Software Rundowns, which needs a different address. Do not repoint the domain.
- [x] Link both systems and mobile studies in a [shared Figma guide](https://www.figma.com/design/kaAediuy2aDwfEOPqmc7RZ?node-id=11-3) with editable light and dark variables.
- [ ] Move the tutor and studio Figma files together when the named project folder is available.
- [x] Record Jeremy’s approval to merge and publish after release checks pass.
- [x] Cover sandbox isolation and booking delivery and retry with local tests (#53, #54).
- [x] Update the landing copy, contact address and page metadata (#50), fix token contrast (#49) and add the runner-policy guard (#52).
- [x] Obtain Legal approval on `fcf7ded`. Jeremy relayed the PASS on December 23, 2026, after the [review request](https://github.com/Dobeu-tech-eco/ai-tutor/pull/56) on #56. Legal had already passed the consent changes in #47 at `f944e31`. This approval also covers the colours, landing copy, page metadata and contact address changed in #49 and #50. A later release commit needs a fresh review. Live production checks passed on `tutor.dobeu.net` at `257e2ee` (consent persistence, immediate keyboard reopen, GPC/DNT and appearance isolation) and on `dobeu.net` at `c57ccb7`, with links working in both directions. The tutor landing page scored 100 in all four Lighthouse categories. The [full scores](.harness/gtm/20261218-2359/qa.md#live-sites-and-preview) cover both sites. External paid-event delivery remains open.
- [ ] Publish after the release checks pass and compare confirmed first sessions after launch.

## Redesign follow-up

[Phase 2](https://github.com/Dobeu-tech-eco/ai-tutor/pull/38) merged with the keyboard fixes from #46. Keep the $249 offer and review the [studio and tutor designs](.harness/gtm/20261218-2359/competitor-profiling.md) side by side. The checklist distinguishes the reviewed preview from follow-up changes.

- [x] Verify the preview at `348d918`. Consent persisted and checkout showed $249 with the email filled in. Testing stopped before payment.
- [x] Keep keyboard focus on the page after saving from the banner and on the opener after saving from the footer. Remove duplicate space around the receipt and 404 footer.
- [x] Add a Chromium CI step for booking, motion, appearance and axe checks against the production build.
- [x] Repeat the [Legal review](.harness/gtm/20261218-2359/consent-review.md) on the release commit (`fcf7ded`).
- [ ] Repeat the preview check on the final release commit. Include appearance storage and privacy signals.
- [x] Verify the error boundary reset after a one-time header failure in Chromium, Firefox and WebKit.
- [x] Keep preferences open when a visitor closes and immediately reopens the dialog. Discard unconfirmed edits.
- [x] Verify returning visitors and short windows before hydration in all three browser engines.
- [ ] Check inbox rules for the new booking subject with the mailbox owner.
- [x] Verify a paid $249 hosted Stripe test checkout, receipt return and isolated local retry.
- [ ] Confirm the sandbox transaction, paid event retry and support delivery together. Keep studio discovery calls separate from paid tutorials. Follow the [verification steps](docs/sandbox-verification.md). This needs authorization and an approved test inbox.

## Branch review and engineering backlog

Reviewed against `main` at `a37fdc9` and Phase 2 at `348d918` on December 19, 2026. Checkboxes below distinguish work already in the repository from proposals that still need a decision. The July changes build on one another, so each task appears once.

| Source branch | Reviewed tip | Coverage and next step |
| --- | --- | --- |
| `add-claude-github-actions-1781977416118` | `4fff5d121d1a2526e2850fa0f9cecc11c895a68e` | PR review and mention-triggered assistance are separate from existing CI. See automation below. |
| `chore/next15-migration-2026-07-25` | `a4cd2e105211e972f067e2be61fbb34d2b952faf` | Headers, booking limits and recovery pages landed separately. The framework upgrade, license and contributor guidance remain open. |
| `chore/sentry-instrumentation-2026-07-25` | `d0c9ecb7e684419609e22b2000708b2b1e562221` | Adds browser, edge and server error reporting to the migration. See observability below. |
| `backup/2026-07-26` | `318994ed4393981c54b7a7518ff46327b0501065` | Contains the migration and Sentry history plus local skills, hooks and session state. Review reusable tooling separately from machine data. |
| `ecc-tools/ai-tutor-1786521392182` | `bc035ab12f3b47271256ef07822247672f08ba56` | Project conventions, Claude and Codex instructions and role definitions overlap the July tooling proposal. |
| `cto/t16-inputs` | `b24f7646be2f3a5ce104b9877d73399c02835cb2` | All 105 reference files match [the inputs](docs/t16-inputs/BRIEF.md) in #28. Both trees have Git ID `76f1cce664bc0ac6e3a60b297dade78f4575094f`. |

- [x] Verify CSP and security headers, throttling before parsing, Retry-After, 404 and error handling on main (`0289dc5` and subsequent changes). Preserve the current booking and terms flows in #28, #29 and #38.
- [x] **Lint migration** — Run ESLint 10 directly with the Core Web Vitals flat config in #42. Verify the lockfile with a clean install, repeat the audit and test booking, redirects, privacy signals, motion and the production build.
- [x] **Framework and dependencies** — Evaluate the supported Next.js and React upgrade path. Address the remaining Next.js and PostCSS audit findings and check ESLint peer support in the import, React and JSX accessibility plugins.
- [ ] **License** — Ask Legal to confirm the proprietary notice and rights holder before adopting a repository license.
- [x] **Observability** — Evaluate opt-in Sentry reporting in the browser, server and edge runtimes. Confirm that missing configuration sends nothing. Exclude booking details and keep replay disabled pending privacy review.
- [x] **Automation** — Decide independently on automatic Claude review and mention-triggered assistance. Review permissions, trusted triggers, cost and ownership before enabling either workflow.
- [x] **Contributor tooling** — Consolidate relevant Ruflo and ECC conventions, reviewer, explorer and documentation roles. Review hooks, agent settings and local cache exclusions. Keep generated identities, session history and private memory out of version control.

The [contributor guide](CONTRIBUTING.md) records the decisions to defer Sentry and both automatic workflows. The [scorecard](.harness/gtm/20261218-2359/readiness.md) records framework validation and remaining peer warnings.
