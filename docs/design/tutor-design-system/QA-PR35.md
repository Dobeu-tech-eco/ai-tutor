# Visual QA: ai-tutor PR #35 (tutor design system, Phase 1)

**Reviewer:** CCD (CDO)  
**Reviewed:** Tue Dec 1, 2026, 8:28 PM ET  
**PR:** https://github.com/Dobeu-tech-eco/ai-tutor/pull/35 (draft, open)  
**Head:** `839bade7717a63bbd90c1cbfcf28ee09161e9164`  
**Parent / claimed base:** `6efef7de2ddd101ab801455a8a2bd66a9ce50014`  
**GitHub PR base (current main):** `bfd5a4db70912d3cb1d83a17219bf465b0deff77` — this head is **1 commit behind** main (`#34`, request-received copy). `#35` does not touch that file, so a merge should keep `#34`, but the request-received screenshots on this head are pre-`#34`. Rebase onto main before merge.  
**CI:** reported green. Commit is unsigned; no Vercel preview.  
**Scope:** SPEC §9 criteria **1–16 and 28–35** (HANDOFF Phase 1, pages touched). Criteria **17–27 and 36–38** are Phase 2 and are marked OUT OF SCOPE, except **AC-25** which is failed under the known-issue exception (see below).  
**Sources:** SPEC.md and HANDOFF.md; draft PNGs; every PNG in `preview-shots/` opened and measured; PR diff and file contents at the head (read-only, no GitHub comment/approve/push). Contrast computed from tokens and from rendered glyph cores.

**Verdict: do not sign off.** Phase 1 is not PASS.

## Counts

| Result | Count | IDs |
|---|---|---|
| PASS | 14 | 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 15, 16, 31 |
| FAIL | 10 | 4, 11, 14, 25, 29, 30, 32, 33, 34, 35 |
| OUT OF SCOPE | 14 | 17–24, 26, 27, 36–38 |

No soft-passes. Pay-at-booking copy on this head is intact: the hero note and the book intro both contain “$249, charged when you book”, and the price line is “$249 · one session · 60 minutes”. No other price appears. That copy comes from main `#33`, not from this diff, and must stay.

## Per-AC table

| AC | Result | Proof | Fix (FAIL only) |
|---|---|---|---|
| 1 | PASS | `app/tokens.css` defines every §3 colour, type, space, radius and motion token (H1 `clamp(2.375rem, 6.2vw, 4.25rem)` = 38–68px, body 17/18px, `--t-80/150/200/240`, `--ease`). `layout.tsx` imports it. Phase 1 components and `landing.css` consume `var(--…)`. `.lp`-scoped token copies are gone. Leftover DS v3 variables in `app/globals.css` are the Phase 2 cleanup named in HANDOFF. One spinner `rgba(255,255,255,0.4)` remains in `landing.css:200` — noted, not enough to fail the token system. | — |
| 2 | PASS | `layout.tsx` preloads self-hosted Inter (`display: swap`). Landing type uses `--font-sans`. No `text-transform: uppercase`, no italic, no mono on the landing. Shots show sentence-case labels (“Before”, “For 60 minutes”), not tracked caps. | — |
| 3 | PASS | Desktop hero glyph samples: CTA fill is `--action` `#5C50D7` (92,80,215); `--mark-violet` `#6B5CE7` (107,92,231) and `--mark-amber` `#F4A261` appear only in the mark/discs. Wordmark, body, borders and the Book/Pay pills do not use amber or mid-violet. | — |
| 4 | FAIL | `app/globals.css` `.ds-btn-primary:hover { filter: brightness(0.94); }` still applies to the cookie “Accept all” button on the landing (`CookieBanner` uses `ds-btn-primary`; the landing override in `landing.css:516-520` changes only fill colour). `.ds-btn` / `.field` rules in the same file also transition `box-shadow`. Unused `.hero-glow-*` rules still declare `radial-gradient` and `filter: blur(20px)`. Screenshots themselves are free of glow/glass on the landing canvas. | On any control that can render on `/`, remove `filter`, `box-shadow`, `backdrop-filter`, gradient and blur. Minimum: `body:has(.lp) .ds-btn-primary:hover, body:has(.lp) .ds-btn-ghost:hover { filter: none; box-shadow: none; }` and hover with `--action-deep` / border only. Delete or isolate `.hero-glow-*` so they cannot paint on tutor pages. |
| 5 | PASS | Header hairline at 78–79 CSS px at both 1440 and 390 (80px bar + 2px route/stations straddling the edge). Mark is 32px (`Navbar` + `.site-head .brand svg { flex: 0 0 32px }`). At 1440, first solid mark pixel is x=100 on both `desktop-1440-hero-top.png` and `shots/dobeunet-desktop-fold.png` (Look C). At 390@2x, first solid mark pixel is css x=19.5 on both tutor and dobeu.net. Within ±2px. | — |
| 6 | PASS | `components/Navbar.tsx` and every landing/404 shot: mark + “Learn with Dobeu” lockup (`aria-label="Learn with Dobeu, home"`) and one “dobeu.net” text link. No nav, theme toggle, or header CTA. `/request-received` still has no header — Phase 2 (AC-22). | — |
| 7 | PASS | `.header-route-fill` uses `transform: scaleX(0→1)`, origin left, `scrub: 0.24`. Four `aria-hidden` stations, not links, not focusable. Mid-scroll and book shots show the fill advancing and past stations filled `--action`. Default CSS fills the first (hero) station when JS does not scrub. | — |
| 8 | PASS | `position: sticky; top: 0` with no hide-on-scroll. `desktop-1440-mid-scroll.png` and `mobile-390-mid-scroll.png` keep the header in view. | — |
| 9 | PASS | `components/HandoffArrival.tsx`: plays only when `document.referrer` origin is `https://dobeu.net`, `navigation.type === "navigate"`, and reduced motion is off; 240ms, `--ease`, 0/20/40ms stagger; offsets violet (−120,24), deep (120,60), amber (64,−128); `played` guard prevents a second run. No mid-hero arrival screenshot (none expected on a direct load). | — |
| 10 | PASS | Arrival reads `document.referrer`, `matchMedia`, and the mark DOM only. It sets no cookie or storage. | — |
| 11 | FAIL | Hero H1 is server-rendered with no animation class, and `LandingMotion` defers arrival + GSAP by two `requestAnimationFrame`s after hydration (`LandingMotion.tsx:13-24`). That supports “painted first, no animation on H1”. There is **no performance trace** on this head, so “H1 is LCP” is not verified. No preview URL to capture one. | Run a performance trace (or Lighthouse on a local prod build of `839bade`) at 390 and 1440, show H1 as LCP with no animation on it, and attach the trace next to this report. |
| 12 | PASS | Hero strings in `Hero.tsx` / `HeroFlow.tsx` and in `desktop-1440-hero-top.png` / `mobile-390-hero-top.png` match the approved landing: H1, lede, “Book a session →”, caption, and the four step pairs. The note keeps the `e2b9c76` sentence and adds the required `#33` pay-at-booking line, “One session is $249, charged when you book.” Do not revert that addition. | — |
| 13 | PASS | All four labels are in the DOM at first paint (not `opacity: 0` / `hidden`). Desktop hero shows all four. CSS: inactive `--ink-72`, active `--ink`. Rendered cores: active 18.48:1, inactive 7.45:1, caption `--ink-62` 5.18:1. | — |
| 14 | FAIL | `HeroFlow.tsx` path is an S only in name: x moves between **46 and 60** in a 100-wide viewBox, so `desktop-1440-hero-top.png` and `mobile-390-hero-top.png` read as a nearly straight vertical line. The draft (`draft/draft-hero-desktop-1440x900.png`, `draft-hero-mobile-390x844@2x.png`) and SPEC §4.2 call for a readable SVG S-curve. There is also **no mid-hero scroll shot** at either width showing discs separated on the route or reassembled at station 4, and no CLS figure. Travel is implemented in `setupWorkflow()` (`transform` / `opacity`, travel radii 40/34/46, 185vh sticky track, mobile `top 82% → bottom 45%`) but it is not visually evidenced, and a flat path will make that travel hard to read. | Widen the route path to match the draft (horizontal amplitude on the order of the draft, not a 14-unit wobble). Add 1440 and 390 mid-hero screenshots: discs lifted and travelling, then reassembled at station 4. Attach CLS for the hero (< 0.01). |
| 15 | PASS | One accent-filled “Book a session →” above the fold; one “Continue to payment →” at the end (`BookCta.tsx`, `BookingForm`). Desktop hero CTA is 205×52 at y=560–611, above the banner at y=833. Mobile hero CTA is 350×52 at y=382–434; banner top is y=704. Cookie banner is visible in both hero shots and does not cover the hero CTA. | — |
| 16 | PASS | `BookCta` focuses `#book` on click (`requestAnimationFrame` + `focus({ preventScroll: true })`). `#book` is a `<section tabIndex={-1}>` with `scroll-margin-top: calc(var(--header-height) + var(--space-24))`. | — |
| 17 | OUT OF SCOPE | Phase 2 (verbatim string CI). | — |
| 18 | OUT OF SCOPE | Phase 2 ($249 once). Observed, not scored: `$249` currently appears in the hero note, the book intro, and the price line, from `#33`. Keep that pay-at-booking wording. | — |
| 19 | OUT OF SCOPE | Phase 2 (form states). | — |
| 20 | OUT OF SCOPE | Phase 2 (terms checkbox gate). | — |
| 21 | OUT OF SCOPE | Phase 2 (checkout path). Diff does not touch Stripe / payment-link files. | — |
| 22 | OUT OF SCOPE | Phase 2 (`/request-received` shell). Shots show no shared header and pre-`#34` copy, because this head is based on `6efef7de`. | — |
| 23 | OUT OF SCOPE | Phase 2 (404/error restyle). 404 already uses the shared header with no route line, which is the right shell. | — |
| 24 | OUT OF SCOPE | Phase 2 (notification email). | — |
| 25 | FAIL | **Known-issue exception.** The CTO flagged that at 390px the cookie banner covers the book form, terms checkbox and Pay button, and asked not to fail `#35` unless `#35` makes it worse. It does. On this head the banner is **140px** tall (`mobile-390-book-form.png`, `mobile-390-price-pay.png`, top at y=1408 of 1688). “Accept all” wraps onto two lines. The banner clips the last line of the terms (“cancels.”) and hides the price line and Pay button. Baselines at the same 390@2x canvas are **120px** with a single-line “Accept all”: `preview-shots/hotfix-banner-before-390-book.png` and `shots/pr29-book-invalid-mobile.png` (those two banner crops are pixel-identical). In the before shot the full terms text and the “$249 · one session · 60 minutes” line stay visible; only Pay is covered. `.lp { padding-bottom: 112px }` is shorter than the 140px banner, so the Pay button cannot be scrolled clear. CookieBanner.tsx is not in the diff; the wrap is a typography/layout side effect on this head (likely `--font-sans` now flowing into `.cookie-banner` / `.ds-btn`). Desktop banner stays 67px and is fine. | Restore a ≤120px banner at 390 (SPEC target is ≤72px, which can land in the promised cookie PR, but `#35` must not be taller than production). Keep “Accept all” on one line (`white-space: nowrap` and/or a wider action). Raise `.lp` `padding-bottom` to at least the real banner height plus 8px so terms, price and Pay can scroll above it. Re-screenshot 390 `#book` after the fix. Do not treat this as the pre-existing bug alone. |
| 26 | OUT OF SCOPE | Phase 2 (PostHog consent). | — |
| 27 | OUT OF SCOPE | Phase 2 (privacy / 18+ / footer terms link). | — |
| 28 | FAIL | No axe-core run is attached for `/`, `/request-received`, 404 or error at either width. No preview URL to run one against. | Run axe-core via Playwright at 1440 and 390 on those four pages at this head (local prod build is fine) and attach a 0 serious/critical report, or the violations. |
| 29 | FAIL | Token pairs and **resting** rendered colours pass (see contrast appendix): ink 18.48:1, ink-72 7.45:1, ink-62 5.18:1, white on action 5.86:1, error 8.94:1, field border 3.50:1 (non-text). But `LandingMotionInner.tsx` reveals `.lp .rv` from `opacity: 0.65`. `.band-head.rv` includes the muted lede. `desktop-1440-book-form.png` is mid-reveal: “Book your session” core (101,100,110) = **5.83:1** (still AA); the lede core (144,143,150) = **3.20:1**, below 4.5:1. `desktop-1440-price-pay.png` (post-reveal) has the same lede at 7.45:1. | Do not multiply opacity on `--ink-72` / `--ink-62` text. Animate `transform` only for `.rv`, or start opacity at 1, or raise the floor until ink-72 on white stays ≥4.5:1 for the whole tween. Re-screenshot `#book` at 1440 without a mid-tween fade. |
| 30 | FAIL | `.lp .agree input` is **22×22px** (`landing.css:438-443`). Measured checkbox width on `mobile-390-book-form.png` is ~21 CSS px. The row/label have `min-height: 44px`, but a programmatic check of the input itself will fail. Header lockup, studio link, CTAs (52px), skip link, footer links and cookie “Manage” are ≥44px in CSS. Focus ring is `outline: 2px solid var(--ink); outline-offset: 3px` on `.lp :focus-visible` (not hidden by the 80px header, given `#book` scroll-margin). No focus-state screenshot. The 22px checkbox is likely pre-existing, but AC-30 applies to the landing, which this PR touches. | Make the checkbox’s hit target ≥44×44 CSS px (padding on the input or a 44px visually-centered hit area) without changing the legal copy. Add the programmatic ≥44×44 check and a focus-ring screenshot at 390 and 1440, including a field near the sticky header and near the cookie banner. |
| 31 | PASS | `gsap.matchMedia` only starts header scrub, workflow, pointer follow and reveals when `(prefers-reduced-motion: no-preference)`; `media.revert()` covers a mid-visit change. Arrival bails out when reduced motion matches and cancels in-flight animations on `change` (underlying assembled state remains). CSS: transitions 0ms, hero track unsticks, spinner hidden. Default route shows track + first station filled, no `scaleX` scrub. No reduced-motion screenshot was provided; the paths are complete in code. | — |
| 32 | FAIL | No 320px or 200% text-size screenshots, and no horizontal-scroll / clipping check is attached. | Capture `/` at 320px and at 200% text (1440 and 390), and show no horizontal scroll and no clipped text (cookie banner included). |
| 33 | FAIL | No Lighthouse mobile run and no INP trace on this head. The PR says these were not re-measured. There is no preview URL. | Run Lighthouse mobile once on a local prod build (or a later preview) of `839bade`: performance ≥90, accessibility ≥95, LCP <2.5s, CLS <0.1; attach an INP <200ms Playwright interaction trace on the hero CTA and the form fields. |
| 34 | FAIL | No gzip JS-delta vs PR #29 is reported. The PR lists `/` at 4.57 kB / First Load JS 92 kB, which is not the required delta. No new font files or CDN imports were found in `layout.tsx` or the `next.config` assertion in `landing-copy.test.ts`. | Measure JS added over #29, gzipped, and report the number (must be ≤6 kB). Confirm no three.js, no new font files, no CDN requests. |
| 35 | FAIL | Hero/header/arrival motion in this PR is `transform` and `opacity` with 80–240ms and `cubic-bezier(0.16,1,0.3,1)` / `expo.out`, cap respected for those paths. But: (1) no Playwright recording of animated properties is attached; (2) `.lp .cta[aria-busy] .spin` uses `animation: lp-spin 700ms linear infinite` (`landing.css:206-209`), over the 320ms cap and a loop; (3) global `.ds-btn-primary:hover` still animates `filter`, and `.field` rules still transition `box-shadow`. | Delete or replace the 700ms looping spinner with a label change at `aria-busy` (already required under reduced motion). Kill filter/box-shadow transitions on landing-visible controls (same as AC-4). Attach the Playwright test that records animated properties and shows only `transform` and `opacity`. |
| 36 | OUT OF SCOPE | Phase 2 (Playwright click-through). | — |
| 37 | OUT OF SCOPE | Phase 2 (typecheck / lint / unit / build). PR claims tsc, lint, vitest 72, and `next build` are green; not re-run here. | — |
| 38 | OUT OF SCOPE | Phase 2 (preview only / no merge). This remains a preview-only draft PR. Do not merge or deploy on this review. | — |

## Known production cookie bug

Pre-existing at 390px: the banner covers the Pay button. `#35` makes that worse (AC-25): banner 120px → 140px, “Accept all” wraps, and the terms last line plus the price line are now covered as well. The CTO’s follow-up cookie PR needs to fix this regression, not only the original overlap. Desktop 67px banner is acceptable and does not cover Pay (`desktop-1440-price-pay.png`, CTA y=713–764, banner y=833).

`.lp { padding-bottom: 112px }` was already in `landing.css` (unchanged in the diff) and is now insufficient.

## Taste (not a separate AC, does not block by itself)

The landing is quiet and close to the bar: white canvas, Inter, no stat strips, no mono/uppercase labels, no generic cards, no glow or glass. One accent CTA. That part is right.

The main craft miss is the workflow route (AC-14): it should read as a journey, like the draft S-curve, not a straight list with a faint wobble.

Secondary, not scored under Phase 1 tokens: on `/` the cookie “Accept all” is ink/black (`landing.css` override); on 404 and `/request-received` it is `--action` violet. Unify in the cookie PR, using `--action` for the primary and a ghost for Decline, equal weight.

`--cta-height` is 52px (and the pills measure 52px). dobeu.net’s primary pill is 56px. Not an AC fail; worth aligning in Phase 2 if the handoff should feel identical.

`desktop-1440-book-form.png` vs `desktop-1440-price-pay.png`: the grey “Book your session” heading is the `.rv` mid-tween, not a token error. See AC-29.

`desktop-1440-cookie-banner.png` is a duplicate of `desktop-1440-hero-top.png`. Same for the mobile pair.

## Contrast appendix (computed)

| Pair | Ratio | AA |
|---|---|---|
| `--ink` `#131221` on `#fff` | 18.48:1 | pass (text) |
| `--ink-72` on `#fff` | 7.45:1 | pass (text) |
| `--ink-62` on `#fff` | 5.18:1 | pass (caption) |
| `#fff` on `--action` `#5C50D7` | 5.86:1 | pass (text) |
| `#fff` on `--action-deep` `#4A3FA8` | 8.18:1 | pass (text) |
| `--field-border` `#8A8798` on `#fff` | 3.50:1 | pass (non-text 3:1) |
| `--error` `#8A241C` on `#fff` | 8.94:1 | pass (text) |
| `--mark-amber` `#F4A261` on `#fff` | 2.06:1 | fail if used as text — correctly unused as text |
| `.rv` ink-72 at opacity 0.65, rendered in `desktop-1440-book-form.png` | **3.20:1** | **fail (AC-29)** |

Rendered glyph cores on `desktop-1440-hero-top.png` and post-reveal `desktop-1440-price-pay.png` match the token table (H1/active label ink 18.48, lede/note/inactive/studio-link ink-72 7.45, flow-cap ink-62 5.18, cookie text 6.20).

## What I did not do

- No GitHub comment, review, approval, or push.
- No Stripe writes, no payment, no production deploy.
- No axe, Lighthouse, INP, gzip-delta, 320/200%, or performance trace — those absences are FAILs above, not assumptions of a pass.
- I did not treat the missing Vercel preview as a product fail by itself; I judged the production-build screenshots plus the head code, as requested.

## Sign-off

**Not signed off.** 14 PASS, 10 FAIL, 14 OUT OF SCOPE. Re-run visual QA once the product FAILs (4, 14, 25, 29, 30, 35) are fixed and the evidence FAILs (11, 28, 32, 33, 34, and the Playwright artefact for 35) are attached for the same head.

---

# Round 2

**Reviewed:** Tue Dec 1, 2026, 8:47 PM ET  
**New head:** `b6d53681c2027c05b95227fb35352b647b688164`  
**Parents / rebase:** rebased onto cookie hotfix `#37` (`bf106db8`) on main `bfd5a4db` (`#34` is now in the ancestry; ahead of main by 3, behind 0).  
**Evidence:** `/workspace/tutor-dobeu/design-system/qa-round2/` (shots, `EVIDENCE.md`, `evidence.json`, `lcp.json`, `lighthouse-mobile.report.json`). I opened every new PNG, measured banner/checkbox/overlap, read the head CSS/JS, and checked the Lighthouse JSON myself. I did not trust `EVIDENCE.md` alone. No GitHub writes.

**Verdict: NOT SIGNED OFF.** Two Phase 1 FAILs remain (AC-30, AC-32).

## Round 2 counts (same 38 ACs)

| Result | Count | IDs |
|---|---|---|
| PASS | 22 | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 25, 28, 29, 31, 33, 34, 35 |
| FAIL | 2 | 30, 32 |
| OUT OF SCOPE | 14 | 17–24, 26, 27, 36–38 |

Previous PASSes (1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 15, 16, 31) did not regress. Pay-at-booking is still the only price: hero note and book intro say “$249, charged when you book”; the price line is “$249 · one session · 60 minutes”; `/request-received` now includes the `#34` line “one 60-minute Learn with Dobeu session for $249, charged at booking.” No other price appears.

## Previous FAILs, re-checked

| AC | Round 1 | Round 2 | Proof | Fix if still FAIL |
|---|---|---|---|---|
| 4 | FAIL | **PASS** | `landing.css` AC-4 block: `body:has(.lp) .ds-btn` and cookie/form controls set `filter: none; box-shadow: none` and hover by colour only (cookie primary hover `#0c0b16` — a leftover hex, not a filter). `.hero-glow-*` is gated on `body:not(:has(.lp))`. | — |
| 11 | FAIL | **PASS** | `lcp.json`: LCP is the H1 at 1440 (56ms, unthrottled local) and 390 (44ms). Lighthouse mobile (simulated throttle, `lighthouse-mobile.report.json`, LH 13.6.0) LCP **753ms** on `div#hero > div.hero-stick > div.hero-copy > h1`, nodeLabel “Start setting up AI on the tools you already use, in one session.” (`lcp-breakdown-insight`). H1 still has no animation class; motion still starts after two rAFs. (`evidence.json` has `lcp_1440`/`lcp_390` as null; I used `lcp.json` + the Lighthouse node, not that null.) | — |
| 14 | FAIL | **PASS** | Path widened to `M22…78` in a 100-wide viewBox (`HeroFlow.tsx`). `desktop-1440-mid-hero-travel.png` / `mobile-390-mid-hero-travel.png` show a readable S-curve with discs lifted and travelling. `*-mid-hero-station4.png` show the mark reassembled at “You send it.” Playwright CLS after hero scroll is **0**; Lighthouse CLS **0.00008**. Both under 0.01. Residual (not a fail): at the end of the 185vh sticky track, especially on mobile, a sliver of the previous label can meet the header bar. | — |
| 25 | FAIL (regression) | **PASS** | Inherited `#37`. Measured banner hairline at **106px** at 390 (`mobile-390-hero-top.png` and `mobile-390-book-form.png`, 105.5–106.0 CSS px from the bottom; matches `evidence.json` `banner_390.h = 106.39`). “Accept all” is one line, ink, sitting in an equal-width row with Decline. `mobile-390-book-form.png` and `mobile-390-focus-pay.png` show the price line and Pay fully above the banner (Pay also has a visible ink focus ring). Under the 120px production cap I set in Round 1. Residual: 106px is still above the Phase 2 ≤72px target; that stays out of Phase 1 scope now that the `#35` regression is closed. | — |
| 29 | FAIL | **PASS** | `LandingMotionInner.tsx` reveal is now `gsap.fromTo(..., { y: 12 }, { y: 0, …, clearProps: "opacity,transform" })` — no opacity fade. Mark/disc opacity on the workflow route is unchanged and is not body text. The book-form shot is scrolled to the terms, so it does not itself prove the heading colour; the code change is unambiguous. | — |
| 30 | FAIL | **FAIL** | Size is fixed: `.lp .agree input[type="checkbox"]` is **44×44** (`landing.css:439-441`). Playwright `getBoundingClientRect` reports 44×44 at 1440 and 390. Desktop `desktop-1440-focus-agree.png` shows the larger box and an ink focus ring (outer ~54px, consistent with 44px plus 2px outline and 3px offset). Desktop `desktop-1440-focus-pay.png` and mobile `mobile-390-focus-pay.png` show a clear Pay focus ring, not covered by the banner. **What is still wrong:** there is no `scroll-padding-top` for the 80px sticky header (only `#book` has `scroll-margin-top`, and `section` in `globals.css` uses 72px). `#agree` has none. `mobile-390-focus-agree.png` is a **byte-identical duplicate** of `mobile-390-book-form.png`: the script scrolled the checkbox to `top - 16px`, which parks it under the header, then focused it. The focused checkbox and its ring are not visible. `banner_390.clearAgree` is also a false clear — it tests `rect.top >= 0`, not `rect.top >= header`. | Set `html { scroll-padding-top: calc(var(--header-height) + 8px); }` (keep the existing `scroll-padding-bottom`), and/or `scroll-margin-top` on `#agree`, inputs, and the Pay button. Re-screenshot mobile focus-agree with the checkbox and its focus ring fully below the header and above the banner. Do not reuse the book-form frame. |
| 32 | FAIL | **FAIL** | 320px is fine: `home-320px.png` / `book-320px.png` (320×700 @2x), no horizontal overflow (`hscroll_320px.overflow = 0`), no clipped lockup, Pay and price clear the banner. Horizontal overflow at 1440@200% and 390@200% is also 0. **200% text is not fine.** The collector set `html { font-size: 200% !important; }` (a fair rem-based text resize; the 80px header does not scale). In `home-390-200pct.png` the skip link peeks into the viewport without a focus change in that script — `.lp .skip` is only hidden with `top: -60px`, and at 200% the control wraps and grows taller than 60px, covering the header (“content” in the ink pill). In `book-390-200pct.png` the lockup wraps and clips (“Learn” cut off, “Dobeu” overlapping the terms), and the last line of the 18+ notice (“session”) is cut by the cookie banner. | Hide the skip link with a offset that is taller than the control at 200% (for example `top: -200vh` or `transform: translateY(-150%)`, and show it only on `:focus`). Let the header grow or wrap the lockup so “Learn with Dobeu” and “dobeu.net” stay fully visible at 390×200% (do not clip them in an 80px bar). Make `padding-bottom` / `scroll-padding-bottom` large enough that the last legal line can scroll fully above the banner at 200%. Re-screenshot 390@200% and 1440@200%. |
| 33 | FAIL | **PASS** | Lighthouse mobile against the local prod server (`http://127.0.0.1:3103/`, simulated throttling, formFactor mobile): performance **100**, accessibility **100**, LCP **0.75s**, CLS **0.00008**, TBT **50ms**. INP is not in this LH 13 lab run. Playwright Event Timing on the hero CTA click and name/email typing: max duration **16ms** (click, keydown, input all 16ms), under 200ms. | — |
| 34 | FAIL | **PASS** | I did not independently rebuild `#29` and this head. The method in `EVIDENCE.md` is specific: first-load JS for `/` gzip -9 at `#29` `72c0d65` = 135,248 bytes vs this head 135,740, **delta +492 bytes (0.48 kB)**, far under the 6 kB cap. Next reports `/` 4.11 kB / 91.5 kB vs 4.56 kB / 92 kB. Same Inter file, no `three`, no new fonts, no CDN imports in `layout.tsx`. Plausible and well inside the budget. | — |
| 35 | FAIL | **PASS** | Pay spinner and `lp-spin` are gone; `aria-busy` still swaps the label to “Opening checkout…”. Landing hover/focus no longer animates filter or box-shadow (AC-4 block). `e2e/animated-properties.spec.ts` is in the tree and asserts only transform/opacity (and related motion properties). The Python collector recorded `anim_props_1440: []` (no disallowed properties; GSAP may not surface through `getAnimations()`, so the test is weak but the source matches the rule). | — |
| 28 | FAIL | **PASS** (residual) | `axe-core` 4.10.3, WCAG 2 / 2.1 A+AA, in `evidence.json`: `/`, `/request-received`, and 404 at 1440 and 390 all have `seriousOrCritical: 0` and `violations: []`. The App Router `error.tsx` UI was not loaded (no public error URL). 404 uses the same Navbar / Footer / button shell and passed. Residual: force-render `error.tsx` once before Phase 2, not a Phase 1 blocker. | — |

## Residuals (do not block these two FAILs, but fix when touching the file)

- Phase 2 cookie height target remains ≤72px; current 106px is accepted only against the Round 1 regression cap of 120px.
- End of the hero sticky track can leave a sliver of workflow text against the header, mostly on mobile (`mobile-390-mid-hero-station4.png`).
- Cookie primary hover uses `#0c0b16` / `#fff` instead of tokens. Use a token.
- `mobile-390-focus-agree.png` must not be a copy of the book-form frame.
- Rebase is clean vs main; no further `#34` ancestry issue.

## Sign-off

**NOT SIGNED OFF.** 22 PASS, 2 FAIL, 14 OUT OF SCOPE. Re-run a tight visual pass on AC-30 and AC-32 only, at this lineage, once the skip-link hide, 390@200% lockup, and checkbox focus scroll-padding are fixed and re-shot.
