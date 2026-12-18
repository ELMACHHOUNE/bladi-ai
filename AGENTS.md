# AGENTS.md

Project-specific guidance for coding agents working in this repository.

## What this is

HALQA is a multilingual Moroccan city-guide app:

- `frontend/`: Vite + React 19 + TypeScript + Tailwind v4.
- `backend/`: FastAPI + the canonical `backend/app/data/cities.json` catalog.
- Chat answers stream from `POST /api/chat?stream=true` (SSE).
- The 360° WebXR scene lives at `/experience/:cityId` and is lazy-loaded.

The map, chat drawer, 2D guide artwork, four languages (EN/FR/AR/Darija), RTL, and themes are established features. Do not replace or remove them to add new work.

## Commands

Run frontend commands from `frontend/`, backend commands from `backend/`.

| Task | Command |
| --- | --- |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit tests | `npm test` |
| Build | `npm run build` |
| E2E | `npm run test:e2e` |
| E2E browser | `npx playwright install chromium` |
| Backend tests | `.\.venv\Scripts\python.exe -m pytest` |
| Backend lint | `.\.venv\Scripts\python.exe -m ruff check .` |

- On this Windows machine, bare `node` can resolve to a non-functional npm shim. Use `C:\nvm4w\nodejs\node.exe` for ad-hoc Node scripts.
- Playwright needs `workers: 2` (already set). Headless WebGL/three is heavy; more workers cause contention and timeouts.
- `npm run format:check` has a pre-existing baseline failure on unrelated files. Format only files you touch, do not reformat the whole repo.
- Verify with typecheck, lint, unit tests, build, and e2e for experience changes.

## Architecture rules

- The OpenRouter key stays server-side. Never call OpenRouter directly from the frontend.
- Do not duplicate the city catalog in the frontend; read it from the API.
- Reuse `useChat`, `src/lib/api.ts`, and the SSE parser for all AI answers.
- Keep all four locales in sync in `frontend/src/i18n/strings.ts`; `src/i18n/strings.test.ts` checks key parity and non-blank values.
- Experience routes are lightweight (`useExperienceRoute`) and shareable; no router dependency.
- Landing composition: `GuideLauncher` owns the fixed AI-head launcher and slide-up panel; `FeaturedCities` uses the React Bits `Lanyard` with five portrait selectors and a `CityCard` fallback; `AllDestinations` uses the React Bits `Masonry` with custom `DestinationTile` render items. Keep their WebGL/static fallbacks, catalog/search contracts, and `data-item-id` coverage when editing them.
- Immersive scenes are listed manually in `frontend/src/data/experiences.ts` (`CITY_360_NAMES`) for committed images in `frontend/public/360/` named `<name>-360.jpg` (keyed by catalog city id, e.g. `tanger` → `tangier-360.jpg`). The scene only uses static URLs; no filesystem plugin.

## Immersive experience

- Scene: `src/components/experience/`; scene availability: `src/data/experiences.ts` (`CITY_360_NAMES`).
- On entry the guide displays and, when unmuted/allowed, speaks `experience.welcome`, then offers four localized topic prompts (`experience.promptMedina/Food/Places/Tips`). These are local UI copy; questions still go through the chat API.
- The guide is a plain per-city artwork `<picture>` overlay at the bottom-right of the DOM HUD (`ExperienceHUD.tsx`, `.experience-guide`), outside the WebGL scene. The old 3D guide model/avatar was removed; each city uses its own `public/characters/` artwork.
- 360° panoramas in `public/360/` are generated demo assets (`Project demo asset`); never describe them as real photographs of the city.
- `backend/app/services/places.py` indexes `places.json` for both chat surfaces. Keep retrieval server-side, preserve the request/SSE contract and retain OSM attribution.

## Verification expectations

- Do not claim checks passed without running them.
- WebXR headset sessions cannot be tested on this machine; the non-VR 3D scene and device fallbacks can.
- Report limitations honestly (demo panorama, unverified city facts, missing hardware test).
