# BLADI architecture

This document explains how the BLADI prototype is put together. Setup commands, API examples, and operational limits live in the root [README](../README.md).

## System shape

```text
Browser (React + Vite)
  |  GET /api/health, /api/cities
  |  POST /api/chat?stream=true  (SSE)
  v
FastAPI backend
  |  validates request + catalog entry
  |  builds grounded system prompt
  v
LLM adapter
  |-- MockLLM (deterministic local stream)
  `-- OpenRouter (live SSE)
```

The backend is the only component that knows the OpenRouter key. The frontend contains no server secret and never renders raw model HTML: Markdown is parsed by `react-markdown` with a URL allowlist.

## Backend

### Request lifecycle

1. `app/routers/chat.py` validates message/history budgets and looks up the city or `morocco` context.
2. `app/services/chat_service.py` trims history, enforces roles, and assembles upstream messages.
3. `app/services/prompt_builder.py` builds the system prompt from curated city facts, persona, language and disclosure. `chat_service.py` attaches matching records to the user turn as untrusted evidence.
4. `app/services/openrouter.py` starts the upstream stream. A mock adapter provides the same interface for local tests.
5. The router converts token/done/error events to SSE frames and guarantees a terminal event unless the client disconnects.
6. The upstream session is closed in `finally`, even on cancellation or failure.

### Catalog

### Place retrieval

Each worker builds an in-memory index of named places at startup, excluding `access=no` and `access=private`. `places.py` matches normalized names, cuisines and category keywords in the latest question. City guides filter by `nearby_city` (nearest center within 15 km, not administrative boundaries). The Morocco guide recognizes catalog names and otherwise searches nationwide. Name matches and record completeness determine ranking; these are not ratings.

Both JSON and SSE paths send at most six candidates with OSM links. With search enabled, OpenRouter offers `openrouter:web_search` with Exa capped at three total results. The prompt asks the model to check local evidence first, cite sources and acknowledge gaps. This is model-directed, not a hard search gate. A provider outage is still an upstream error.

For refreshes, run `python app/data/export.py path/to/morocco.osm.pbf` from `backend/` in a separate environment with osmium 4.4 and shapely 2. City centers come from `cities.json`. Review `summary.json`, `places.json` and the derived `food.json`, `beaches.json`, `attractions.json` together. Only `places.json` is indexed. The exporter also produces optional `places.geojson` and `nearby_ids.json`. Run backend tests and restart workers after replacing the data.

### City catalog

`app/data/cities.json` is the single source of truth for:

- the 25 city entries and the `morocco` overview context
- names, taglines, greetings, and suggestions in EN/FR/AR/Darija
- personas and curated city facts
- source labels, URLs, verification dates, and knowledge status
- latitude/longitude and accent colours

`app/services/catalog.py` validates unique IDs, the expected city count, the five portrait IDs, and the required context at startup. Invalid data fails fast rather than producing a broken UI.

### Errors and safety

- Consistent `{ "error": { "code", "message", "retryable" } }` envelope.
- Pydantic rejects extra fields, blank messages, unsupported languages, and unknown context IDs.
- History is capped by count and characters; only `user` / `assistant` roles are accepted.
- The system prompt tells the model not to invent live prices, weather, hours, or schedules.
- Rate limiting is in-memory SlowAPI (`12/minute` by default) and is intentionally development-grade.
- `X-Forwarded-For` is only trusted when `TRUST_PROXY_HEADERS=true` behind a trusted proxy.
- CORS origins come from `ALLOWED_ORIGINS`; credentials are disabled.

## Frontend

### Rendering and state

- `App.tsx` owns selected city/context, search visibility, and the chat target.
- The chat drawer is lazy-loaded with `React.lazy`; opening a city mounts it with a key so per-city state resets cleanly.
- `useCatalog` and `useHealth` handle API loading/error state. The city catalog is fetched once and shared.
- `LanguageProvider` and `ThemeProvider` persist choices in local storage and set `dir`/`lang`. Arabic and Arabic-script Darija use RTL; the map geography is never mirrored.
- `MapCanvas` renders the supplied SVG geometry and overlays projected markers. Portrait guides use separate visual feet on mobile so labels stay readable; leader lines connect each illustration to its true anchor.
- `CitySearch` uses an accessible command dialog with localized city aliases.

### Landing composition

- `GuideLauncher` renders the fixed AI-head launcher and the slide-up guide panel. It uses the transparent head artwork and localized prompts; city conversations still mount the lazy `ChatDrawer`.
- `Header`, `Footer`, and the page shell use `Logo`/`Wordmark` with the shared brand assets under `frontend/public/logo/`.
- `FeaturedCities` uses the React Bits `Lanyard` for the five transparent portraits, lazy-loaded with `three`. A thumbnail strip selects the active portrait; the same data renders as a card grid when WebGL is unavailable.
- `AllDestinations` uses the React Bits `Masonry` with a custom `DestinationTile` render prop. Each tile is a button with `data-item-id`; search, active count, and loading/error/empty states run over the same catalog.
- `HowItWorks` now contains only the intro headline block; the circular how-it-works section was removed.

### Chat lifecycle

`useChat` is the state machine:

1. Append the user message and a streaming assistant placeholder.
2. Call `streamChat`, which parses SSE incrementally.
3. Append deltas to the placeholder and keep the latest partial text.
4. On `done`, mark the message complete; on `error`, mark it retryable.
5. If the stream closes without a terminal event, throw `stream_incomplete` and keep the partial answer.
6. Stop aborts the request but preserves what arrived. Retry removes the failed assistant turn and resends without duplicating the user message.
7. Persist up to 40 messages / 12,000 characters per `bladi.history.v1.*` key. Corrupt or oversized history is discarded.

### Immersive experience

`/experience/:cityId` is parsed by `useExperienceRoute` with `pushState`/`popstate`, so the scene is shareable and supports browser back/forward without adding a router. `App` lazy-loads the experience overlay and only resolves an entry when `src/data/experiences.ts` lists a committed panorama and model.

- Rendering: `ExperienceScene` mounts a react-three-fiber `Canvas` with an `XR` store, an `XROrigin`, the equirectangular panorama, the guide, and drag/touch look controls. A non-VR fallback keeps the same scene usable when WebXR is missing.
- Guide: `GuideAvatar` normalizes the GLB to ~1.8 m, grounds the feet, faces it toward the camera, and switches animation clips with the shared `CharacterState`. A procedural guide renders while loading or if the GLB fails. The bundled GLB is a temporary CC0 placeholder; replace it and its credits rather than describing it as final.
- Welcome and voice: on entry the localized `experience.welcome` copy is displayed, spoken through `speechSynthesis` when unmuted/browser-allowed, and then four localized topic prompts are offered. Prompt selection sends through the normal `useChat` / SSE path; prompts are UI copy, not model output.
- In-headset UI: `VRPanel` renders the welcome/last answer, topic prompts, mute, and exit as canvas-textured 3D controls (so Arabic shaping stays correct). The HTML HUD remains the primary interface outside VR and the accessibility fallback.
- Assets: panorama and model are CC0 demonstration assets with per-folder `CREDITS.md`; the panorama is never presented as a photograph of the city.

### Map projection

The supplied map uses a 600 × 600 viewBox. Positions are derived from:

```text
x = 627.31 + 36.19 * lng
y = 1345.30 - 36.75 * lat
left% = x / 6
top%  = y / 6
```

Desktop and mobile portrait feet live in `src/data/cities.ts`. `?calibrate=1` exposes a development-only panel for checking markers; it never changes production data.

### Accessibility and motion

- Map markers and results are real buttons with labels.
- Dialogs use Radix focus management; focus returns on close.
- Status changes have live regions; icons have text alternatives.
- Motion respects `prefers-reduced-motion`; there is no continuous decorative animation in the reading path.
- Touch targets and layouts are checked at 360, 390, 768, 1024, and 1440 px.

## Testing strategy

| Layer | Tool | Coverage |
| --- | --- | --- |
| Backend unit/API | pytest | catalog validation, request limits, upstream mapping, prompt grounding, SSE framing |
| Frontend unit | Vitest + Testing Library | SSE parsing, storage safety, map/catalog parity, chat state, composer |
| Browser | Playwright | landing, persistence, RTL, command search, streamed chat, mobile overflow, immersive route/welcome/scene fallbacks |
| Visual | Playwright screenshots | responsive pages, chat, RTL, dark mode, console errors |

Playwright runs against Vite's dev server and the mock backend. A real OpenRouter stream was also verified manually against the configured model.

## Deployment notes

- Serve the frontend from a static host and the API behind the same origin or an allowed CORS origin.
- On Vercel, `frontend/vercel.json` rewrites client-side routes to `/index.html`; set `VITE_API_BASE_URL` in Vercel for the separate backend before building.
- The backend also runs on Vercel as a FastAPI function (`backend/vercel.json`, dependencies from `pyproject.toml`); configure its environment variables in the Vercel project, not via a committed `.env`.
- Backend CORS reads `ALLOWED_ORIGINS` (comma-separated, trailing slashes ignored) and optional `ALLOWED_ORIGIN_REGEX` for preview deployments.
- Disable proxy buffering for `/api/chat` so SSE tokens arrive immediately.
- Replace in-memory rate limiting with a shared store before horizontal scaling.
- Keep `.env` out of the image/repository; inject `OPENROUTER_API_KEY` at runtime.
- Add authentication and server-side conversation storage before treating this as a multi-user product.
- The app has no database and does not provide live prices, weather, opening hours, or bookings.
