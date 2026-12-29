# Learn with Dobeu design system

The living reference for tutor.dobeu.net, checked against the code on 2026-12-28. The code wins: `app/tokens.css`, `app/globals.css`, `app/landing.css` and `components/`. Older files are kept as [source and history](#older-files-and-what-replaced-them).

`__tests__/design-system.test.ts` fails when the token tables, contrast ratios or component file list here no longer match the code.

One typeface (Inter, self-hosted), one action violet per mode, flat surfaces, hairline rules. The landing (`.lp`) is the main page. Follow-up pages (receipt, 404, error) share its header, footer and tokens.

## Colour tokens

Appearance is System (default), Light or Dark, chosen in the footer. `<html data-mode>` is set before first paint. `?theme=light|dark|system` overrides the saved choice for that visit.

<!-- tokens:colour -->
| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--canvas` | `#FFFFFF` | `#1c1922` | Page, fields, banner, dialog |
| `--paper` | `#faf6ed` | `#28242e` | Footer |
| `--ink` | `#131221` | `#f9f3e9` | Text, headings, focus ring on the landing |
| `--ink-hover` | `#0c0b16` | `#fff` | Hover of the cookie "Accept all" button |
| `--ink-72` | `rgba(19,18,33,0.72)` | `rgb(247 241 233 / 78%)` | Secondary text |
| `--ink-62` | `rgba(19,18,33,0.62)` | `rgb(247 241 233 / 68%)` | Captions, step timing |
| `--action` | `#5140ad` | `#c9bbff` | Primary buttons, links styled as buttons, progress line, focus ring outside the landing |
| `--action-deep` | `#4a3fa8` | `#ddd4ff` | Hover and busy fill |
| `--muted` | `#60606C` | `#9C9CA8` | Cookie banner and lead-in text (`--fg-muted`) |
| `--error` | `#8A241C` | `#E98980` | Field errors and the form alert |
| `--field-border` | `#8A8798` | `#9A97A8` | Input and select borders |
| `--field-hover` | `#6F6C82` | `#B0ADC0` | Input hover border |
| `--hair` | `rgba(19,18,33,0.12)` | `rgb(247 241 233 / 18%)` | Dividers. Decorative |
| `--route-stroke` | `rgba(19,18,33,0.16)` | `rgb(247 241 233 / 32%)` | Workflow curve. Decorative |
| `--station-ring` | `rgba(19,18,33,0.35)` | `rgb(247 241 233 / 55%)` | Step dots. Decorative |
| `--mark-violet` | `#6b5ce7` | `#6b5ce7` | Logo disc only |
| `--mark-deep` | `#4a3fa8` | `#9284ec` | Logo disc only |
| `--mark-amber` | `#f4a261` | `#f4a261` | Logo disc only. Never text |
| `--mask-cut` | `#000` | `#000` | Cuts the logo overlaps |
<!-- /tokens -->

Also in `app/globals.css`: `--bg-primary` and `--bg-secondary` (same as canvas), `--bg-tint-indigo` (`#F4F3FB` light, `#1C1B2E` dark, ghost button hover off the landing), `--border-default` (`#DFDCF4` light, `#3A3850` dark: banner, dialog, ghost button, footer rule).

### Contrast

WCAG 2 ratios, computed from the token values (translucent colours are blended on the stated background). Text needs 4.5:1, field borders and focus rings 3:1.

<!-- contrast -->
| Foreground | Background | Light | Dark |
| --- | --- | --- | --- |
| `--ink` | `--canvas` | 18.48 | 15.70 |
| `--ink-72` | `--canvas` | 7.41 | 9.77 |
| `--ink-62` | `--canvas` | 5.18 | 7.70 |
| `--ink-72` | `--paper` | 7.15 | 8.79 |
| `--action` | `--canvas` | 7.82 | 9.93 |
| `--action` | `--paper` | 7.25 | 8.71 |
| `--canvas` | `--action` | 7.82 | 9.93 |
| `--canvas` | `--action-deep` | 8.18 | 12.33 |
| `--canvas` | `--ink-hover` | 19.53 | 17.33 |
| `--muted` | `--canvas` | 6.20 | 6.38 |
| `--error` | `--canvas` | 8.94 | 6.90 |
| `--field-border` | `--canvas` | 3.50 | 6.08 |
| `--station-ring` | `--canvas` | 2.26 | 5.48 |
| `--mark-amber` | `--canvas` | 2.06 | 8.41 |
<!-- /contrast -->

The last two rows are below 3:1 in light mode. Both are decorative: the dots are hidden from assistive technology and the step text carries the meaning.

## Type, space, shape

<!-- tokens:size -->
| Token | Value |
| --- | --- |
| `--font-sans` | `var(--font-inter), Arial, sans-serif` |
| `--type-h1` | `clamp(2.375rem, 6.2vw, 4.25rem)` |
| `--type-h2` | `clamp(1.75rem, 3.6vw, 2.5rem)` |
| `--type-h3` | `clamp(1.1875rem, 1.8vw, 1.3125rem)` |
| `--type-lede` | `clamp(1.125rem, 1.9vw, 1.3125rem)` |
| `--type-body` | `1.0625rem` (`1.125rem` from 960px) |
| `--type-small` | `0.9375rem` |
| `--type-caption` | `0.875rem` |
| `--space-4` | `4px` |
| `--space-8` | `8px` |
| `--space-12` | `12px` |
| `--space-16` | `16px` |
| `--space-24` | `24px` |
| `--space-32` | `32px` |
| `--space-48` | `48px` |
| `--space-72` | `72px` |
| `--space-96` | `96px` |
| `--space-128` | `128px` |
| `--section-space` | `clamp(var(--space-72), 10vw, var(--space-128))` |
| `--page` | `72rem` |
| `--measure` | `36rem` |
| `--gutter` | `clamp(20px, 5vw, var(--space-48))` |
| `--header-height` | `80px` (`max(80px, 5rem)` at run time, so it grows with text size) |
| `--header-width` | `80rem` |
| `--header-gutter` | `16px` |
| `--radius-sm` | `6px` |
| `--radius-md` | `12px` |
| `--radius-lg` | `20px` |
| `--radius-pill` | `999px` |
| `--target` | `44px` |
| `--cta-height` | `52px` |
| `--t-80` | `80ms` |
| `--t-150` | `150ms` |
| `--t-200` | `200ms` |
| `--t-240` | `240ms` |
| `--motion-cap` | `320ms` |
| `--ease` | `cubic-bezier(0.16, 1, 0.3, 1)` |
<!-- /tokens -->

Weights: h1 720, h2 700, h3 and follow-up headings 650, buttons 600 (landing) or 700 (`ds-btn`). Tracking is negative on headings only. No uppercase eyebrows on the live pages. Tabular figures on the price.

### Breakpoints

| Query | What changes |
| --- | --- |
| `height < 400px` | Header stops sticking |
| `max-width: 389.98px` | Hero heading is 2rem, the intro is body size, gaps are 16px, and the cookie banner stays on one row, so "Book a session" clears it on a first visit |
| `max-width: 411.98px` | Hero heading is 2.25rem, so it stays on four lines at 390px |
| `max-width: 480px` | `.cta.block-sm` is full width |
| `max-width: 639px` | Cookie banner wraps, two buttons share a row |
| `max-width: 959px` | One column |
| `min-width: 960px` | Two columns, sticky hero and section headings, larger body text |

The header also unsticks when it is taller than 20% of the window (`lib/header-stick.ts`).

### Declared but unused

Kept, not to be used in new work without a reason: `--brand-*` primitives other than those the tables reference, `--shadow-*` (the system is flat), `--cta-height` (`.cta` writes 52px), `--motion-cap`, `--t-240`, `--radius-lg`, `--space-32`, `--space-96`, `--fg-wordmark`, `--fg-section-label`, `--fg-reject`, `--border-subtle`, `--bg-tint-amber`, `.ds-input`, `.lp h1 .soft`, the Tailwind `mono` family.

## Components

| Component (file) | Purpose and states | Keyboard and screen reader | Do / do not |
| --- | --- | --- | --- |
| Header (`Navbar.tsx`) | Mark, name, one studio link. Sticky; unsticks when too tall. Landing adds a progress line with four stations (`showRoute`) | Home link is labelled "Learn with Dobeu, home". Progress line is hidden from screen readers | Do not add menus, buttons or a theme toggle |
| Logo (`Mark.tsx`) | Three overlapping discs | `aria-hidden`; always beside the name | Do not recolour or use a disc alone |
| Primary call to action (`BookCta.tsx`, `.lp .cta`) | Pill, 52px. Rest, hover (deeper fill, arrow moves 3px), active (1px down), busy | A link to `#book` that moves focus to the section. Arrow is hidden | One accent action per screen |
| Buttons (`.ds-btn-primary`, `.ds-btn-ghost`) | 44px minimum, 12px radius. Used on follow-up pages and cookie controls | Focus is a 2px outline in `--action` | Primary for one main action, ghost for the rest. The cookie "Accept all" is filled with `--ink`, not the accent |
| Page start (`PageStart.tsx`) | Skip link, then the cookie notice | First on every page, so both come before the header for keyboard and screen readers | Render it before anything else |
| Hero (`Hero.tsx`) | Heading, lede, call to action, three-line terms list (first line bold) | One `h1`; the terms are a list | Keep price and cancellation on the first screen |
| Example workflow (`HeroFlow.tsx`) | Four steps on a curve; the logo splits and travels as you scroll; current step in full ink | `figure` with caption, ordered list; art hidden. All text is readable with no script | Label it as an example. Do not make it look like a product screen |
| Session steps (`HowItWorks.tsx`) | Before, during, after, then the goal line | Ordered list under an `h2` | Three steps |
| Starting points (`WhoItsFor.tsx`) | Three goals | List with `h3` items | Word as aims, not promises |
| Facts (`SessionFacts.tsx`) | Scheduling, cancelling, accounts, recording, results | `dl` with `dt` and `dd` | Must agree with the Session Terms |
| Booking form (`BookingForm.tsx`) | See [booking form](#booking-form) | See below | Never add fields without a need |
| Footer (`Footer.tsx`) | Appearance and cookie settings, legal entity, contact, three links. `--paper` | Links nav is labelled "Legal"; 44px targets | Same footer on every page |
| Settings (`Preferences.tsx`) | Appearance select; "Cookie preferences" button, hidden under Do Not Track | Native `select` with a visible label | Keep native controls |
| Cookie banner and dialog (`CookieBanner.tsx`) | See [cookie banner](#cookie-banner-and-dialog) | See below | Equal weight for decline and accept |
| Follow-up shell (`Followup.tsx`) | Skip link, header, centred 40rem column, footer at the bottom of short pages | `main` is focusable for the skip link | Use it for any new simple page |
| Scroll motion (`LandingMotion.tsx`, `LandingMotionInner.tsx`, `LandingMotionLight.tsx`) | Loads GSAP only when motion is allowed. The light version replaces GSAP when its flag is on | Nothing is announced or hidden | Transform and opacity only |
| Arrival (`HandoffArrival.tsx`) | Logo discs assemble once when arriving from dobeu.net | Skipped with reduced motion | Never delay text for it |
| No visible UI (`Analytics.tsx`, `StructuredData.tsx`) | Consent-gated analytics; search metadata | None | |
| Not on any page (`overlap/OverlapStory.tsx`, `overlap/OverlapPlayback.tsx`, `overlap/OverlapMark.tsx`, `overlap/overlap-motion.ts`, `overlap/overlap.module.css`) | Older story section. Nothing imports `OverlapStory`, so `NEXT_PUBLIC_TUTOR_OVERLAP` shows nothing | None | Do not copy its styles (uppercase kickers, heavier weights) |

## Page patterns

| Page | Pattern |
| --- | --- |
| Landing hero | Heading, lede, one action, three short terms, example workflow. Sticky two-column scene from 960px (185vh track) |
| Facts ("Before you book") | Heading column plus a ruled list; heading sticks on wide screens |
| Receipt (`/request-received`) | Lead-in, `h1`, what was bought, follow-up timing, cancellation terms, contact, terms link, one primary button home. Not indexed |
| 404 | Lead-in "404.", `h1`, one sentence, "Back to home" (primary) and "Book a session" (ghost) |
| Error (`app/error.tsx`) | Lead-in, `h1`, retry advice with an email link, "Try again" (primary) and "Back to home" (ghost) |
| `/book`, `/terms`, `/privacy` | Redirects, no page of their own |

### Booking form

Order: name, email (with hint), goal, terms checkbox (44px), price line with terms link, "Continue to payment", age and data notes.

| State | What the visitor sees and hears |
| --- | --- |
| Field invalid | Red border, "!" and a message (`role="alert"`, linked by `aria-describedby`); focus moves to the first invalid field; the error clears as soon as the value is valid |
| Server rejects a field | Same as above |
| Busy | Button reads "Opening checkout…", `aria-busy` and `aria-disabled`, progress cursor, a live region announces it. A second submit is ignored |
| No answer in 20 seconds, a failure, or a reply that does not confirm the booking | Form alert with a contact email; focus returns to the button. Checkout stays closed |
| Visitor stops the page from leaving | The button works again after 10 seconds |
| Back from checkout | Restored page is no longer busy |
| Success | Browser goes to checkout with the email and a booking reference prefilled |

### Cookie banner and dialog

| State | Behaviour |
| --- | --- |
| Before the choice is read | Banner is in the markup but not shown |
| No choice yet | Fixed bottom bar, a region named "Cookie notice": notice, Privacy, Manage, Decline, Accept all. Page padding tracks its height so nothing stays covered |
| Dialog | Native modal `dialog`: Close, three categories (necessary is locked), Save preferences, Accept all, Decline all. Escape closes; focus returns to the opener, or to `main` after a choice made from the banner |
| Global Privacy Control | Notice shown, analytics switch off and disabled |
| Do Not Track | No banner and no dialog |

## Motion

| Rule | Detail |
| --- | --- |
| Properties | Transform and opacity for movement; colour for hover. No animated filter, shadow or layout |
| Timing | 80 to 240ms with `--ease`. Scroll-linked motion follows the scroll (0.24s catch-up) |
| Content | Server-rendered text is complete without script. Reveals move 12px and never fade text |
| Reduced motion | GSAP is not loaded, the hero is not sticky, no transitions or smooth scroll |
| Loops | None |
| `NEXT_PUBLIC_TUTOR_V2=1` | Off in code unless set; set in production and CI. `ds-btn` buttons scale 1.04 on hover and 0.98 on press with a 420ms overshoot, which is above the 240ms rule. Off with reduced motion |

### Optional, off by default

Built, but off unless the flag is `"1"` at build time. CI does not build with them on, so run the browser tests on such a build before turning either on. That is the owner's decision.

| Flag | What it would do |
| --- | --- |
| `NEXT_PUBLIC_TUTOR_LIGHT_MOTION` | Draws the same scroll picture with browser APIs instead of GSAP |
| `NEXT_PUBLIC_TUTOR_MOTION_IDEAS` | Adds a rail that fills beside the session steps, an underline on the goal line, and marks on finished hero steps with one 480ms pulse. The rail and underline are shown finished with reduced motion or without scroll timelines; the hero marks need the desktop layout |

## Wording

| Pattern | Rule and example |
| --- | --- |
| Voice | Plain, second person, "we" for Dobeu. Short sentences |
| Offer | "one 60-minute session", "1-on-1" or "one on one", "$249" |
| Actions | "Book a session" goes to the form; "Continue to payment" leaves for checkout |
| Claims | Aims, not promises ("Our goal for session one"). No invented results, numbers or testimonials |
| Terms | Say "within 2 business days of payment". State the refund next to the price |
| Errors | Say what to do: "Enter your name." "Please try again, or email …" |
| External tabs | Add the hidden text "(opens in a new tab)" |

Visible wording, consent, checkout and contact text need legal review (see [CONTRIBUTING](../../CONTRIBUTING.md)).

Known gaps in current copy, not changed here: the receipt heading and error message use long dashes; the 404 and receipt pages mix straight and curly apostrophes; "1-on-1" and "one on one" both appear.

## Changes on this branch

All dated 2026-12-28.

| Commit | What changed in the interface |
| --- | --- |
| `12e07b4` | Page title names AI and the audience |
| `dc8a3c2` | New description in the web manifest |
| `bc07a03` | Follow-up time counted from payment |
| `28be732` | Cancellation refund stated beside the first price |
| `5979bae` | Removed an unsupported promise from the session steps |
| `2823b7c` | 404 button reads "Book a session" |
| `6abdfee` | Receipt shows cancellation terms |
| `9d029a3` | Copy says the session is online |
| `9ff184b` | Facts add Recording and Results |
| `54abacc` | Unused Tailwind theme entries removed; CSS variables are the token source |
| `de168ac` | Booking form times out after 20 seconds and recovers after returning from checkout |
| `8d46380` | Data use line under the form matches the Privacy Policy |
| `1ab7254` | Hidden spam-trap field no longer attracts autofill |
| `21ad627` | Visible focus on cookie controls, smaller "Manage" touch area, decorative "!" not read, footer stays at the bottom of short pages |
| `b26de78` | First-screen terms split into three lines, first one bold |
| `94da38f` | Font file covers weights 400 to 900. Same shapes and spacing, 10 KB smaller |
| `49613ac`, `65d2445` | Optional motion, off by default |
| `a1f0c25` | The three hero discs follow the whole curve while scrolling |
| `2600667` | Step dots sit on the hero curve, also on phones and with reduced motion. The mark covers the dot it rests on |
| `9e47033` | After too many requests, the alert says how long to wait |
| `dbc8d8c`, `f272544`, `757cff5`, `12b0aed`, `a7e80cc` | Nothing visible: search data, `llms.txt`, sitemap date, booking reference, preview settings |

## Older files and what replaced them

Nothing below was removed. These are records of earlier stages; do not build from them.

- [`tutor-landing/`](tutor-landing/index.html): the static prototype, its [styles](tutor-landing/assets/page.css), [speed results](tutor-landing/perf-results.md) and [test log](tutor-landing/proof/playwright-log.md)
- [`tutor-design-system/`](tutor-design-system/draft/board.html): the draft board and [hero](tutor-design-system/draft/hero.html), screenshots, and QA records ([review](tutor-design-system/QA-PR35.md), [phase 2](tutor-design-system/qa-phase2/EVIDENCE.md), [round 2](tutor-design-system/qa-round2/EVIDENCE.md), [round 3](tutor-design-system/qa-round3/EVIDENCE.md))
- [`learn-with-dobeu/`](learn-with-dobeu/src/tokens.css): three social slides. Their navy and cream palette is for slides only, not the site. The font path in their `tokens.css` points to a file that is not in the archive

| Older files say | Code now | Replaced by |
| --- | --- | --- |
| Accent `#5c50d7`, light only | `--action` `#5140ad` light, `#c9bbff` dark | `135f8d8`; dark mode `d4121b2` and earlier |
| `--ink-60`, `--input-border`, `--accent` | `--ink-62`, `--field-border`, `--action` | `e2b4917` |
| Headings "Start setting up AI…" or "Set up AI on the tools you already use. In one session." | "Set up a task you repeat with AI on the tools you already use, in one session." | `5c3c9f2` |
| Header 72px (prototype) or 80px (draft), not sticky | 80px minimum, sticky, unsticks when tall | `d4121b2` |
| No theme control | Appearance select in the footer | `d4121b2` |
| Footer link "dobeu.net"; white footer | "Explore Dobeu projects"; `--paper`, with settings | `d4121b2` |
| Field focus is a double box shadow | 2px ink outline, 3px offset | `e2b4917` |
| Spinner in the pay button | Label changes, no loop | `e2b4917` |
| Reveals fade in | Transform only | `e2b4917` |
| Workflow is a vertical list with a line | Logo on an S curve | `e2b4917` |
| Session "After" includes a short playbook | "What we set up and next steps." | `034716d`, `0cdfce9` |
| Three facts | Five | `9ff184b` |
| Trap field named `company` | Named `leave-blank` on the page | `1ab7254` |
| `.hero-glow-*` rules to isolate | Removed | No longer in the code |
