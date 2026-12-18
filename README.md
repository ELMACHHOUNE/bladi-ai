<p align="center">
  <img src="frontend/public/logo/logo-icon.png" alt="HALQA app icon" width="64" height="64" />
</p>

<h1 align="center">HALQA</h1>

<p align="center">
  <img src="frontend/public/logo/halqa-logo.png" alt="HALQA logo" width="360" />
</p>

HALQA is a multilingual Moroccan city-guide experience: an illustrated, interactive map of 25 destinations, five fictional local guides, and streamed conversations backed by OpenRouter. The interface is editorial rather than dashboard-like, with cream paper tones, zellij-blue actions, terracotta accents, and full English / French / Arabic / Darija support. A published 360° scene for Rabat adds a WebXR-capable, voice-enabled guide without replacing the map or chat.

- Repository: <https://github.com/ELMACHHOUNE/bladi-ai>
- Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- License: [MIT](LICENSE)

> HALQA guides are fictional AI characters, not real residents or licensed tour guides. Verify practical details such as prices, opening hours, transport, and access locally.

## Repository layout

```text
halqa/
  backend/            FastAPI app, catalog, tests
  frontend/           Vite + React + TypeScript client
  frontend/public/logo/        HALQA lockup, app icon, favicon source
  frontend/public/characters/  Runtime guide artwork and head launcher art
  frontend/public/panoramas/   Licensed 360° environments
  frontend/public/models/      Licensed 3D guide models
  map-maroc.svg       Original supplied map artwork
  docs/               Architecture and implementation notes
  IMPLEMENTATION.md   Build log, calibration notes, acceptance checks
  AGENTS.md           Repository guidance for coding agents
  README.md           This file
  LICENSE             MIT license
```

## Prerequisites

- Python 3.11+ (verified with 3.13)
- Node.js 20+ (verified with 24)
- npm
- Optional: an OpenRouter API key and an exact model ID for live answers

## Quick start

### 1. Backend

Windows PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt -r requirements-dev.txt
Copy-Item .env.example .env
```

macOS / Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env
```

Start in mock mode first so no key is needed:

```powershell
# backend/.env
MOCK_LLM=true
```

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

macOS / Linux: `.venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000`

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open <http://127.0.0.1:5173>. Vite proxies `/api` to `http://localhost:8000`.

### 3. Live OpenRouter answers

In `backend/.env`:

```dotenv
OPENROUTER_API_KEY=your-key
OPENROUTER_MODEL=provider/exact-model-id
MOCK_LLM=false
```

`OPENROUTER_MODEL` is required. Use an exact, currently available model ID from <https://openrouter.ai/models>; do not guess a name.

#### Local data and web fallback

Chat looks up places before calling OpenRouter. Try “Musées à Rabat” or “beaches in El Jadida”. The model receives curated city facts and up to six relevant records. It is instructed to cite the records it uses and search only for missing or outdated information.

`WEB_SEARCH_ENABLED=true` (default) offers [OpenRouter web search](https://openrouter.ai/docs/guides/features/server-tools/web-search) to a tool-capable model. The model decides when to search. Search queries can leave OpenRouter for Exa and incur charges even on free models. Set `WEB_SEARCH_ENABLED=false` in `backend/.env` and restart to disable this tool. `MOCK_LLM=true` still returns preview text only.

The bundled Morocco extract contains 49,051 records from [Geofabrik](https://download.geofabrik.de/africa/morocco/), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licensed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See `backend/app/data/summary.json` for snapshot and coverage. Hours and access can change. See [architecture](docs/ARCHITECTURE.md#place-retrieval) for refresh instructions.

Runtime modes are visible at `GET /api/health`:

- `mock`: deterministic local stream, no network call
- `live`: key and model configured
- `unconfigured`: neither key nor model; chat requests fail with `503 missing_configuration`

## Commands

No Makefile is required on Windows. These documented commands are the cross-platform equivalent.

| Area | Command | Purpose |
| --- | --- | --- |
| Backend | `backend\.venv\Scripts\python.exe -m pytest` | Run backend tests |
| Backend | `backend\.venv\Scripts\python.exe -m ruff check .` | Lint / import order |
| Frontend | `npm run typecheck` | Strict TypeScript check |
| Frontend | `npm run lint` | ESLint |
| Frontend | `npm test` | Vitest (52 tests) |
| Frontend | `npm run build` | Typecheck + production build |
| Frontend | `npm run test:e2e` | Playwright suite (10 tests) |
| Frontend | `npm run format:check` | Prettier check |
| QA | `node scripts/visual-qa.mjs` | Responsive screenshots + console errors |

Playwright normally uses its own browser:

```powershell
cd frontend
npx playwright install chromium
npm run test:e2e
```

If the installed browser build differs from the Playwright expectation, point it at an existing Chromium:

```powershell
$env:HALQA_CHROME = "C:\Users\<you>\AppData\Local\ms-playwright\chromium-1243\chrome-win64\chrome.exe"
npm run test:e2e
```

### Vite dev-server lock

Vite refuses to start when a previous dev server for this project is still running:

```text
Found another Vite dev process for this project at http://127.0.0.1:5173/
```

Stop the old listener (PowerShell), then start again:

```powershell
Get-NetTCPConnection -LocalPort 5173 -State Listen |
  ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
npm run dev
```

Only use `-- --bypass-lock` if you intentionally want a second dev server; two servers writing the same cache can conflict. The config uses `import.meta.dirname`, so the `__dirname` config-loader warning should not appear on Vite 8.

## API

### `GET /api/health`

```json
{
  "status": "ok",
  "app": "Halqa",
  "version": "1.0.0",
  "mode": "mock",
  "model_configured": false
}
```

### `GET /api/cities`

Returns `meta`, 25 `cities`, and `contexts` (including the `morocco` overview context). The frontend never ships a second city catalog; it renders what the API returns.

### `POST /api/chat?stream=true`

```json
{
  "city_id": "marrakech",
  "language": "en",
  "message": "What should I eat first?",
  "history": [
    { "role": "user", "content": "Salam" },
    { "role": "assistant", "content": "Salam! ..." }
  ]
}
```

Language must be one of `en`, `fr`, `ar`, `darija`. History roles must be `user` or `assistant`. Limits come from `backend/.env` (`MAX_MESSAGE_CHARS`, `MAX_HISTORY_MESSAGES`, `MAX_HISTORY_CHARS`).

SSE events:

```text
event: token
data: {"delta":"Marrakech "}

event: token
data: {"delta":"is best explored..."}

event: done
data: {"model":"provider/model","finish_reason":"stop","usage":{"total_tokens":123}}
```

```text
event: error
data: {"code":"upstream_timeout","message":"The guide took too long to answer. Please retry."}
```

`done` or `error` is always the terminal event. The client parser returns whether it saw a terminal event and treats a silently closed stream as `stream_incomplete`, preserving the partial answer and offering retry.

Without `stream=true`, the same payload returns a regular JSON `ChatResponse`.

### Errors

Errors use a consistent envelope:

```json
{
  "error": {
    "code": "client_rate_limited",
    "message": "You are asking quite quickly. Please pause for a moment and retry.",
    "retryable": true
  }
}
```

Rate limiting is in-memory and development-grade (`12/minute` by default). `X-Forwarded-For` is trusted only when `TRUST_PROXY_HEADERS=true`.

## Landing and guide panel

- The header and footer use the HALQA lockup (`frontend/public/logo/halqa-logo.png`, with an SVG source) and the square app icon (`frontend/public/logo/logo-icon.png`). The favicon points at the icon.
- `GuideLauncher` is the fixed AI-head button in the lower-right. It opens a slide-up guide panel using the transparent head artwork (`frontend/public/characters/head.png`) with localized prompts and a conversation entry point. City conversations still open in the existing `ChatDrawer`.
- Featured guides use the React Bits `Lanyard` (lazy-loaded, `three`-powered) with five transparent portraits selectable from a thumbnail strip. It falls back to a card grid when WebGL is unavailable. The active city links to chat or the immersive experience.
- The full destination list is a React Bits `Masonry` with custom city tiles. Search and the active count still run over the same catalog, and every tile carries `data-item-id` for the 25-city browser smoke test.
- The old "How it works" circle is gone; `HowItWorks.tsx` now carries only the intro headline block.

## Immersive 360° experience

Rabat ships with a WebXR-capable, first-person guide scene at `/experience/rabat`. Open it from the hero, the map badge, the Rabat featured card, or the chat header.

- Entering the scene shows a welcome from the local guide and speaks it when voice output is enabled and the browser allows it. It then offers topic prompts for the medina, food, places, and practical tips.
- The scene is a licensed demonstration environment, explicitly labelled as **not a photograph of Rabat**.
- The 3D guide idles, listens, thinks, and talks in sync with the existing chat state machine.
- Voice input uses the browser's `SpeechRecognition`; the final transcript goes to `/api/chat`. Voice output prefers enhanced browser voices by default and can be muted.
- For optional [Azure neural voices](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts), set `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` (the resource's region ID, e.g. `westeurope`) in `backend/.env`, set `MOCK_LLM=false`, restart the backend and reload the scene. `/api/health` reports `neural_speech: true` when configured. The unmuted guide sends narration text via `POST /api/speech` to Azure, which may charge for synthesis. Only the backend holds the key. Male voices are Jamal/Lucien/Andrew and female voices are Mouna/Vivienne/Amanda for Arabic-Darija/French/English; visitors can switch between them in the scene. Test Latin-script Darija separately; pronunciation may vary. Browser speech handles provider failures and text over 4,000 characters.
- The answer text, demo label, AI disclosure, mode badge, suggestions, and text composer remain available when voice or WebGL is unavailable.
- **Enter VR** starts an `immersive-vr` session when the device and browser support it. Otherwise the same scene remains usable with drag/touch look controls and fullscreen.
- The route is shareable, supports browser back/forward, and closes back to the map or into the full chat drawer.

The welcome and four topic prompts are localized UI copy (`experience.welcome` and `experience.prompt*` in `src/i18n/strings.ts`) filled with the current guide and city names. They are not AI-generated and make no request; choosing a prompt sends it through the normal chat API. A richer per-city knowledge file can be added later without changing this flow.

The experience is intentionally opt-in per city: only a city with both a licensed panorama and model appears in `frontend/src/data/experiences.ts`. Add new scenes there; do not advertise a panorama that is not committed.

### Replacing the placeholder guide model

The current GLB is a temporary CC0 placeholder used to validate the pipeline; the final humanoid model and its in-scene composition are still being replaced.

1. Put the new `.glb` under `frontend/public/models/guides/`.
2. Point `model` in `frontend/src/data/experiences.ts` at the new file.
3. Update the model credit there and in `frontend/public/models/guides/CREDITS.md`.
4. Keep the model Y-up and roughly 1.8 m tall; `GuideAvatar` normalizes height and grounds the feet. If the new model's forward axis differs, adjust `GUIDE_FACING` in `src/components/experience/GuideAvatar.tsx`.
5. The procedural guide still appears automatically if the GLB fails to load.

Assets:

- Panorama: Poly Haven `stone_alley_02`, CC0 — see `frontend/public/panoramas/rabat/CREDITS.md`.
- Rigged guide: Quaternius Animated Human, CC0 (placeholder) — see `frontend/public/models/guides/CREDITS.md`.

## Architecture

### Backend

- `app/main.py`: app factory, CORS, error handlers, lifespan HTTP client
- `app/core/config.py`: typed settings from `backend/.env`
- `app/core/ratelimit.py`: SlowAPI limiter
- `app/routers/health.py`: runtime mode and model status
- `app/routers/cities.py`: validated catalog response
- `app/routers/chat.py`: validation, SSE framing, disconnect handling, terminal event
- `app/services/catalog.py`: catalog load + schema/business validation
- `app/services/prompt_builder.py`: grounded system prompt per city/persona/language
- `app/services/openrouter.py`: OpenRouter streaming adapter
- `app/services/chat_service.py`: history trimming and upstream message assembly
- `app/data/cities.json`: canonical city, persona, facts, sources, and locale strings

The browser never receives the OpenRouter key. The backend builds the system prompt, caps output and history, strips unsupported history roles, and normalizes upstream failures.

### Frontend

- `src/App.tsx`: page composition, search/chat orchestration, lazy chat drawer, `/experience/:cityId` overlay
- `src/components/experience/`: 360° scene, guide model with procedural fallback, in-scene VR panel, HUD, canvas-texture Arabic labels
- `src/data/experiences.ts`: published panorama/model manifest and availability helpers
- `src/hooks/useExperienceRoute.ts`: lightweight shareable route with back/forward support
- `src/hooks/useSpeechRecognition.ts`, `useSpeechSynthesis.ts`: browser voice I/O and chunked speech
- `src/components/Hero.tsx`, `HowItWorks.tsx`, `GuideLauncher.tsx`, `FeaturedCities.tsx`, `AllDestinations.tsx`, `Logo.tsx`, `Wordmark.tsx`, `Footer.tsx`, `Header.tsx`: landing and guide-panel experience
- `src/components/Masonry.jsx`, `Lanyard.jsx`: React Bits registry components with local TypeScript declarations and CSS; `components.json` configures the shadcn registry
- `src/components/MapCanvas.tsx`: supplied SVG map, projected markers, portrait guides, mobile layout, dev calibration
- `src/components/CitySearch.tsx`: accessible command dialog with localized aliases
- `src/components/chat/`: drawer/sheet, character stage, message bubbles, composer, suggestions
- `src/hooks/useChat.ts`: streaming lifecycle, stop/retry, history persistence
- `src/hooks/useCatalog.ts`, `useHealth.ts`: API state
- `src/lib/sse.ts`, `api.ts`, `storage.ts`: SSE parser, typed client, versioned local history
- `src/i18n/strings.ts` and providers: EN / FR / AR / Darija, RTL, persisted language and theme
- `src/data/cities.ts`: map projection and portrait visual positions
- `src/data/characters.ts`: supplied portrait manifest

Chat history is local to the browser, capped at 40 messages / 12,000 characters, and stored under versioned `halqa.history.v1.*` keys. Corrupt or oversized history is discarded safely.

## Map calibration

The supplied `map-maroc.svg` uses a 600 × 600 viewBox. City coordinates are projected with:

```text
x = 627.31 + 36.19 * lng
y = 1345.30 - 36.75 * lat
```

Marker percentages are `x / 6` and `y / 6`. Portrait guides use separate visual feet so the illustrations do not cover the cities they point to. Desktop and mobile use different visual positions; adjust `PORTRAIT_VISUAL_FEET` and `PORTRAIT_MOBILE_FEET` in `frontend/src/data/cities.ts`.

To tune marker positions during development, open:

```text
http://127.0.0.1:5173/?calibrate=1
```

The calibration panel reports projected coordinates. Update the projection constants only if the map artwork changes. Arabic RTL must not mirror the map geography.

## Adding a city

1. Add a complete entry to `backend/app/data/cities.json` with `id`, `kind`, `region`, `lat`, `lng`, localized `names`, `tagline`, `greetings`, `suggestions`, `facts`, and sources. Set `knowledge_status` honestly (`curated_verified`, `curated`, or `unverified`).
2. Update the backend count guard in `backend/app/services/catalog.py` (`EXPECTED_CITY_COUNT`) and the catalog tests if the total changes. The API and frontend catalog are otherwise data-driven.
3. If the city should have an illustrated guide, add portrait assets under `frontend/public/characters/`, register the ID in `frontend/src/data/characters.ts`, set `portrait: true` in `cities.json`, and update the backend expected-portrait set.
4. Add search aliases (Arabic/French/Darija spellings) in `frontend/src/lib/search.ts`.
5. Update user-facing counts such as “25 destinations” in `frontend/src/i18n/strings.ts` and copy tests if the total changes.
6. Add tests for new catalog facts and any new localization, then run backend and frontend checks.

## Assets and attribution

- Map: `map-maroc.svg` supplied with the project; SVG metadata credits **vector.ma**. HALQA preserves the supplied geometry and treats the map as illustrative travel context.
- 360° panorama: Poly Haven **Stone Alley 02**, CC0 1.0, downscaled to 4096 × 2048 for the web. Credits: `frontend/public/panoramas/rabat/CREDITS.md`.
- 3D guide model: temporary Quaternius **Animated Human** placeholder via the `codepawl/quaternius-glb` distribution, CC0 1.0. It will be swapped for the final humanoid. Credits: `frontend/public/models/guides/CREDITS.md`.
- Brand: the HALQA lockup and app icon live in `frontend/public/logo/`; the transparent head used by the fixed launcher lives in `frontend/public/characters/head.*`.
- Characters: the supplied artwork was moved into `frontend/public/characters/` for runtime use. The five guide identities are fictional.
- Main guide artwork `halqa-guide.svg` / `.png` was not supplied. The UI intentionally uses a geometric zellij emblem until a transparent portrait is dropped into `frontend/public/characters/` and `hasArtwork` is enabled in `frontend/src/data/characters.ts`.
- Fonts: Fraunces, Plus Jakarta Sans, and Amiri via Fontsource packages.
- UI primitives: shadcn-style components implemented locally with Radix UI + Tailwind (Dialog, Tooltip, Command via `cmdk`, Button). `lucide-react` supplies interface icons.
- Motion effects: the Aceternity-style text reveal, React Bits-style magnetic button, and 21st.dev-style tooltip remain local implementations. `Masonry` and `Lanyard` are React Bits registry components installed through shadcn and adapted locally (custom city tiles, five-portrait lanyard selector); `three` supports the lanyard. `motion` remains the animation dependency for Radix-style transitions.

## Verification status

Last recorded run on this machine:

- Backend: `pytest` 30 passed; `ruff check .` clean
- Frontend: `npm run typecheck` clean; `npm run lint` clean
- Vitest: 55 passed across 10 files
- Production build: passed (main client 657.82 kB / 216.59 kB gzip; lazy `ChatDrawer` 188.60 kB / 57.13 kB gzip; lazy `Experience` 1,191.31 kB / 321.82 kB gzip)
- Playwright: full suite last recorded 10 passed (landing, language/theme persistence, Arabic RTL, command search, streamed chat, mobile overflow, immersive route/welcome/answer/unavailable city); the landing smoke test was re-run after the landing refresh (1 passed). The streamed-chat case depends on the local LLM mode.
- Live backend: `/api/health` reported `mode: live`, and a real `POST /api/chat?stream=true` produced multiple `token` events followed by `done` with the configured OpenRouter model
- Visual QA screenshots generated at 360, 390, 768, 1024, and 1440 px, plus chat, RTL, and dark mode

The production build prints a >500 kB chunk warning now that the WebXR scene is included. It is not a failure; the chat drawer and experience are already lazy-loaded. The experience chunk remains large because three.js and the XR stack are heavy.

## Deployment (frontend and backend separately)

The frontend (Vercel static build) and backend are deployed independently. The FastAPI backend can run as a Vercel FastAPI function (SSE streaming is supported) or on a long-running Python host such as Render, Railway, Fly.io, or a VPS.

### Backend

- Root directory: `backend` (or use the included `render.yaml` Blueprint from the repo root).
- On a long-running host: build command `pip install -r requirements.txt`; start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT` (also in `backend/Procfile`).
- On Vercel: choose Root Directory `backend` and Framework Preset `FastAPI`. No custom install or build command is needed; Vercel installs dependencies from `backend/pyproject.toml` (falling back to `requirements.txt`), so both files must list the same packages. Set the environment variables below in Vercel Project Settings; a local `backend/.env` is gitignored and is not deployed.
- `backend/vercel.json` sets `maxDuration: 60` for the `app/main.py` function so streamed answers have time to finish.
- Health check: `/api/health`
- Python 3.11+.

Required production environment variables:

| Variable | Value |
| --- | --- |
| `OPENROUTER_API_KEY` | Your server-side OpenRouter key (never exposed to the frontend) |
| `OPENROUTER_MODEL` | Exact available model ID from OpenRouter |
| `MOCK_LLM` | `false` |
| `APP_URL` | Your deployed frontend URL, e.g. `https://halqa-ai-one.vercel.app` |
| `ALLOWED_ORIGINS` | Comma-separated frontend origins, e.g. `https://halqa-ai-one.vercel.app` |
| `ALLOWED_ORIGIN_REGEX` | Optional, for preview deployments: `https://halqa-ai-one-[a-z0-9-]+\.vercel\.app` |
| `TRUST_PROXY_HEADERS` | `true` when behind the host's trusted reverse proxy (Render/Railway/Fly/VPS), so rate limits key real client IPs |

Origins in `ALLOWED_ORIGINS` are trimmed and trailing slashes are ignored. For custom domains, add the exact origin (no path) to `ALLOWED_ORIGINS` and set `APP_URL` to it. CORS is restricted to these origins with credentials disabled.

### Frontend (Vercel)

- Root directory: `frontend`; framework preset: Vite; build command: `npm run build`; output directory: `dist`.
- `frontend/vercel.json` rewrites client-side routes such as `/experience/rabat` to `/index.html`; static files in `public/` (including `/360/*.jpg`) still take precedence.
- Set `VITE_API_BASE_URL` in Vercel Project Settings → Environment Variables for Production (and Preview if desired), then redeploy. Vite inlines this value at build time, so changing it requires a new build. Use just the backend origin; the frontend adds `/api` in code:

```dotenv
VITE_API_BASE_URL=https://your-backend.onrender.com
```

If `VITE_API_BASE_URL` is omitted the client requests same-origin `/api`, which only works with the local Vite proxy or a reverse proxy on the frontend domain.

### Deployment checklist

1. Deploy the backend and confirm `GET https://<backend-host>/api/health` returns `{"status":"ok",...}` with `mode: "live"`.
2. Ensure `ALLOWED_ORIGINS` on the backend includes `https://halqa-ai-one.vercel.app` (your exact Vercel domain) and any preview regex.
3. Set `VITE_API_BASE_URL` on Vercel, redeploy the frontend, and verify the browser console shows no CORS errors and `/experience/rabat` loads directly instead of 404.
4. Test a streamed chat question and the 360° scene from the production URL.

## Deployment limitations

- Rate limiting is in-memory per process. Use a shared limiter (Redis) for multi-instance deployments.
- No user accounts, server-side conversation storage, or analytics are included.
- Mock mode is for local demos, not production answers.
- Live OpenRouter behavior was verified with the configured model once; response quality, availability, and cost still depend on the exact model chosen for production.
- History lives in browser storage and is not synced across devices.
- The project has no database; city knowledge is curated in `cities.json` and is not a live source of prices, weather, hours, or schedules.
- Production hosting must allow SSE (disable proxy buffering), set `ALLOWED_ORIGINS`, use HTTPS, and keep `TRUST_PROXY_HEADERS` off unless a trusted proxy sets `X-Forwarded-For`.
- External LLM output can be wrong. Keep the AI disclosure visible and verify practical or safety-critical guidance.

## Known gaps

- Live OpenRouter streaming works with the configured free model; model-specific quality, latency, and availability remain dependent on the selected model.
- `halqa-guide` artwork is missing by design; the fallback is intentional.
- The immersive guide uses a temporary CC0 placeholder GLB. The final humanoid model, its animation set, and its exact in-scene pose/placement are still being prepared and will replace the current one.
- Welcome and topic prompts are localized UI copy. Submitted questions use the same place lookup as the chat drawer.
- WebXR headset sessions cannot be exercised on this development machine; only the flat 360° scene, device fallbacks, and browser voice APIs were tested here.
- Some of the 25 non-featured city knowledge entries are marked `curated` or `unverified`; the five featured cities use verified official sources with verification dates.
- Playwright browser downloads may need the `HALQA_CHROME` override on machines with a version mismatch.

## Manual QA helpers

`frontend/scripts/visual-qa.mjs` writes ignored screenshots to `frontend/screenshots/`, including headline viewports, chat idle/answer, Arabic RTL, and dark mode. It also fails on browser console/page errors. The app exposes the calibration panel only in development with `?calibrate=1`.

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 ELMACHHOUNE.

Third-party artwork, fonts, and libraries keep their original terms; see the asset notes above before redistributing them.
