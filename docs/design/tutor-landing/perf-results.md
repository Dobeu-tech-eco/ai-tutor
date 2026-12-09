# perf-results — tutor.dobeu.net $249 landing

All numbers below are measured on this box (local static server `http://127.0.0.1:8741/tutor/`, prototype build). Nothing is estimated or invented. Production numbers will differ (Vercel edge, Next.js bundle, PostHog loader) and must be re-measured on the preview URL by the CTO.

## Targets vs measured (mobile 390×844, 4× CPU)

| Metric | Target | Measured (median of 3, Playwright) | Lighthouse mobile (simulated) | Result |
|---|---|---|---|---|
| LCP | < 2.5 s | 620 ms | 0.8 s | PASS |
| CLS | < 0.1 | 0 | 0 | PASS |
| INP | < 200 ms | 40 ms (worst interaction; INP proxy, see method) | TBT 20 ms (Lighthouse navigation mode cannot measure INP) | PASS |
| Scroll | ≥ 55 fps | 60 fps | — | PASS |

Lighthouse category scores: performance 1, accessibility 1, best-practices 1, SEO 1. FCP 0.8 s, Speed Index 1.0 s. Run at Dec 1, 2026, 8:42 AM ET.


## Per-run (Playwright)

| Run | LCP | CLS | Worst interaction | Scripted scroll |
|---|---|---|---|---|
| 1 | 668 ms | 0 | 48 ms (49 interaction events ≥16 ms) | 60 fps (p95 frame 16.8 ms, 179 frames) |
| 2 | 612 ms | 0 | 40 ms (36 interaction events ≥16 ms) | 60 fps (p95 frame 16.8 ms, 179 frames) |
| 3 | 620 ms | 0 | 40 ms (91 interaction events ≥16 ms) | 60 fps (p95 frame 16.7 ms, 179 frames) |

## Method

- **Playwright run** (`../perf.mjs`): Chromium via Playwright 1.65.1, viewport 390×844 @3x, `isMobile`, touch; CDP `Emulation.setCPUThrottlingRate` 4; network 150 ms RTT / 1.6 Mbps down. LCP and CLS from `PerformanceObserver` (buffered). Worst interaction = max `event` timing duration (`interactionId` set, threshold 16 ms) across the scripted taps/typing: hero CTA tap, invalid submit tap, typing in name/email/goal, checkbox tap. This is the same measurement INP is built from, over a short session; field INP needs real users. Scroll = average rAF frame rate while scrolling the whole page top→bottom in 3 s with the throttle on.
- **Lighthouse** 13.6.0 CLI (`--form-factor=mobile`, screen 390×844 @3x, simulated throttling, `cpuSlowdownMultiplier=4`), HeadlessChrome 156. Reports: `proof/perf/lighthouse-mobile.report.html` / `.json`.
- Remaining Lighthouse opportunities (not failures): unused JS (~55 KiB, GSAP core is loaded whole; tree-shaken in the Next.js port), cache headers (local server sends none), render-blocking CSS (~Est savings of 150 ms; inline critical CSS in the port).
