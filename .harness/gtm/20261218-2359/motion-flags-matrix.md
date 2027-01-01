# Tutor motion flag verification

Tested commit `b11dbbb` on 2027-01-01 with Node 22.24.0, Next.js 16.5.3 (Turbopack), and Playwright Chromium 161.0.8219.4. Ran `npm ci` and `npm test` once. Both exited 0, and all 236 unit tests passed across 26 files.

## Results

The three flag columns give the environment passed to both `npm run build` and `next start`. Each row began with an empty `.next` and used its own server on `127.0.0.1:3121`. A GET to `/` returned HTTP 200 before Chromium started. The server stopped after each suite. The booking tests intercepted the booking API and Stripe checkout. Chromium resolved only loopback hosts.

| Row | `NEXT_PUBLIC_TUTOR_V2` | `NEXT_PUBLIC_TUTOR_LIGHT_MOTION` | `NEXT_PUBLIC_TUTOR_MOTION_IDEAS` | Build exit | All client JS | Landing page entry JS | Initial landing JS | Chromium pass / fail / skip (exit) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1. Production and CI baseline | `1` | unset | unset | 0 | 1,144,351 B / 1,117.53 KiB | 43,734 B / 42.71 KiB | 634,674 B / 619.80 KiB | 115 / 0 / 0 (0) |
| 2. All unset | unset | unset | unset | 0 | 1,144,351 B / 1,117.53 KiB | 43,734 B / 42.71 KiB | 634,674 B / 619.80 KiB | 113 / 2 / 0 (1) |
| 3. Light motion | `1` | `1` | unset | 0 | 1,031,010 B / 1,006.85 KiB | 43,734 B / 42.71 KiB | 634,674 B / 619.80 KiB | 115 / 0 / 0 (0) |
| 4. Light motion and motion ideas | `1` | `1` | `1` | 0 | 1,031,169 B / 1,007.00 KiB | 43,893 B / 42.86 KiB | 634,833 B / 619.95 KiB | 115 / 0 / 0 (0) |

Every build reported successful compilation, completed the TypeScript check, generated 12 of 12 static pages, and produced the same route listing with `/` prerendered. The compilation times reported for rows 1–4 were 16.7 s, 7.6 s, 38.4 s, and 47 s, respectively.

Row 2 had two 30-second timeouts before test assertions. The booking test “checkout stays closed when the booking endpoint returns no confirmation” timed out during page setup. “Step dots with reduced motion at 768px, dark” timed out in its `beforeEach` hook. Both tests passed in rows 1, 3, and 4. Row 2 was run once, so reproducibility is unverified. [Booking test](../../../e2e/booking-flow.spec.ts), [step-dot test](../../../e2e/flow-dots.spec.ts).

## Client bundles

Sizes are uncompressed file sizes, with 1 KiB equal to 1,024 bytes. All client JS counts the 14 `.js` files under `.next/static/chunks/` in each build. Landing page entry JS counts the three distinct chunks listed for `app/page` in the client-reference manifest. Initial landing JS counts the 11 distinct chunk URLs in external script tags in the HTML served at `/`, including shared code. Lazy imports and CSS are measured separately.

- Rows 1 and 2 emitted byte-identical client chunks. The lazy `15ut3usa9g2be.js` was 118,036 B (115.27 KiB) and contained the landing motion implementation, GSAP core, and ScrollTrigger. The chunk contains 58 case-insensitive `gsap` matches, 26 `ScrollTrigger` matches, and one `GreenSockGlobals` match. The initial landing scripts had zero matches for those markers.
- Rows 3 and 4 emitted a 4,695 B (4.58 KiB) lazy motion chunk, `2q-25rr7_7hj_.js`, with the browser-based motion implementation. Client JS contained zero `ScrollTrigger` or `GreenSock` matches and no GSAP module. The only two case-insensitive `gsap` substring matches were inside PostHog's `flagsApiHost` identifier in `3y72_rue5hfsl.js`. That file and those two matches were present in all four rows. Total emitted JS fell by 113,341 B (110.68 KiB) from row 1 to row 3. Initial landing JS was the same size.
- Row 4 added 159 B (0.16 KiB) of initial JS relative to row 3. The `motionIdeas` hook appeared in `2qifl9eq3xegr.js`. Its optional stylesheet, `2rouj8ggifn3y.css`, was 2,000 B (1.95 KiB) and was absent from the initial HTML.

## Flag behavior

- `NEXT_PUBLIC_TUTOR_V2` enables the button treatment only when set to `1`. The served HTML had `data-tutor-v2="on"` in rows 1, 3, and 4. Row 2 omitted the attribute. The landing still mounts `LandingMotion` in all four builds. [Flag](../../../lib/tutor-flags.ts), [body attribute](../../../app/layout.tsx), [landing page](../../../app/page.tsx).
- `LandingMotion` selects the GSAP or browser implementation at build time. It waits for motion to be allowed before loading the implementation. The server-rendered labels and mark are already present. The browser implementation uses animation frames, observers, and Web Animations for scroll progress, the workflow illustration, and reveals. Pointer effects require a fine pointer, and a media query selects the desktop layout at 960 px. [Motion loader](../../../components/LandingMotion.tsx), [browser implementation](../../../components/LandingMotionLight.tsx), [GSAP implementation](../../../components/LandingMotionInner.tsx).
- The ideas flag sets `data-motion-ideas` and loads the CSS. It adds a session rail, a goal underline, and workflow step marks. Without scroll timelines or with reduced motion, the rail and underline render in their finished state. The workflow dots stay plain with reduced motion. Some existing Chromium tests add the CSS by hand, so the suite exercises those styles even in rows where the flag is unset. [Ideas CSS](../../../app/motion.css), [motion tests](../../../e2e/motion.spec.ts).

## Remaining manual checks

- Safari and Firefox. Check the workflow, header progress, and optional rail and underline with motion enabled and with reduced motion. Check the finished rail and underline where scroll timelines are unavailable.
- Physical phone. Check the layout, touch scrolling, and booking access with the cookie notice visible, including a short viewport. Use mocked checkout and booking.
- Screen readers on actual devices. Check the reading and focus order from the skip link through cookie controls, the workflow, and booking. Check announcements during form validation and recovery.

Follow the local checkout and public-repository rules when collecting further evidence. The roadmap assigns production motion flag decisions to the owner. A recommendation to change those flags requires the owner's recorded decision. [Agent rules](../../../AGENTS.md), [roadmap](../../../ROADMAP.md).
