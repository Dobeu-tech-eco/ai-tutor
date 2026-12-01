# Design handoff — immersive redesign drafts (dobeu.net + tutor.dobeu.net)

**To:** CTO  
**From:** CDO  
**Date:** 1 Dec 2026, 1:27 AM ET (Batch 1, after CDO visual QA); Batch 2 added 1:36 AM ET  
**Due:** 4 Dec 2026  
**Status:** Drafts only. No PR, no deploy, no message, no spend. Not applied to the repo clones.

These drafts are the I-4 and I-5 proofs from `../PLAN.md`, built around the $249 Learn with Dobeu single session after Elon’s rulings: $249 is primary ($499 parked); canonical host is `tutor.dobeu.net`; booking URL is `#book`; show $249 only once a live Stripe price or Payment Link exists.

Brand-chrome fixes (favicon, apple-touch, OG, canonical, sitemap, dobeu.net CTA wiring) remain in `../handoff-tutor-brand-fix/`. This pack is the page design, not those asset swaps.

## Locked kit

- Official three-disc mark in the header only (`shared/mark.svg`, same geometry as `new-dobeu-net` @ `4aca37b`)
- Nunito (variable, `shared/Nunito-VariableFont_wght.ttf`)
- Ink `#131221`, canvas `#FFFFFF`, muted `#60606C`, action `#5C50D7`, action foreground `#FAFAFA`, border `#DFDCF4` (decorative hairlines), input border `#8A8798`, error `#8A241C`
- Amber `#F4A261` is decorative only (the mark’s crescent). Never text, never a heading accent
- Taste: prose over cards, hierarchy through weight, opacity, and space. No tracked uppercase eyebrows, no numbered steps, no category column in lists, no templated AI look (no tool-logo marquee, no glow, no glass, no icon-card grid)
- **One signature detail, both sites:** a `#5C50D7` underline on the key phrase of the h1 — “usable business technology” (dobeu.net home), “Learn with Dobeu” (the Learn page), “one session” (tutor.dobeu.net). Nothing else is used as a signature. The floating hero mark was dropped so type owns the space.

Contrast notes: `verify/contrast.md`. Motion: `MOTION.md`.

## What to open

Open the HTML files over `file://` or a local static server from `drafts/`. Shared CSS/font/mark resolve relatively.

| Surface | HTML | 1440 PNG | 390 PNG |
| --- | --- | --- | --- |
| dobeu.net home | `dobeu-net/home.html` | `dobeu-net/home-1440.png` | `dobeu-net/home-390.png` |
| dobeu.net Learn with Dobeu (conversion) | `dobeu-net/learn.html` | `dobeu-net/learn-1440.png` | `dobeu-net/learn-390.png` |
| tutor.dobeu.net home (hero + `#book`) | `tutor/home.html` | `tutor/home-1440.png` | `tutor/home-390.png` |
| tutor booking section (`#book`) | `tutor/home.html#book` | `tutor/book-1440.png` | `tutor/book-390.png` |

Contact sheets (readable, one per site): `contact-sheet-dobeu-net.png`, `contact-sheet-tutor.png`. Raw captures also live in `screens/`.

## `/book` is a redirect, not a separate page

Canonical booking URL: `https://tutor.dobeu.net/#book`.

`/book` 404s today. If it is shipped, it must **redirect to `/#book`**, not render a second booking layout. In this pack, `tutor/book.html` is that redirect (it preserves `?state=` and `?price=` for local preview, then sends the browser to `home.html#book`). Do not port a standalone `/book` page.

## Header split (settled)

- **dobeu.net, global header:** “Explore a collaboration” remains the studio CTA. Do not put “Request a session” in the site-wide nav.
- **Learn with Dobeu module (home) and the Learn with Dobeu page:** primary is “Request a session” → `https://tutor.dobeu.net/#book`. “Explore a collaboration” may appear quietly on the Learn page as the secondary. “Meet Jeremy” is not the primary on that page.

## Booking form states

The form lives only on `tutor/home.html#book`. Preview with `?state=` (and `#book`):

| State | Query | 1440 | 390 |
| --- | --- | --- | --- |
| Empty | `?state=empty` (default) | `tutor/form-empty-1440.png` | `tutor/form-empty-390.png` |
| Focus (Name) | `?state=focus` | `tutor/form-focus-1440.png` | `tutor/form-focus-390.png` |
| Error (all required) | `?state=error` | `tutor/form-error-1440.png` | `tutor/form-error-390.png` |
| Sending | `?state=sending` | `tutor/form-sending-1440.png` | `tutor/form-sending-390.png` |
| Success | `?state=success` | `tutor/form-success-1440.png` | `tutor/form-success-390.png` |

Fields stay: Name, Email, “What would you like AI to do for you?”. The static draft posts nowhere; `draft.js` validates in-page and demonstrates the sending wait (700 ms, or 0 ms when reduced-motion is on). Production should call the existing request endpoint and keep the same states.

Input borders are 2 px `#8A8798` (3.50:1 on white, ≥3:1 non-text). Focus is a 2 px action ring, clearly separated from the field by 3 px of canvas, at 5.86:1. See `verify/contrast.md`.

## $249 display rule

Default in every draft (and every default PNG): the fee is **not shown**. Microcopy is the already-approved hidden set:

- Hero: “We'll reply within a day with a proposed time. No payment is taken when you request a session.”
- Book: “Tell us a little about your work. We'll reply within a day with a proposed time. No payment is taken when you request a session.”
- Success: “Jeremy will reach out within a day with a proposed time. Check your inbox — sometimes it lands in spam.”

When a live Stripe price or Payment Link exists, flip the same gate used in `../handoff-tutor-brand-fix/` (`SHOW_SESSION_PRICE`). In these HTML drafts, append `?price=1`. Ready copy:

- Hero: “One session, $249. We'll reply within a day with a proposed time. No payment is taken when you request a session.”
- Book: “Tell us a little about your work. One session is $249. We'll reply within a day with a proposed time. No payment is taken when you request a session.”
- Success: “Jeremy will reach out within a day with a proposed time. The session is $249; no payment is taken until we confirm the booking. Check your inbox — sometimes it lands in spam.”

Preview still (not the ship default): `tutor/book-price-shown-1440.png`. Do not put $249 in the OG image or in any still that ships before the Stripe price exists.

## CTA and URL map

| From | Primary | Secondary |
| --- | --- | --- |
| dobeu.net home, header | Explore a collaboration (studio path) | — |
| dobeu.net home, Learn with Dobeu band | Request a session → `https://tutor.dobeu.net/#book` | How a session works → `/case-studies/learn-with-dobeu` (this draft: `learn.html`) |
| dobeu.net Learn with Dobeu page | Request a session → `https://tutor.dobeu.net/#book` (also in that page’s header, not the global studio header) | Explore a collaboration, quiet |
| tutor.dobeu.net home | Request a session → `#book` | — |
| `/book` | Redirect to `/#book` | Do not ship a second page |

No draft points at `dobeu.tech`.

## Implementation notes for a port

- Tutor typography and chrome should use these Look C tokens, not the live heading `#5A4FAB` or CTA `#6B5CE7`.
- The in-page header mark is the official overlap (the letter-D favicon is a separate fix in the brand-fix pack). Do not add a second mark in the hero.
- Do not port the live tool-logo marquee, bounce-scale CTA, uppercase eyebrows, or numbered step indexes.
- Suggested file targets (not edited in the clones):
  - `repos/ai-tutor/app/page.tsx`, `components/Hero.tsx`, `components/BookingForm.tsx`
  - Add a `/book` **redirect** to `/#book` (do not add `app/book/page.tsx` as a second layout)
  - `repos/new-dobeu-net/app/page.tsx` (home Learn module) and `app/case-studies/[slug]/page.tsx` for `learn-with-dobeu`
- Shared CSS in this pack is draft-only. Prefer a future tokens package (I-2) rather than copying `tokens.css` into both apps forever.

## Acceptance criteria (preview QA)

1. **Path.** From dobeu.net home, the Learn with Dobeu band’s primary button is “Request a session” and goes to `https://tutor.dobeu.net/#book`. The Learn with Dobeu page does the same. “Meet Jeremy” is not the primary on that page. The global dobeu.net header stays “Explore a collaboration”.
2. **Booking.** `#book` on tutor home shows the form. `/book`, if present, redirects to `/#book` and does not render a second layout.
3. **Fee.** With the gate off, no `$249` string appears in hero, book intro, success, metadata, or OG. With the gate on, the approved “shown” copy appears in those three slots only.
4. **Brand.** Nunito, ink, action `#5C50D7`, official mark in the header only. The action underline appears once, on the key phrase of the h1. Amber is not used as type. No `dobeu.tech`. No letter-D mark in page chrome. No tracked uppercase eyebrows, no 01/02/03, no SESSION/PRODUCT/SHOP column.
5. **Form.** Empty, focus, error, sending, and success match the stills. Input borders are ≥3:1 against the canvas. The focus ring is clearly visible (2 px action, 5.86:1). Errors are inline, associated with fields, and use `#8A241C`. Sending does not wash the button below 4.5:1. Success replaces the form (it does not sit under the empty fields).
6. **Contrast.** Text, CTA, placeholder, input borders, focus ring, and errors meet the ratios in `verify/contrast.md`. Hit area of the primary button is at least 44×44 CSS px (draft uses ≥ 2.85 rem / 2.4 rem on small screens).
7. **Motion.** Hover / press / reveal / header hairline match `MOTION.md`. No hero-mark follow. Under `prefers-reduced-motion: reduce`, no transform travel, no 700 ms sending wait, sections render at rest.
8. **Responsive.** 1440 and 390 stills remain single-column where needed; no horizontal scroll at 390.
9. **Focus and skip.** Skip link works. Focus order is header → main → form. `:focus-visible` is visible on buttons, links, and fields.

## Out of scope in this pack

- **`/pricing` treatment of $249 beside $5k–$30k and $149/mo.** Not drafted here. Flagged for the Product & Growth Director to decide whether the session is a third offer on pricing or only a link off that page; Design will draw it after that ruling.
- The parked $499 Setup Sprint (`/sprint` stays 404)
- Checkout / Stripe UI (Design will not invent checkout)
- Applying diffs to `repos/*` or opening a PR


---

## Batch 2 — 1 Dec 2026, 1:36 AM ET

Jeremy asked to keep going after Batch 1 passed QA and went to the CTO. This batch closes the remaining design gaps: dark mode, 404, privacy template, booking-success follow-up, confirmation email (design only, not sent), and an inventory refresh. Still drafts only — no PR, deploy, message, or spend.

### Dark mode (`prefers-color-scheme`)

Both sites use the same Look C companion. It is a cool invert, not the latent warm cream/lavender theme already in `new-dobeu-net` CSS (bg `#1C1922`, text `#F9F3E9`, primary `#C9BBFF`) and not tutor’s unused `#0F0F1F` default.

| Token | Light | Dark |
| --- | --- | --- |
| `--canvas` | `#FFFFFF` | `#131221` (light ink) |
| `--ink` | `#131221` | `#F4F3FA` (16.76:1) |
| `--muted` | `#60606C` | `#9C9CA8` (6.81:1) |
| `--action` (links, signature underline, focus ring) | `#5C50D7` | `#A8A0F5` (7.93:1). Locked `#5C50D7` is 3.15:1 on the dark canvas — enough for non-text, not for links |
| `--action-fill` (filled buttons) | `#5C50D7` | `#5C50D7` (label `#FAFAFA`, 5.61:1) |
| `--error` | `#8A241C` | `#E98980` (7.35:1) |
| `--input-border` | `#8A8798` (3.50:1) | `#9A97A8` (6.48:1) |

Trigger: `prefers-color-scheme: dark`, or `?theme=dark` / `html[data-theme="dark"]` for preview (and `?theme=light` to force light). `color-scheme` is set so native controls follow. Ratios: `verify/contrast.md`.

| Surface | 1440 | 390 |
| --- | --- | --- |
| dobeu.net home, dark | `dobeu-net/home-dark-1440.png` | `dobeu-net/home-dark-390.png` |
| tutor.dobeu.net home, dark | `tutor/home-dark-1440.png` | `tutor/home-dark-390.png` |
| tutor `#book`, dark | `tutor/book-dark-1440.png` | `tutor/book-dark-390.png` |
| Form states, dark | `tutor/form-{empty,focus,error,sending,success}-dark-1440.png` | same at `-390` |

### 404

Same quiet typography as the rest of the pack. No glow, no giant faded “404”, no amber, no uppercase. Lead-in is sentence-case “404.” Headline: “This page isn’t here.”

| Site | HTML | Light stills | Dark stills |
| --- | --- | --- | --- |
| dobeu.net | `dobeu-net/404.html` | `dobeu-net/404-1440.png`, `404-390.png` | `404-dark-1440.png`, `404-dark-390.png` |
| tutor.dobeu.net | `tutor/404.html` | `tutor/404-1440.png`, `404-390.png` | `404-dark-*.png` |

dobeu.net 404: Back to home (primary), Request a session (quiet). Global header stays “Explore a collaboration.” Tutor 404: Back to home, Request a session → `/#book`. These replace the live 404s (dobeu.net’s centred glow + `/repos` CTA; tutor’s amber uppercase “404”).

### Privacy-page template

`dobeu-net/privacy.html` is the layout for `https://dobeu.net/privacy`. Tutor footers already point there; do not fork a second policy. **Copy is the live policy from `new-dobeu-net` @ `4aca37b`, last updated 30 November 2026. Legal owns the words.** This pack only restyles it (Look C type, hairline table, light and dark). Flag for Legal: confirm `tutor.dobeu.net` session requests are covered under “related services.”

Stills: `dobeu-net/privacy-1440.png`, `privacy-390.png`, `privacy-dark-1440.png`, `privacy-dark-390.png`.

### Booking-success follow-up and confirmation email

The in-page form success state from Batch 1 stays. This is the dedicated follow-up if production lands the requester on a URL after POST (suggested route: `/request-received`, noindex).

- Page: `tutor/request-received.html` — “We’ve got it.”, the approved success copy (fee still hidden), a short “What happens next” in prose, and a button back to Learn with Dobeu. Stills: `tutor/request-received-{1440,390}.png` and `-dark-`.
- Email: `tutor/email-request-received.html`. **Design only; not sent.** 600 px table layout, light, Nunito with Arial/Helvetica fallback. Subject: “We received your session request.” From: Jeremy at Dobeu &lt;jeremyw@dobeu.net&gt;. Preheader: “Jeremy will reach out within a day with a proposed time.” The preview chrome at the top is not part of the sent email. Production should host the mark at `https://tutor.dobeu.net/icon-192.png` after the brand-fix pack ships (the draft uses `shared/mark-72.png`). `$249` is omitted until the Stripe gate flips; the ready sentence is in an HTML comment. Stills: `tutor/email-request-received-1440.png`, `email-request-received-390.png`.

### Contact sheets (Batch 2)

- `contact-sheet-batch-2-dark.png` — dark homes and booking form states, readable thumbs
- `contact-sheet-batch-2-pages.png` — 404, privacy (top of page), follow-up screen, email

### Acceptance criteria added

10. **Dark mode.** Under `prefers-color-scheme: dark` (and `?theme=dark`), both sites use the tokens above. Text, links, placeholder, input borders, focus ring, errors, and filled buttons meet `verify/contrast.md`. The official mark remains readable. No glow, no warm-cream latent theme, no amber type.
11. **404.** Both hosts render the new 404. Primary is back to that host’s home. No `/repos`, no glow, no amber label.
12. **Privacy.** dobeu.net/privacy uses this template. Copy is unchanged pending Legal. Contrast holds in both schemes, including the processors table.
13. **Follow-up.** A successful request may go to `/request-received` (noindex). The page and the confirmation email use the same success copy. The email is not sent from this pack. No `$249` until the Stripe gate is on.

### Inventory

The brand + visual-tech inventory is refreshed at `../inventory.md` and `../inventory.csv`, with a “what the new packs replace” column and section. Favicon / apple-touch / OG remain the brand-fix pack; this drafts pack does not replace those assets.
