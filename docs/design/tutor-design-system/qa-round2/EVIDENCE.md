# QA round 2 evidence — ai-tutor PR #35

**Head:** `b6d53681c2027c05b95227fb35352b647b688164`  
**Base:** `fix/tutor-cookie-banner-mobile` (`bf106db`, which includes main `#34` `bfd5a4db`)  
**When:** Tue Dec 1, 2026, ~8:40 PM ET (America/New_York)  
**How:** local `next build` + `PORT=3103 npm start` at this head. No Vercel preview (unsigned commits). No merge, no deploy.

## Product fixes on this head

| AC | Fix | Proof |
|---|---|---|
| 25 | Inherited cookie-banner hotfix `#37`. | At 390, banner height **106px** (under the 120px production cap; `#35` was 140px). Accept all is one line, ink `rgb(19, 18, 33)`. Terms, `$249` price line, and Pay all scroll fully clear (`banner_390` in `evidence.json`; `mobile-390-book-form.png`). |
| 4 | Landing hover is a colour change only; leftover `.hero-glow-*` isolated behind `body:not(:has(.lp))`. | `app/landing.css` AC-4 block; `app/globals.css`. |
| 29 | `.rv` reveal animates `transform` only (no opacity fade on ink-72 text). | `LandingMotionInner.tsx`; `desktop-1440-book-form.png` is not mid-fade. |
| 30 | Terms checkbox hit target is **44×44**. | Measured 44×44 at 1440 and 390. Focus-ring shots: `desktop-1440-focus-agree.png`, `desktop-1440-focus-pay.png`, `mobile-390-focus-agree.png`, `mobile-390-focus-pay.png`. |
| 35 | Pay spinner removed; label still changes to “Opening checkout…”. Playwright spec: `e2e/animated-properties.spec.ts`. | No `lp-spin` in CSS. INP-style event timing max **16ms** on the hero CTA and form fields (`evidence.json`). |
| 14 | Workflow path widened from x=46–60 to x=22–78 in the 100×320 viewBox. | `desktop-1440-mid-hero-travel.png`, `desktop-1440-mid-hero-station4.png`, `mobile-390-mid-hero-travel.png`, `mobile-390-mid-hero-station4.png`. CLS after hero scroll: **0** (Playwright); Lighthouse CLS **0.00008**. Both under 0.01. |

## Evidence FAILs

### AC-11 — H1 is LCP

`lcp.json`, PerformanceObserver on a local prod load:

- 1440: LCP is `H1` “Start setting up AI on the tools you already use, in one session.” at **56ms**, size 151011.
- 390: same H1 at **44ms**, size 45250.

H1 has no animation class. `LandingMotion` still defers GSAP by two rAF after hydration.

### AC-28 — axe-core

`axe-core` 4.10.3 via Playwright, WCAG 2 A/AA + 2.1 A/AA, at 1440 and 390:

| Page | Width | Serious/critical |
|---|---|---|
| `/` | 1440, 390 | 0 |
| `/request-received` | 1440, 390 | 0 |
| 404 | 1440, 390 | 0 |

The App Router `app/error.tsx` UI was not hit (no public error URL). Full payloads are in `evidence.json`.

### AC-32 — 320px and 200% text

`home-320px.png`, `book-320px.png`, `home-1440-200pct.png`, `book-1440-200pct.png`, `home-390-200pct.png`, `book-390-200pct.png`.

Horizontal overflow: 0px at 320, at 1440@200% font-size, and at 390@200% font-size (`evidence.json` `hscroll_*`).

### AC-33 — Lighthouse mobile and INP

`lighthouse-mobile.report.html` / `.json`, one run against the local prod server (localhost, not a field number):

- Performance **100**, Accessibility **100**
- LCP **0.75s** (< 2.5s)
- CLS **0.00008** (< 0.1)
- TBT **50ms**

INP is not emitted by this Lighthouse lab run. Playwright `PerformanceObserver` (`event` entries) on the hero CTA click and name/email typing: max duration **16ms** (< 200ms). See `evidence.json` `event_timing_390`.

### AC-34 — gzip JS delta vs #29

Compared first-load JS for `/` (app `layout` + `page` + shared chunks + polyfills, gzip -9) at PR #29 head `72c0d65` vs this head:

- #29: 135,248 bytes gzip
- #35: 135,740 bytes gzip
- **Delta: +492 bytes (0.48 kB)**, under the 6 kB cap

Next build output (gzip, Next 14): `/` 4.11 kB / First Load 91.5 kB on #29 vs 4.56 kB / 92 kB on this head.

Same self-hosted Inter file as #29 (`app/fonts/inter-latin-wght.woff2`, 48256 bytes). No `three` dependency, no new font files, no CDN font or script imports in `layout.tsx`.

## Shot index

All files live in this folder, plus the hotfix before/after set at `/workspace/tutor-dobeu/design-system/preview-shots/hotfix-banner-*.png`.
