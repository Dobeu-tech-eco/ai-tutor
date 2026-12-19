# Local production checks

The final build passed lint, TypeScript, 103 Vitest cases across 15 files and Next.js production compilation. The Next.js 16 build transfers 48 KiB more on the landing and 46 KiB more on the receipt than the #42 baseline. Monitor deployed asset sizes. The landing defers its animation bundle while reduced motion is selected. A ResizeObserver measures the visible cookie notice.

## Lighthouse 13.9.0

One local run per preset on the December 19 Next.js 16 candidate following #42. These simulated lab measurements used no production service configuration or opted-in analytics. The [Phase 2 preview](readiness.md) was checked separately at `348d918`. Field performance remains unverified.

| Page | Preset | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | CLS | Transfer |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Landing | Mobile | 100 | 100 | 100 | 100 | 0.8 s | 30 ms | 0 | 286 KiB |
| Landing | Desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 ms | 0 | 286 KiB |
| Receipt | Mobile | 100 | 100 | 100 | 63 | 0.8 s | 0 ms | 0 | 237 KiB |
| Receipt | Desktop | 100 | 100 | 100 | 63 | 0.2 s | 0 ms | 0.006 | 237 KiB |

The only failing receipt SEO check is crawlability. Keep noindex on this transactional page. Lighthouse also identified network dependency chains and mobile render-blocking assets. Reassess these on the deployed site before changing critical styles or font loading.

## Live sites and preview

One Lighthouse lab run per device preset on December 19. Both live sites link to each other. The live tutor used the code already deployed before #47.

| Homepage | Preset | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| tutor.dobeu.net | Mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 ms | 0 |
| tutor.dobeu.net | Desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 ms | 0 |
| dobeu.net | Mobile | 91 | 100 | 100 | 100 | 2.7 s | 240 ms | 0 |
| dobeu.net | Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 ms | 0 |

The studio mobile run identified the hero heading as the largest content element. Profile first-render work and the shared JavaScript chunk with 27 KiB of estimated unused code before changing the landing page. These measurements are separate from [studio dashboard PR #435](https://github.com/Dobeu-tech-eco/new-dobeu-net/pull/435), whose protected preview redirected to Vercel login.

Tutor preview c519d16 scored 100 for performance and accessibility, 92 for best practices and 66 for SEO on both presets. The site blocked the injected Vercel feedback script and Vercel set an X-Robots-Tag of noindex. Keep the preview excluded from search and preserve the production content security policy.

## Browser coverage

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

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Serve the build with `npm start -- -H 127.0.0.1 -p 3103`. With Playwright browsers installed, run `npm run test:e2e -- --browser=chromium` and repeat for Firefox. Point PLAYWRIGHT_BASE_URL at a trusted local HTTPS endpoint for WebKit. For Lighthouse, use the default mobile preset and repeat with `--preset=desktop` on / and /request-received.
