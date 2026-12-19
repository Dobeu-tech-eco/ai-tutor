# PR #35 Round 3 evidence (AC-30, AC-32)

Local production server: `http://127.0.0.1:3105`

## AC-30 — focus #agree at 390

- Header height: 80 px (token: max(80px,5rem))
- Banner height: 106.390625 px (top at 737.609375)
- #agree focused rect: {'top': 175.828125, 'bottom': 219.828125, 'width': 44, 'height': 44}
- agreeClearHeader: True
- agreeClearBanner: True
- scroll-padding-top: 88px
- focus-agree-390.png is NOT a byte-identical copy of the book-form frame: True

## AC-32 — 200% text

- 390 header height: 160 px (token: max(80px,5rem), font-size: 32px)
- 390 banner height: 106.390625 px; cookie-banner-space: max(136px,8.5rem)
- 390 brand fully in header: True; brand: {'top': 19, 'bottom': 63, 'left': 16, 'right': 374, 'height': 44, 'text': 'Learn with Dobeu'}; studio: {'top': 93, 'bottom': 141, 'height': 48, 'text': 'dobeu.net'}
- 390 overflowX: 0
- 390 notices: [{'text': 'You must be 18 or older. We do not knowingly collect information from children.', 'top': 196.265625, 'bottom': 382.265625, 'height': 186}, {'text': 'We use your details only to schedule your session.\nSee our Privacy Policy.', 'top': 382.265625, 'bottom': 572.265625, 'height': 190}]
- 1440 header height: 160 px (token: max(80px,5rem))
- 1440 banner height: 67.296875 px; cookie-banner-space: max(112px,7rem)
- 1440 brand fully in header: True
- 1440 overflowX: 0
- 1440 notices: [{'text': 'You must be 18 or older. We do not knowingly collect information from children.', 'top': 486.484375, 'bottom': 579.484375, 'height': 93}, {'text': 'We use your details only to schedule your session.\nSee our Privacy Policy.', 'top': 579.484375, 'bottom': 676.484375, 'height': 97}]
- Skip unfocused in viewport (should be false): False; skip: {'top': -1688, 'bottom': -1559.21875, 'height': 128.78125, 'width': 350, 'visibleTop': '-1688px'}
- Skip focused in viewport (should be true): True; skip: {'top': 12, 'bottom': 140.78125, 'height': 128.78125, 'width': 350, 'visibleTop': '12px'}

## Artifact paths

- `/workspace/tutor-dobeu/design-system/qa-round3/focus-agree-390.png`
- `/workspace/tutor-dobeu/design-system/qa-round3/text200-390-skiplink-unfocused.png`
- `/workspace/tutor-dobeu/design-system/qa-round3/text200-390-skiplink-focused.png`
- `/workspace/tutor-dobeu/design-system/qa-round3/text200-390-book.png`
- `/workspace/tutor-dobeu/design-system/qa-round3/text200-1440-book.png`

## AC-32b — terms consent label scales at 200% text

Re-shot after converting `.lp .agree label` from `font-size: 16px` to `1rem` (link inherits).
Cookie banner text was not changed.

- Label computed font-size at 100% (390): **16px** (root 16px, line-height 24px, link 16px)
- Label computed font-size at 200% (390): **32px** (root 32px, line-height 48px, link 32px)
- Ratio 200%/100% at 390: **2.0** (expected 2.0)
- 200% 1440 label font-size: **32px** (root 32px)
- 390@200% label in view, clear of header: True, clear of banner: True, overflowX: 0
- 1440@200% label in view, clear of header: True, clear of banner: True, overflowX: 0

Shots (terms label in view):
- `/workspace/tutor-dobeu/design-system/qa-round3/text200-390-book.png`
- `/workspace/tutor-dobeu/design-system/qa-round3/text200-1440-book.png`
