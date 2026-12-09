# HALQA implementation plan

This file tracks the build against `prompt.md`. It is intentionally short: the README is the user-facing guide, this is the working checklist.

## Milestones

- [x] Inspect supplied assets and catalog; establish the map coordinate system.
- [x] Backend foundation: settings, catalog, trusted prompts, mock/live LLM services, SSE chat route, validation, rate limiting, CORS and tests.
- [x] Frontend toolchain: Vite, React, TypeScript, Tailwind v4, path alias, fonts, test runner.
- [x] Frontend assets: map copy and five supplied portraits in `public/characters/`.
- [ ] Frontend foundation: tokens, theme/language providers, typed API client, SSE parser, bounded storage.
- [ ] Home experience: floating header, editorial hero, calibrated SVG map, five portrait markers, twenty dot markers, accessible search.
- [ ] Chat experience: drawer/sheet, character state machine, streaming, stop/retry/copy, per-city history, local reactions.
- [ ] Editorial sections: how it works, featured guides, all destinations, footer, disclosures.
- [ ] Calibration mode: `?calibrate=1` in development, drag/keyboard adjustment, copy/export, no production writes.
- [ ] Polish and verification: responsive QA, reduced motion, keyboard-only pass, Vitest, Playwright smoke tests, lint, typecheck, production build.
- [ ] Documentation: README, commands, API/SSE contract, asset manifest, calibration workflow, limitations, unverified content.

## Map calibration status — provisional

The supplied `map-maroc.svg` has a `600 x 600` viewBox. The rendered land occupies roughly `6..94%` horizontally and `3..94%` vertically. A linear fit was derived from the supplied city latitudes/longitudes and the map's geographic shape:

```
x_px = 627.31 + 36.19 * lng
y_px = 1345.30 - 36.75 * lat
mapX = x_px / 6  (percent)
mapY = y_px / 6  (percent)
```

Control anchors: Tangier (north), Dakhla (south), Oujda (east), Marrakech (centre), Rabat (Atlantic). These coordinates are **provisional** until the dev calibration mode is checked visually at 360, 390, 768, 1024 and 1440 px. Production data is never modified by calibration mode.

Portrait visual offsets are separate from geographic anchors. Leader lines connect the true anchor to the character's feet:

| City | Anchor | Visual feet |
| --- | --- | --- |
| Marrakech | 56.30, 30.48 | 51.5, 30.48 |
| Fes | 74.39, 15.78 | 77.6, 30.0 |
| Rabat | 63.30, 15.84 | 64.2, 30.0 |
| Tangier | 69.57, 5.13 | 58.0, 17.0 |
| Tetouan | 72.16, 6.35 | 86.5, 16.2 |

## Selected effect inspirations

- 21st.dev: animated tooltip treatment for map markers and utility labels.
- Aceternity UI: word-level text reveal for the hero headline.
- React Bits: magnetic hover treatment for primary calls to action.

All are locally reimplemented with `motion` and project CSS. No unverified registry code is copied. License/source notes are recorded in the README.

## Asset manifest

- Five supplied portraits: `marrakech`, `fes`, `rabat`, `tanger`, `tetouan` (`.svg` with `.png` fallback available in the source asset folder).
- Main guide artwork is **not present**. The UI uses a deliberate zellij emblem fallback. Expected future filename: `frontend/public/characters/halqa-guide.svg`; set `hasArtwork: true` in `src/data/characters.ts` once supplied.
- Generic destinations use a zellij-styled initial avatar built from project SVG and Lucide icons, not unrelated character art.

## Acceptance checks

- All 25 destinations and the Morocco context are selectable.
- Supplied portraits are used where present; no portrait is silently substituted.
- Anchors remain aligned at all responsive widths; northern leader lines remain readable.
- Chat streams, stops, retries without duplicating the user turn, and isolates history by city/context.
- Four languages are usable; Arabic gets RTL; the map stays geographically stable.
- Keyboard-only use reaches every marker, search result and chat control; focus is restored on close.
- No secrets are present in the frontend; raw AI HTML is never rendered.
- Typecheck, ESLint, Vitest, production build, Ruff and pytest pass.
- Real browser visual review is reported honestly if tooling is unavailable.
