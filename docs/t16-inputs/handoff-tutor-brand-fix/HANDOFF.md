# Handoff: Learn with Dobeu brand + booking path fix

**For:** CTO  
**From:** CDO  
**Date:** 1 Dec 2026, 12:10 AM ET (16/32 favicon frames revised 12:20 AM ET)  
**Status:** Design pack only. Not a PR, not applied upstream, not for deploy. Elon accepted the plan and ruled: $249 is primary ($499 parked); `tutor.dobeu.net` is canonical and the booking URL is `#book`; show $249 only once a live Stripe price or Payment Link exists; replace the tutor favicon, apple-touch icon, and OG with the official three-disc mark and stop pointing canonical/OG/sitemap at `dobeu.tech`; change dobeu.net’s Learn with Dobeu CTAs to request a session.

**Against:** `Dobeu-tech-eco/ai-tutor` @ `39c3c1b` and `Dobeu-tech-eco/new-dobeu-net` @ `4aca37b` (tarball clones in `/workspace/dobeu-brand/repos/`).  
**Mark source:** `new-dobeu-net/app/icon.svg` (byte-identical to live `https://dobeu.net/icon.svg`): three discs `#6B5CE7` / `#4A3FA8` / `#F4A261`. Not a letter D.

Assets live in `assets/`. Proposed source (for review) lives in `proposed/`. Unified diffs (not applied) live in `patches/`. Contact sheet: `contact-sheet.png`. Rebuild: `python3 build_assets.py`.

---

## 1. Files to replace in `ai-tutor` (public assets)

Copy from `assets/` into `public/`:

| Copy this pack file | To this path in `ai-tutor` | Action |
|---|---|---|
| `assets/favicon.svg` | `public/favicon.svg` | Replace (official mark; was a letter “D.” in `#4F46E5` / `#F59E0B`) |
| `assets/favicon.ico` | `public/favicon.ico` | Replace (16 / 32 / 48, PNG-compressed ICO, transparent ground) |
| `assets/apple-touch-icon.png` | `public/apple-touch-icon.png` | Replace (180×180, opaque `#FFFFFF`, 14% padding) |
| `assets/icon-32x32.png` | `public/icon-32x32.png` | Replace (already referenced in `app/layout.tsx`) |
| `assets/icon-192.png` | `public/icon-192.png` | Add |
| `assets/icon-512.png` | `public/icon-512.png` | Add |
| `assets/icon-192-maskable.png` | `public/icon-192-maskable.png` | Add (content inside the center 80%) |
| `assets/icon-512-maskable.png` | `public/icon-512-maskable.png` | Add |
| `assets/og-image.png` | `public/og-image.png` | Replace (now **1200×630**, was 1408×768; “Learn with Dobeu, one session”; host `tutor.dobeu.net`; no price; no cards) |
| `assets/site.webmanifest` | `public/site.webmanifest` | Add (there is no manifest today) |

Verification: all listed PNGs open at the stated sizes; ICO contains 16/32/48 frames; contrast notes in `verify/contrast.md` (ink on white 18.48:1, muted host 6.2:1, both AA). Amber `#F4A261` on white is 2.06:1 — decorative only, never text.

**16px and 32px frames (revised after visual QA):**
- `favicon.ico` 16px is **hand-drawn on the pixel grid**, not downsampled. The mark is centered (1px left/right margin, 3px top/bottom). It uses two solid discs plus the amber crescent, official hexes only, no antialiasing, and drops the deep shadow disc at this size so the right edge is no longer clipped.
- `favicon.ico` 32px and `icon-32x32.png` are rasterized from the official circle geometry (all three discs, SVG masks), centered (2px left/right, 7px top/bottom), with a 0.5 coverage threshold so edges are crisp and there is no half-pixel left shift or muddy fringe.
- The 48px ICO frame is still a padded downsample of the official SVG (already centered). `contact-sheet.png` includes a pixel-grid zoom row: 16px shown at 8× and 32px at 4× so both display at 128px (a true 4× of 16px is only 64px and is hard to inspect).

---

## 2. `ai-tutor` source edits — before / after

Patch: `patches/ai-tutor-brand-fix.diff`. Proposed files: `proposed/ai-tutor/`.

### 2.1 `app/layout.tsx` (head, canonical, OG, Twitter, manifest)

| Field | Before (`39c3c1b`) | After |
|---|---|---|
| `siteUrl` | `https://dobeu.tech` | `https://tutor.dobeu.net` |
| `metadataBase` | `new URL("https://dobeu.tech")` | `new URL("https://tutor.dobeu.net")` |
| `alternates.canonical` | *(absent)* | `https://tutor.dobeu.net` |
| `icons.icon` | `/favicon.ico`, `/icon-32x32.png`, `/favicon.svg` | Unchanged paths (files themselves are replaced) |
| `icons.apple` | `"/apple-touch-icon.png"` | `{ url: "/apple-touch-icon.png", sizes: "180x180" }` |
| `manifest` | *(absent)* | `/site.webmanifest` |
| `openGraph.url` | `siteUrl` → `https://dobeu.tech` | `siteUrl` → `https://tutor.dobeu.net` |
| `openGraph.images` | `/og-image.png` **1408×768** | `/og-image.png` **1200×630**, alt `Learn with Dobeu, one session` |
| `twitter.card` | `summary_large_image` | Unchanged |
| `twitter.title` / `description` | *(absent)* | Same strings as Open Graph title/description |
| `twitter.images` | `/og-image.png` (no size) | `/og-image.png` 1200×630, same alt |

Title and description copy is unchanged (no price).

### 2.2 `app/sitemap.ts`

| | Before | After |
|---|---|---|
| URL | `https://dobeu.tech` | `https://tutor.dobeu.net` |
| `lastModified` | `2026-07-01` | `2026-12-01` |
| Hash `#book` | — | **Not listed.** Sitemaps should not include fragment identifiers. `#book` remains the in-page booking URL. |

### 2.3 `app/robots.ts`

| | Before | After |
|---|---|---|
| `sitemap` | `https://dobeu.tech/sitemap.xml` | `https://tutor.dobeu.net/sitemap.xml` |

Rules (`allow: /`, `disallow: /api/`) stay.

### 2.4 New: `lib/session-price.ts`

Single flag for the fee. Default `SHOW_SESSION_PRICE = false`. Used by the three copy sites below. Flip to `true` only when a live Stripe price or Payment Link exists.

### 2.5 Fee copy hooks (no $249 until the flag is on)

| File | Location | Before | After |
|---|---|---|---|
| `components/Hero.tsx` | `#hero-session-fee` under the primary CTA | “We'll reply within a day with the session fee. …” | `{sessionFeeCopy("hero")}` |
| `app/page.tsx` | `#book` section intro | “Tell us a little about your work. We'll reply within a day with the session fee and a proposed time. …” | `{sessionFeeCopy("book")}` |
| `components/BookingForm.tsx` | Success state | “Jeremy will reach out within a day with the session fee and a proposed time. …” | `{sessionFeeCopy("success")}` |

Hidden-state copy (ships first) drops “the session fee” so we do not promise a number we are not showing. Shown-state copy is ready in the same module: “One session, $249.” plus the no-payment-on-request line. Do not add the fee to the title, nav, or OG card until the flag is on.

`/book` stays a 404 in this pack. Elon ruled the booking URL is `#book` on `tutor.dobeu.net`. A later `/book` route that redirects or renders the same form is optional and out of this design pack.

### 2.6 Docs still mentioning `dobeu.tech` (same PR, not head tags)

These are not live meta, but a repo grep will still find them until they are updated:

- `README.md` (lines 3 and 52: “Official repository for **dobeu.tech**”, “domain **dobeu.tech**”)
- `CODE-REVIEW-AND-COMPETITORS.md` (line 47, historical positioning)

Update those in the implementation PR so production *and* the repo’s current-state docs agree. Leave historical review notes only if clearly dated as past.

---

## 3. dobeu.net Learn with Dobeu CTA

Patch: `patches/new-dobeu-net-learn-cta.diff`. Proposed files: `proposed/new-dobeu-net/`.

**Scope is the Learn with Dobeu case study only.** Do not change site-wide `HERO_COPY.bookCta` (“Meet Jeremy”) or `HERO_COPY.estimateCta` (“Explore a collaboration”) in `lib/jeremy-data.ts`. Those remain the studio CTAs on home, nav, pricing, and every other case study.

| File | Change |
|---|---|
| `app/case-studies/[slug]/page.tsx` | When `item.slug === "learn-with-dobeu"`, pass a `primary` link into `EstimateCtas`. Other slugs stay as they are. |
| `components/landing/EstimateCtas.tsx` | New optional `primary: { label, href, microcopy? }`. If set, the first button is a link (`<Button asChild><a href=…>`) instead of the Meet Jeremy lightbox. The outline “Explore a collaboration” button is unchanged (quiet secondary). |

**Learn with Dobeu, after:**

- Primary: **Request a session** → `https://tutor.dobeu.net/#book` (same tab, so the form is immediate). Microcopy: “We'll reply within a day. No payment is taken when you request a session.” (no $249 until the tutor flag is on).
- Secondary (quiet, existing outline style): **Explore a collaboration** — existing lightbox / form, unchanged.

The “Live website” text link on that page can stay `https://tutor.dobeu.net` (the site root, from `SHIPPED_WORK[].href`). Optional follow-up, not in this patch: the home “Explore Learn with Dobeu” card could also deep-link to `#book`. I left it on the site root so a “visit the project” link and a “request a session” CTA stay distinct.

---

## 4. $249 display rule

1. **Default hidden.** `SHOW_SESSION_PRICE` is `false` until Product/CTO confirms a live Stripe price or Payment Link (not just a product id).
2. **Placement when shown** (already wired in the proposed tutor files):
   - Hero, under “Request a 1-on-1 session” (`#hero-session-fee`)
   - `#book` section intro, above the form
   - Booking form success state
3. **Copy when shown:** “One session, $249. We'll reply within a day with a proposed time. No payment is taken when you request a session.” Success adds: “The session is $249; no payment is taken until we confirm the booking.”
4. **Still no checkout on the request form.** This pack does not invent a pay flow.
5. **OG, title, Twitter, manifest, and the dobeu.net CTA microcopy stay price-free** until the same flag is on. If marketing later wants $249 on the OG card, that is a new design pass.

---

## 5. Acceptance criteria (preview QA, before production)

On a preview deploy (or `next dev` pointed at these files):

1. **Favicon in a tab.** The official three-disc mark appears in Chrome and Safari (light and dark tab bars). No letter D. SVG + ICO both resolve.
2. **iOS home screen.** “Add to Home Screen” uses the 180×180 apple-touch icon, opaque white, mark not clipped by the rounded mask.
3. **OG card in a validator.** Paste the preview URL into the [opengraph.xyz](https://www.opengraph.xyz/) or Facebook Sharing Debugger (or `curl -sI` the `/og-image.png`). Card is 1200×630, headline “Learn with Dobeu, one session”, host `tutor.dobeu.net`, official mark, **no price**, no `dobeu.tech`.
4. **View-source canonical.** `<link rel="canonical" href="https://tutor.dobeu.net">` (or the same with an allowed trailing-slash convention, but not `dobeu.tech`). `og:url` matches. `og:image` is the 1200×630 asset.
5. **Sitemap and robots.** `/sitemap.xml` lists `https://tutor.dobeu.net` (not `dobeu.tech`). `/robots.txt` points its sitemap at `https://tutor.dobeu.net/sitemap.xml`.
6. **No `dobeu.tech` string** in view-source, sitemap, robots, manifest, or OG tags. Repo grep of `app/`, `components/`, `lib/`, and `public/` is clean. Docs in §2.6 updated in the same PR.
7. **CTA target.** On `https://dobeu.net/case-studies/learn-with-dobeu`, the primary button reads “Request a session”, is keyboard-focusable (visible focus ring), and goes to `https://tutor.dobeu.net/#book`, which scrolls to the request form. “Explore a collaboration” remains as the quiet secondary and still opens the existing collaboration flow. Home / pricing / other case studies still say “Meet Jeremy” / “Explore a collaboration”.
8. **Contrast and focus.** OG type meets AA (see `verify/contrast.md`). Tutor form controls and both dobeu.net CTAs show a visible `:focus-visible` ring. Reduced-motion is unchanged. Amber is not used as text.
9. **Price flag.** With `SHOW_SESSION_PRICE = false`, no `$249` appears on tutor or the dobeu.net case study. Flipping the flag to `true` in dev reveals the ready copy in the three tutor slots only.

---

## 6. Out of scope (do not do in this change)

- Publishing, production deploy, or DNS/redirects for `dobeu.tech` → `tutor.dobeu.net` (infra; recommended, already ruled as the canonical host).
- Building a `/book` route, Stripe checkout, or Payment Link.
- Publishing the $499 Setup Sprint page (`/sprint`).
- Changing the in-page tutor header mark (already the overlap, not the D).
- Site-wide “Meet Jeremy” copy on dobeu.net.
- New motion or 3D.

---

## 7. Uncertainties

- **`dobeu.tech` DNS / Vercel project.** Tonight `dobeu.tech` and `tutor.dobeu.net` served identical HTML (same ETag). This pack fixes the *document* canonical. The actual redirect is CTIO/CTO work and is not in these files.
- **`/book` 404.** Ruled: booking URL is `#book`. I did not add a `/book` page. If engineering later wants `/book` as an alias, it should render or redirect to the same form, not 404.
- **16px favicon is a simplified pixel grid.** The shadow (deep) disc is omitted at 16px so two discs plus the amber crescent stay inside a 1px margin. 32px and above keep all three discs. I would not introduce a letter D at any size.
- **48px ICO frame** is still downsampled, not hand-tuned. It was already centered; say if you want the same geometric treatment.
- **Home product card** on dobeu.net still links to `https://tutor.dobeu.net` (no hash). Intentional; see §3.
- **Nunito on the OG card** was set from the box’s Nunito variable font (ExtraBold 800 / Medium 500), not the Latin woff2 subset used in earlier sprint mockups. It is Nunito, not Nunito Sans.
- **Stripe.** Strategy previously noted product `prod_Vj3bfCOGurHlN6` may lack a price object and Payment Link. Design will not show $249 until that is live.
