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
- Only advertise an experience in `frontend/src/data/experiences.ts` when its panorama and model are licensed and committed.

## Immersive experience

- Scene: `src/components/experience/`; availability manifest: `src/data/experiences.ts`.
- On entry the guide displays and, when unmuted/allowed, speaks `experience.welcome`, then offers four localized topic prompts (`experience.promptMedina/Food/Places/Tips`). These are local UI copy; questions still go through the chat API.
- The current guide model is a placeholder: `frontend/public/models/guides/animated_human.glb` (Quaternius Animated Human, CC0). It will be replaced with a final humanoid. Its pose and in-scene placement are still being tuned.
- To swap a model: add the GLB under `public/models/guides/`, update `model` in `experiences.ts`, keep the credits/`CREDITS.md` accurate, and adjust `GUIDE_FACING`/positions in `GuideAvatar.tsx` if the forward axis differs. `GuideAvatar` normalizes height and grounds the feet; a procedural fallback renders if loading fails.
- Panorama and model assets are demonstration/CC0; never describe the panorama as a real photograph of the city.
- `backend/app/services/places.py` indexes `places.json` for both chat surfaces. Keep retrieval server-side, preserve the request/SSE contract and retain OSM attribution.

## Verification expectations

- Do not claim checks passed without running them.
- WebXR headset sessions cannot be tested on this machine; the non-VR 3D scene and device fallbacks can.
- Report limitations honestly (placeholder model, demo panorama, unverified city facts, missing hardware test).
