# Local production checks

## Release candidate `b11dbbb` (#67) · 2027-01-01

Verified locally on Node 22.24.0 and npm 11.21.3 against the merge commit on `origin/main`.

| Check | Result | Evidence |
| --- | --- | --- |
| `npm ci` | Pass | 437 packages added, 438 audited, 0 vulnerabilities reported |
| `npm run lint` | Pass | 0 errors, 0 warnings |
| `npm run typecheck` | Pass | 0 TypeScript errors |
| `npm test` | Pass | Vitest 5.1.2, 236 passed, 0 failed, 0 skipped across 26 files |
| `NEXT_PUBLIC_TUTOR_V2=1 npm run build` | Pass | Next.js 16.5.3 (Turbopack) compiled and generated 12/12 static pages |
| Playwright Chromium | Pass | 115 passed, 0 failed, 0 skipped across 10 files with 2 workers in 43.1 s |

Chromium ran at `http://127.0.0.1:3111` with non-local host resolution blocked. All 29 booking cases passed, including retries, timeouts, duplicate submissions and checkout references. The tests intercepted `/api/booking` and Stripe navigation. No live booking, payment or mail request was sent.

npm warned about ESLint 10 peer ranges for the import, JSX accessibility and React plugins and the `core-js` postinstall script missing from `allowScripts`. Vite warned that its future native loader cannot load the current Vitest config as CommonJS. Playwright workers ignored `NO_COLOR` because `FORCE_COLOR` was set.

Firefox, WebKit, Lighthouse and hosted checks were outside this run. [Open checks](readiness.md#open-checks) include Legal approval for `b11dbbb`, hosted preview and sandbox verification, production Resend setup, physical-device screen reader testing and post-launch Stripe reconciliation.

## Lighthouse 13.9.0 (December 19, 2026)

The December build transferred 48 KiB more on the landing and 46 KiB more on the receipt than the #42 baseline. Monitor deployed asset sizes. The landing defers its animation bundle while reduced motion is selected. A ResizeObserver measures the visible cookie notice.

One local run per preset on the December 19 Next.js 16 candidate following #42. These simulated lab measurements used no production service configuration or opted-in analytics. The [Phase 2 preview](readiness.md) was checked separately at `348d918`. Field performance remains unverified.

| Page | Preset | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | CLS | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Landing | Mobile | 100 | 100 | 100 | 100 | 0.8 s | 30 ms | 0 | 286 KiB |
| Landing | Desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 ms | 0 | 286 KiB |
| Receipt | Mobile | 100 | 100 | 100 | 63 | 0.8 s | 0 ms | 0 | 237 KiB |
| Receipt | Desktop | 100 | 100 | 100 | 63 | 0.2 s | 0 ms | 0.006 | 237 KiB |

The only failing receipt SEO check is crawlability. Keep noindex on this transactional page. Lighthouse also identified network dependency chains and mobile render-blocking assets. Reassess these on the deployed site before changing critical styles or font loading.

## Live sites and preview

Post-merge Lighthouse lab runs on December 19 against live production (`tutor.dobeu.net` at `257e2ee` from #47; `dobeu.net` at `c57ccb7` after studio #435, #436 and #437 merged). Both live sites link to each other, `/book` redirects 307 to `/#book`, and `/request-received` preserves `noindex`.

| Live page | Preset | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| tutor.dobeu.net/ | Mobile | 100 | 100 | 100 | 100 | 1.0 s | 10 ms | 0 |
| tutor.dobeu.net/ | Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 ms | 0 |
| tutor.dobeu.net/request-received | Mobile | 100 | 100 | 100 | 63 | 0.9 s | 0 ms | 0 |
| tutor.dobeu.net/request-received | Desktop | 100 | 100 | 100 | 63 | 0.2 s | 0 ms | 0.006 |
| dobeu.net/ | Mobile | 97 | 100 | 100 | 100 | 2.6 s | 10 ms | 0 |
| dobeu.net/ | Desktop | 100 | 100 | 100 | 100 | 0.7 s | 0 ms | 0 |
| dobeu.net/labs | Mobile | 98 | 100 | 100 | 100 | 2.4 s | 0 ms | 0 |
| dobeu.net/labs | Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |

On `new-dobeu-net` `main` CI ([run 50504726489](https://github.com/Dobeu-tech-eco/new-dobeu-net/actions/runs/50504726489)), hosted mobile Lighthouse completed six runs without warnings, scoring 97 on Home (LCP 2.1 s, TBT 150 ms, CLS 0) and 92 on Labs (LCP 3.2 s, TBT 140 ms, CLS 0), with 100 in accessibility, best practices and SEO.

Live Chromium checks on `tutor.dobeu.net` (`257e2ee`) confirmed immediate keyboard reopen of Cookie preferences (focus moves to Close), post-save focus on `main#main`, persistent banner suppression on reload, footer reopen focus retention, GPC overriding analytics opt-in (`{"analytics":false,"marketing":true}`), DNT hiding consent controls, Light/Dark appearance toggling with zero WCAG A/AA axe violations, and zero page errors. Live dark-mobile Chromium checks on `dobeu.net` (`c57ccb7`) confirmed zero WCAG A/AA axe violations and reciprocal links to `tutor.dobeu.net`.

## Browser coverage (December 19, 2026)

31 checks passed on each of Chromium, Firefox and WebKit. The suite used local HTTP for Chromium and Firefox. WebKit used a local TLS proxy with a temporary certificate because the production CSP upgraded asset requests.

- Axe reported zero violations in the selected WCAG A and AA rules on the landing, receipt and 404 at 320, 768 and 1440 CSS pixels in both color schemes. The open preferences dialog was scanned on the 320px landing.
- On preview c519d16 an immediate reopen could be lost while the previous dialog close event was queued. The native dialog now owns its open state. The regression test reopens in the same browser task and checks focus and discarded edits after the close event.
- The three ways to save a choice from Manage previously left focus on the document body. Saving, accepting or declining now focuses main when the banner opener disappears. Opening from the footer preserves focus on that button even if the banner was still visible.
- Verified that stored string and numeric values cannot opt visitors in, preference changes update immediately and declining persists after reload.
- Tested system changes, manual overrides, reload persistence, disabled storage, GPC, Escape, focus return, decline and reopening. Reflow checks include a 390px viewport at twice the default root text size and a short 1024 × 320 window.
- Verified that the open notice clears the payment and footer actions at 390 and 1440 pixels, that declining releases its reserved space, and that Do Not Track hides consent controls even after an earlier opt-in.
- Arrival plays on a fresh studio referral with motion enabled. Reloading, a different referral and enabling motion later in the visit all keep the arrival off.
- At 390 and 1440 pixels the booking test intercepted the POST, returned a 502, retried, and intercepted Stripe navigation. No live charge or notification was sent. A one-time header measurement error triggered the error boundary. Try again restored the booking form in all three browsers.
- Visually reviewed the desktop and mobile hero, booking section, receipt, 404 and preferences. Held application scripts to verify the first paint with a returning visitor and short viewport. See [studio checks](dashboards.md) and [payment evidence](analytics-tracking.md). Manual screen reader testing and physical devices remain outstanding. Automated results alone cannot establish WCAG compliance.

## Repeat locally

Run the first five commands in the table in order. Serve the build with `npm start -- -H 127.0.0.1 -p 3111`. In a second terminal, run `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3111 npm run test:e2e -- --browser=chromium --workers=2`. Stop the server when finished.

For additional coverage, use `PLAYWRIGHT_BROWSER=firefox npm run test:e2e`. For WebKit, set `PLAYWRIGHT_BROWSER=webkit` and point `PLAYWRIGHT_BASE_URL` at a trusted local HTTPS endpoint. For Lighthouse, use the default mobile preset and repeat with `--preset=desktop` on `/` and `/request-received`.
