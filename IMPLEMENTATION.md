# HALQA implementation plan

This file tracks the build against `prompt.md`. It is intentionally short: the README is the user-facing guide, this is the working checklist.

## Milestones

- [x] Inspect supplied assets and catalog; establish the map coordinate system.
- [x] Backend foundation: settings, catalog, trusted prompts, mock/live LLM services, SSE chat route, validation, rate limiting, CORS and tests.
- [x] Frontend toolchain: Vite, React, TypeScript, Tailwind v4, path alias, fonts, test runner.
- [x] Frontend assets: map copy and five supplied portraits in `public/characters/`.
- [x] Frontend foundation: tokens, theme/language providers, typed API client, SSE parser, bounded storage.
- [x] Home experience: floating header, editorial hero, calibrated SVG map, five portrait markers, twenty dot markers, accessible search.
- [x] Chat experience: drawer/sheet, character state machine, streaming, stop/retry/copy, per-city history, local reactions.
- [x] Editorial sections: intro headline, featured guides, all destinations, footer, disclosures.
- [x] Landing refresh: HALQA lockup/icon, fixed AI-head `GuideLauncher` panel, React Bits `FlexCarousel` for featured guides, React Bits `DriftWall` for all 25 destinations, and removal of the old how-it-works circle.
- [x] Calibration mode: `?calibrate=1` in development, drag/keyboard adjustment, copy/export, no production writes.
- [x] Polish and verification: responsive QA, reduced motion, keyboard-only pass, Vitest, Playwright smoke tests, lint, typecheck, production build.
- [x] Immersive experience: shareable `/experience/:cityId` route, lazy WebXR scene, placeholder rigged guide with procedural fallback, spoken welcome and localized topic prompts, browser voice I/O, in-scene VR panel, entry points, tests and credits.
- [x] Documentation: README, commands, API/SSE contract, asset manifest, calibration workflow, limitations, unverified content.

## Map calibration status — visually verified

The supplied `map-maroc.svg` has a `600 x 600` viewBox. The rendered land occupies roughly `6..94%` horizontally and `3..94%` vertically. A linear fit was derived from the supplied city latitudes/longitudes and the map's geographic shape:

```
x_px = 627.31 + 36.19 * lng
y_px = 1345.30 - 36.75 * lat
mapX = x_px / 6  (percent)
mapY = y_px / 6  (percent)
```

Control anchors: Tangier (north), Dakhla (south), Oujda (east), Marrakech (centre), Rabat (Atlantic). The projection and marker positions were checked visually at 360, 390, 768, 1024 and 1440 px. The linear fit remains an approximation; recalibrate if the supplied map artwork changes. Production data is never modified by calibration mode.

Portrait visual offsets are separate from geographic anchors. Leader lines connect the true anchor to the character's feet:

| City | Anchor | Desktop feet | Mobile feet |
| --- | --- | --- | --- |
| Marrakech | 56.30, 30.48 | 51.5, 30.48 | 42.0, 34.0 |
| Fes | 74.39, 15.78 | 77.6, 30.0 | 84.0, 34.0 |
| Rabat | 63.30, 15.84 | 64.2, 30.0 | 67.0, 34.0 |
| Tangier | 69.57, 5.13 | 58.0, 17.0 | 58.0, 15.0 |
| Tetouan | 72.16, 6.35 | 86.5, 16.2 | 88.0, 16.2 |

On narrow screens the three southern portrait labels are spread into a readable row and portrait sizes are reduced; desktop retains the tighter geographic composition.

## Landing and guide panel - implementation notes

- Brand: `frontend/public/logo/halqa-logo.png`/`.svg` and `logo-icon.png` are the shared lockup and icon; the favicon and Header/Footer use them through `Logo`/`Wordmark`.
- `GuideLauncher` owns the fixed lower-right head button and the slide-up panel. It uses `frontend/public/characters/head.png`/`.svg` and keeps city conversations in the existing `ChatDrawer`.
- `FeaturedCities` wraps the React Bits `FlexCarousel` with localized captions, a WebGL2 check, and a card-grid fallback. The local shader multiplies the card image by its alpha channel; `ogl` is the new dependency.
- `AllDestinations` wraps the React Bits `DriftWall` with a custom `DestinationTile` render prop. Search, active count, loading/error/empty states, and `data-item-id` coverage for all 25 cities are preserved. Duplicate wall copies are `aria-hidden` and removed from tab order.
- React Bits registry installs are recorded by `frontend/components.json`; component files carry sibling `.d.ts` declarations where TypeScript imports them.

## Immersive experience — implementation notes

- Route: `src/hooks/useExperienceRoute.ts` parses `/experience/:cityId` with `pushState`/`popstate`; no extra router dependency. `App.tsx` lazy-loads the overlay and closes back to the map or the full chat drawer.
- Scene: `src/components/experience/` contains the panorama, guide, HUD, in-scene `VRPanel`, text textures, and look controls. Enter VR uses `@react-three/xr` with `immersive-vr` support detection; the flat 360° scene remains the fallback.
- Guide: `GuideAvatar` uses `frontend/public/models/guides/animated_human.glb` as a temporary CC0 placeholder. It resets and measures local bounds (including the armature transform), normalizes height to ~1.8 m, grounds the feet, and faces the camera. Animation clips follow the shared `CharacterState`; the procedural guide renders if loading fails.
- Entry flow: the experience displays and, when voice output is enabled, speaks the localized `experience.welcome` using the city and persona names, then shows four topic prompts (medina, food, places, tips). Prompts are UI copy; answers still use the unchanged `/api/chat` SSE contract.
- Model replacement (pending): the final humanoid GLB and its pose/placement are still being prepared. Add the file under `frontend/public/models/guides/`, update `model` in `src/data/experiences.ts`, refresh both credits files, and adjust `GUIDE_FACING` if the forward axis differs.
- Knowledge dataset (planned): a richer per-city JSON dataset will ground AI answers. Keep the backend request/SSE contract stable and avoid duplicating city data in the experience components.

## Selected effect inspirations

- 21st.dev: animated tooltip treatment for map markers and utility labels.
- Aceternity UI: word-level text reveal for the hero headline.
- React Bits: `FlexCarousel` for featured guides and `DriftWall` for the destination wall, installed from the registry and adapted locally; the magnetic hover treatment remains a local implementation.

The text reveal, magnetic hover, and tooltip treatments are local `motion`/CSS implementations. React Bits registry components are present with their local modifications documented above; review the upstream license/source notes before replacing them.

## Asset manifest

- Brand: `frontend/public/logo/halqa-logo.png`/`.svg` (lockup) and `frontend/public/logo/logo-icon.png` (square app icon/favicon). Launcher head: `frontend/public/characters/head.png`/`.svg`.
- Five supplied portraits: `marrakech`, `fes`, `rabat`, `tanger`, `tetouan` (`.svg` with `.png` fallback available in the source asset folder).
- Main guide artwork is **not present**. The UI uses a deliberate zellij emblem fallback. Expected future filename: `frontend/public/characters/halqa-guide.svg`; set `hasArtwork: true` in `src/data/characters.ts` once supplied.
- Generic destinations use a zellij-styled initial avatar built from project SVG and Lucide icons, not unrelated character art.
- 360° panorama: `frontend/public/panoramas/rabat/stone_alley_demo.jpg` (Poly Haven `stone_alley_02`, CC0), labelled as a demonstration environment.
- Placeholder guide model: `frontend/public/models/guides/animated_human.glb` (Quaternius Animated Human, CC0). The final humanoid model and its in-scene placement are still pending.
- Experience credits live next to the assets in `CREDITS.md` and in `src/data/experiences.ts`.

## Acceptance checks

- All 25 destinations and the Morocco context are selectable.
- Supplied portraits are used where present; no portrait is silently substituted.
- Anchors remain aligned at all responsive widths; northern leader lines remain readable.
- Chat streams, stops, retries without duplicating the user turn, and isolates history by city/context.
- Four languages are usable; Arabic gets RTL; the map stays geographically stable.
- The immersive route greets with localized welcome copy, offers topic prompts, streams answers through the existing API, and returns to chat or the map.
- Keyboard-only use reaches every marker, search result and chat control; focus is restored on close.
- No secrets are present in the frontend; raw AI HTML is never rendered.
- Typecheck, ESLint, Vitest, production build, Ruff and pytest pass.
- Real browser visual review is reported honestly if tooling is unavailable.

## Verification — last full run

- Backend: `pytest` 30 passed; `ruff check .` clean.
- Frontend: `npm run typecheck` clean; `npm run lint` clean; Vitest 52 passed across 9 files.
- Production build: passed; main client 558.35 kB (184.12 kB gzip), lazy `ChatDrawer` 185.67 kB (56.27 kB gzip), lazy `Experience` 1,187.89 kB (320.59 kB gzip). Vite warns that several chunks exceed 500 kB; this is non-blocking because the chat and experience bundles are lazy-loaded and three.js/XR is inherently heavy.
- Playwright: 10 passed (landing, persisted language/theme, Arabic RTL, command search, streamed chat, mobile overflow, immersive route/welcome/answer, unavailable city).
- Live backend: `/api/health` reported `mode: live`; a real streamed chat request returned multiple `token` events and a terminal `done` event.
- Visual QA: 360/390/768/1024/1440 screenshots, chat idle/answer, Arabic RTL, dark mode; the experience was also reviewed through Playwright screenshots during implementation.

Remaining limitations: the main `halqa-guide` artwork is not present, so the intentional zellij emblem fallback is used; the immersive guide model is a temporary CC0 placeholder awaiting the final humanoid and composition; the per-city grounded knowledge dataset is still planned; WebXR headset sessions were not testable on this machine. Live model quality, latency, and availability depend on the configured model.
