# Design

Start with **[system.md](system.md)**, the living reference for the site as built (tokens, contrast, components, page patterns, motion, wording, changes).

The rest of this folder is its source and history. Where an older file disagrees with the code, [system.md lists what replaced it](system.md#older-files-and-what-replaced-them).

## Design archive (Mobbin reference library and design specs)

Archived 2026-12-09 from the Dobeu operations box (previously only on that machine, not in git). Docs and reference images only; no application code.

## Contents

- `learn-with-dobeu/` (16 files)
- `tutor-design-system/` (107 files)
- `tutor-landing/` (34 files)

## Notes

- Mobbin screenshots are third-party app screens saved to private Mobbin collections as design references; they are not product assets.
- Large files were left out: images over the size cap, large text dumps, and non-doc types (18 files filtered).
- Checked for secrets, tokens and payment details before archiving: none found.
- Files that mention a customer by name were withheld from this archive on purpose and stay on the box:
  - `docs/design/tutor-design-system/HANDOFF.md`
  - `docs/design/tutor-design-system/SPEC.md`
  - `docs/design/tutor-landing/SPEC.md`
  - `docs/design/learn-with-dobeu/README.md`

This PR is docs only. Not wired into any build.

Update 2026-12-28: that note describes the original archive. The archive is still not part of the site build, but `__tests__/design-system.test.ts` now reads `system.md`.
