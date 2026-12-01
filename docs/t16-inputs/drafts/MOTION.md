# Motion spec — dobeu.net and tutor.dobeu.net drafts

**Date:** 1 Dec 2026, 1:27 AM ET  
**Taste:** considered scroll and motion, not effects everywhere. Emil Kowalski / Rauno: motion follows the finger, short and slightly overdamped, no bounce-scale, no glow, no glass. Honour `prefers-reduced-motion`.

Tokens match live Look C (`new-dobeu-net/lib/motion-tokens.ts`) except intro: these drafts do not play the 900 ms three-disc entrance (that belongs on the dobeu.net 3D hero, not the $249 path).

## The one signature (not motion)

Across both sites, the only personal signature is a `#5C50D7` underline on the key phrase of the page headline: “usable business technology” (dobeu.net home), “Learn with Dobeu” (the Learn page), and “one session” (tutor.dobeu.net). It is static — no hover grow, no draw-on. Nothing else (mark, amber rule, numbered steps) is used as a signature.

The floating three-disc mark was removed from the tutor (and Learn) hero so type owns the space. The official mark stays in the header only. We did not keep a scroll-settling disc interaction; that would have been a second signature.

## Tokens

| Token | Duration | Easing | Use |
| --- | --- | --- | --- |
| `--duration-press` | 120 ms | `cubic-bezier(0.2, 0, 0, 1)` (standard) | Button `:active` (`translateY(1px)` only) |
| `--duration-hover` | 190 ms | standard | Color, border, header padding, filter |
| `--duration-focus` | 160 ms | standard | Input border and focus ring |
| `--duration-card` | 300 ms | standard | Reserved (no card lifts in these drafts) |
| `--duration-reveal` | 480 ms | standard | Section enter (`opacity` + `translateY(12px)`) |
| emphasized | — | `cubic-bezier(0.05, 0.7, 0.1, 1)` | Reserved for a future mark entrance; unused here |
| exit | — | `cubic-bezier(0.3, 0, 0.8, 0.15)` | Reserved for dismissing success / errors |

**Section stagger:** 80 ms steps, capped at five (Look C `SECTION_STAGGER`). Trigger: `IntersectionObserver` at threshold 0.12, root margin `0px 0px -8% 0px`. Plays once.

There is no scroll-linked mark or parallax in this revision.

## Triggers

| Trigger | What moves | Reduced motion |
| --- | --- | --- |
| First paint, hero | `.reveal` rises 12 px / fades in, 480 ms | Instant, at rest |
| Section enters viewport | Band opacity 0→1, `translateY(12px)`→0, 480 ms, 80 ms stagger | Instant, at rest (class never applied) |
| Scroll past 8 px | Header gains a 1 px `--border` hairline; vertical padding tightens 190 ms | Hairline may still appear (color-only). No padding animation |
| Pointer hover on primary button | `filter: brightness(0.94)`, 190 ms. No scale | Color may change instantly; no transform |
| Pointer press on button | `translateY(1px)`, 120 ms | No transform |
| Field hover | Border darkens to `#6F6C82` (5.07:1), 160 ms | Instant color |
| Field focus | Border `--action`, plus a 2 px action ring (3 px canvas gap, then 2 px `#5C50D7`), 160 ms | Instant color / ring |
| Field error | Border and ring `--error` (`#8A241C`) | Instant |
| Submit, invalid | Errors appear; focus moves to the first invalid field | Same, no travel |
| Submit, valid | Button label becomes “Sending…”, `aria-busy=true`, `disabled`. 700 ms demo wait in the static draft only | 0 ms wait, then success |
| Success | Request block unmounts (`hidden`); success region is shown and focused (`:focus-visible` ring, not a default box) | Instant swap |

## What we do not do

- No bounce or `scale()` on the live `data-tutor-v2` CTA.
- No glow blobs, glass, backdrop-blur, or gradient orbs.
- No 3D, R3F, or paper-design shaders on tutor v1 (the existing dobeu.net 3D hero is out of scope for this offer path).
- No scroll-jacking, no pinned storytelling, no scrubbed typography, no hero-mark parallax.
- Amber is never text and never an animated accent.
- The headline underline does not animate.

## Implementation in this pack

- Tokens live in `shared/tokens.css`. Behaviour lives in `shared/draft.js`.
- Preview the gated fee with `?price=1`. Form stills: `tutor/home.html?state=empty|focus|error|sending|success#book`.
- `tutor/book.html` is a redirect to `home.html#book` (query string is preserved).
- Rest-frame PNGs force `.will-reveal.is-in` and disable in-flight CSS animations so stills are not mid-transition.
- A production port should use the existing Motion / spring helpers in `new-dobeu-net` rather than copying `draft.js`, and replace the 700 ms sending timeout with the real request.
