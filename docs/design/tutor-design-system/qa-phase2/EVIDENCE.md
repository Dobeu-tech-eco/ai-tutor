# Phase 2 visual evidence (stacked on #35 at f4e4e4be)

Local production server: `http://127.0.0.1:3106` (`npm run build && PORT=3106 npm start` from `/workspace/at35` on branch `cto/tutor-ds-phase2`).

## Cookie banner

Copy is `400 0.75rem/1.25` (12px at a 16px root, 24px at 200% text). Decline / Accept all use `font-size: 0.8125rem` and `min-height: 2.75rem` (13px / 44px at a 16px root; 26px / 88px at 200%). At 390 the banner stays one row at 100% text (`flex: 1 1 10rem` on the copy) and wraps at 200%; the two actions share the wrapped row 50/50, or stack if the nowrap labels do not fit. `--cookie-banner-space` is observed live as banner height + 16px (0 when hidden); CSS fallback is `max(88px, 5.5rem)`.

| Viewport | Text | Height | Font | Accept all | Notes |
| --- | ---: | ---: | ---: | --- | --- |
| 390×844 | 100% | **69 px** (≤72) | 12px (buttons 13px / 2.75rem) | 1 line | CTA / terms / Pay clear of the banner |
| 1440×900 | 100% | 53 px | 12px | 1 line | |
| 390×844 | 200% | **315 px** | 24px (buttons **26px**) | 1 line | Copy wraps above the buttons. Labels did not fit 50/50 at 26px, so Decline / Accept all stack at full width (88px each). Live `--cookie-banner-space: 331px`. Pay scrolls clear (top 171.7, bottom 253.3, header bottom 160, banner top 529). |
| 1440×900 | 200% | 67 px | 24px | 1 line | |

Hover on Accept all uses `var(--ink-hover)` / `var(--canvas)` (`--ink-hover: #0c0b16` in `app/tokens.css`). Consent logic in `CookieBanner.tsx` was not changed.

## Header stick

Unstick when header height > 20% of the viewport (`headerShouldUnstick`, ResizeObserver on `.site-head` sets `data-unstick`, CSS `position: static`).

- 390 @ 100%: height 80 px (9.5% of 844), `position: sticky`, unstick=false
- 390 @ 200%: height 160 px (18.96% of 844), `position: sticky`, unstick=false — correctly stays sticky; CCD's earlier ~190 px report is no longer the measured height (lockup is `max(80px, 5rem)` = 160 px at a 32px root)
- 1440 @ 200%: height 160 px (17.8% of 900), `position: sticky`, unstick=false

Unit tests cover the 168 / 169 px threshold on an 844 px viewport and the CSS hook.

## Hero end (390 @ 100%)

Mobile workflow ScrollTrigger end moved from `bottom 45%` to `bottom 70%`. At the end of the hero track the visible station is **You send it** (top 120.6, fully below the 80 px header hairline). See `hero-end-390.png`.

The previous station, **You review and edit**, is fully behind the opaque header (top 23.7–bottom 72.3 vs header bottom 80) — not a visible sliver kissing the hairline. A naive overlap metric flags it; the screenshot does not.

## AC-30 / AC-32 (no regress)

- `#agree` focus target at 390 / 100%: 44×44, top 175.8, clear of the header and the banner
- Consent label font: 16px at 100%, 32px at 200% (ratio 2.0, rem)
- `#pay` at 390 / 100% (scrolled): top 319.3, bottom 371.3, clear of header and banner
- `#pay` at 390 / 200% (scrolled): top 171.7, bottom 253.3, clear of header (160) and banner (top 529, height 315, space 331px)

## /request-received (AC-22)

Shared header + footer on 390 and 1440. No route line. Copy strings unchanged. `body:not(:has(.lp))` reserves `--cookie-banner-space` under the footer (the follow-up shell renders `<footer>` outside `main.followup`).

- 390 footer at max scroll: bottom 773.8, banner top 790, `--cookie-banner-space: 70px` (54+16). Legal links clear. See `request-received-390-footer.png`.
- The top-of-page `request-received-390.png` still shows the mid-footer behind the fixed banner because the page is taller than 844; scrolling clears it.

## In-body links

Session Terms and email links on `/request-received` (`.followup-copy a`) and Session Terms under the price on `/book` (`.lp .price a`):

- `text-decoration: underline`
- `text-decoration-thickness: 1px`
- `text-underline-offset: 0.2em` (measured 3.6px at 18px type on `/request-received` 1440; 6.8px at 34px on `/book` 200%)
- `text-decoration-color: color-mix(in srgb, currentColor 40%, transparent)` — computed `color(srgb 0.0745 0.0706 0.1294 / 0.4)` (`#131221` at 40%)
- `:hover` / `:focus-visible`: `text-decoration-color: currentColor` (computed `rgb(19, 18, 33)`), thickness stays 1px

Footer nav (and footer email) stay `text-decoration: none`.

## Shots

- `/workspace/tutor-dobeu/design-system/qa-phase2/home-390.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/banner-390.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/hero-end-390.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/book-390.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/focus-agree-390.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/home-1440.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/banner-1440.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/book-1440.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/home-390-200pct.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/banner-390-200pct.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/book-390-200pct.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/book-390-200pct-pay.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/home-1440-200pct.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/banner-1440-200pct.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/book-1440-200pct.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/request-received-390.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/request-received-390-footer.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/request-received-1440.png`
- `/workspace/tutor-dobeu/design-system/qa-phase2/EVIDENCE.md`
- `/workspace/tutor-dobeu/design-system/qa-phase2/evidence.json`
