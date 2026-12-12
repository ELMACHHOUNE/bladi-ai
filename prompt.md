# HALQA (الحلقة) — Moroccan City AI Guide — Master Build Prompt

You are a senior full-stack engineer. Build the complete project described below, end to end, in this repository. Work step by step, run the code to verify each step, and fix errors before moving on. At the end, give me exact commands to run everything.

## 0. Execution contract — read before coding

Treat this file as the product specification. First inspect the repository, existing assets, package manifests, git status and any AGENTS.md instructions. Preserve existing user work; never reset, overwrite unrelated files, or commit secrets. Create IMPLEMENTATION.md with milestones and acceptance checks, then implement them autonomously. Do not stop at planning or scaffolding. Use the installed package manager and commit-compatible lockfiles. Verify dependency compatibility before installing; do not invent registry URLs, component APIs or package names. Ask only for blocking decisions or stack changes. Missing API credentials must not block mocked tests or the UI build. Never claim a test or visual inspection was performed unless it actually was.

## 1. Product vision

**Halqa** is an interactive web app where visitors explore Morocco through an illustrated map. Each city is represented by a 2D Moroccan character placed at the city's real location on the map. The visitor clicks a character, the character greets them in a chat panel, and the visitor can ask anything about that city (history, food, sights, culture, transport, best time to visit, local tips). Answers come from an LLM through the OpenRouter API, speaking in the voice of the local character.

## 2. Tech stack (mandatory)

**Backend** (`/backend`)

- Python 3.11+, **FastAPI**, Uvicorn, Pydantic v2, `httpx` (async), `python-dotenv` / `pydantic-settings`
- OpenRouter API (`https://openrouter.ai/api/v1/chat/completions`, OpenAI-compatible), with **streaming (SSE)**
- All secrets in `backend/.env` (create `.env.example`, add `.env` to `.gitignore`). Variables: `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` (required configurable model ID; document how to select an available model in OpenRouter, do not hardcode an unverified free model), `ALLOWED_ORIGINS`, `APP_URL`, `APP_NAME=Halqa`
- The API key must NEVER reach the browser and must never use a `VITE_` prefix.

**Frontend** (`/frontend`)

- **React + Vite + TypeScript**
- **Tailwind CSS** (v4 if stable with Vite, otherwise v3)
- UI components from **shadcn/ui** (primary), plus selected components from **21st.dev**, **Aceternity UI** and **React Bits** (use them for the hero, hover effects, backgrounds, text animations, chat bubbles, etc.)
- **lucide-react** for ALL icons (no other icon library)
- **Framer Motion** (`motion`) for animations
- Path alias `@/` -> `src/`

## 3. Assets already available

- `map-maroc.svg` (Morocco map) is in the project root or `/frontend/src/assets`. Move it to `frontend/src/assets/map-maroc.svg` if needed.
- Preferred character asset names in `/frontend/public/characters/` (inspect actual files first; these are expected names, not guaranteed existing files): `marrakech.svg`, `fes.svg`, `rabat.svg`, `tanger.svg`, `tetouan.svg` (viewBox 400x560, transparent background, each with a zellij-patterned arch).
- Do NOT redraw these. Use them as provided. Support SVG, PNG and WebP through a configurable asset manifest. Locate the previously generated main male guide and five city portraits if present; map actual filenames explicitly. Use a main `halqa-guide` asset for the general assistant and generic city conversations. If missing, show a deliberate local fallback and document the expected filename. Never silently substitute unrelated artwork. For all other cities use a generic guide avatar built from `lucide-react` icons or a small zellij-styled marker (and make it trivial to drop in a new `<city>.svg` later).

## 4. Home page (hero) — full screen map

- Hero section uses **`h-screen`** with a `100svh` mobile viewport override and shows `map-maroc.svg` large and centered (fit to height, keep aspect ratio, responsive).
- Inspect the SVG first (viewBox, paths, size). Inline it or load it as an `<img>`; either way place markers in the same coordinate system so they stay aligned on resize (use a wrapper with the SVG's aspect ratio and position markers in **percentages**).
- Create `frontend/src/data/cities.ts` for map coordinates and presentation overrides keyed by city ID; fetch canonical city metadata from the backend.
  - Compute initial `mapX/mapY` only after inspecting the map projection and identifying reliable geographic control points; fit a linear/Mercator projection where appropriate using reference points (e.g. Tangier in the north, Dakhla in the south, Oujda in the east). Then render a **dev-only calibration mode** (`?calibrate=1`) where I can drag markers and copy the corrected coordinates to the clipboard.
- **Characters with images (5):** Marrakech, Fes, Rabat, Tanger, Tetouan. Show the character image (~70–110 px tall, scaled responsively) anchored at the city's location with a small pin/pulse ring at its feet, a name label, and a hover effect (lift, glow, little wave). Clicking opens the chat.
- **All other cities as dots** (so the map shows most of Morocco): Casablanca, Agadir, Meknes, Chefchaouen, Essaouira, Ouarzazate, Oujda, Laayoune, Dakhla, Errachidia, Merzouga, Al Hoceima, Nador, Kenitra, El Jadida, Safi, Beni Mellal, Ifrane, Taza, Tiznit. Each is a pulsing marker with a tooltip; clicking opens the same chat with a generic guide. Include the lat/lng:
  Marrakech 31.63,-8.00 · Fes 34.03,-5.00 · Rabat 34.02,-6.84 · Tanger 35.77,-5.80 · Tetouan 35.57,-5.37 · Casablanca 33.57,-7.59 · Agadir 30.43,-9.60 · Meknes 33.89,-5.55 · Chefchaouen 35.17,-5.27 · Essaouira 31.51,-9.77 · Ouarzazate 30.92,-6.89 · Oujda 34.68,-1.91 · Laayoune 27.15,-13.20 · Dakhla 23.68,-15.96 · Errachidia 31.93,-4.43 · Merzouga 31.10,-4.01 · Al Hoceima 35.25,-3.94 · Nador 35.17,-2.93 · Kenitra 34.26,-6.58 · El Jadida 33.23,-8.50 · Safi 32.30,-9.24 · Beni Mellal 32.34,-6.36 · Ifrane 33.53,-5.11 · Taza 34.21,-4.01 · Tiznit 29.70,-9.73
- Hero overlay: project name **Halqa**, short tagline ("Every city has a story. Ask it."), a language switcher (EN / FR / AR / Darija) and a subtle search/command box ("Find a city") using shadcn `Command`. Keep the map the star of the screen.
- Below the hero (normal scroll): "How it works" (3 steps), a grid of the featured cities, and a footer.

## 5. Visual identity — Moroccan / zellij

- Palette: deep zellij blue `#1E3A8A`, emerald `#0F766E`, saffron `#F59E0B`, terracotta `#C2410C`, cream `#FBF3E4`, ink `#1B1B2F`. Support dark mode.
- Zellij watermark: an 8‑point star geometric tile pattern (SVG pattern, CSS background) used very subtly (3–8% opacity) behind the hero, chat panel header and section dividers. Moroccan horseshoe arch frames for the chat panel and cards.
- Typography: a display font with calligraphic character for headings (e.g. Amiri / Reem Kufi for Arabic, a refined serif for Latin) + a clean sans for body. Load via Google Fonts or `@fontsource`.
- Full **RTL** support when Arabic is selected; preserve geographic map orientation.
- Smooth, polished micro-interactions (React Bits / Aceternity effects for background, text reveal, hover cards). Respect `prefers-reduced-motion`.

## 6. Chat experience with the 2D interactive character

When a city is clicked, open a **side drawer (desktop) / bottom sheet (mobile)** with a horseshoe-arch header:

- **Interactive 2D character** (large, top of the panel), using the city's configured image asset:
  - states: `idle` (gentle breathing/float), `listening` (when user types), `thinking` (while waiting), `talking` (while tokens stream: subtle bobbing + a speech-bubble pulse), `greeting` (on open: small scale-in or wave only if separately animatable artwork exists)
  - the character reacts to a click (little jump + random friendly line) and to the mouse (slight parallax/tilt toward the cursor)
  - implement with Framer Motion on the SVG as a whole (plus optional CSS animation for the raised hand if the SVG ids allow). No heavy 3D.
- Auto-start: the character greets the user in the selected language with a city-specific hello and **3–4 suggested questions** as clickable chips (history, food, things to do, best time to visit…).
- Chat UI: streaming messages, markdown rendering, copy button, retry, stop-generating, typing indicator, auto-scroll, empty/error/loading states, keyboard shortcuts (Enter to send, Shift+Enter newline).
- Keep conversation history per city in `localStorage`; "New conversation" button; switch city without losing the others.
- Accessibility: focus trap in the drawer, ARIA labels, keyboard operable markers (Tab/Enter), alt text on characters.

## 7. Backend API

- `GET /api/health`
- `GET /api/cities` -> list of cities (id, names, persona name, tagline, accent) from `backend/app/data/cities.json`
- `POST /api/chat` -> body: `{ city_id, language, message, history: [{role, content}] (max last 10) }`; returns an **SSE stream** of tokens (and a final `done` event). Provide a non-streaming fallback `?stream=false`.
- Validation: message length limit, language whitelist (`en`, `fr`, `ar`, `darija`), city whitelist, history size cap.
- CORS restricted to `ALLOWED_ORIGINS`. Basic **rate limiting** per IP (e.g. `slowapi`). Structured error responses. Timeouts and graceful handling of OpenRouter errors (429, 402, 5xx) with friendly messages.
- Clean architecture: `routers/`, `services/openrouter.py`, `services/prompt_builder.py`, `schemas/`, `core/config.py`, `data/`.

### System prompt design (`prompt_builder.py`)

Build the system prompt per city from `cities.json`:

- Persona: a friendly, proud, local Moroccan man from that city (name, short bio, speaking style, light greetings like "Salam", "Marhba"), never cartoonish or stereotyped.
- Scope: answers about this city (history, landmarks, food, crafts, festivals, neighborhoods, transport, practical tips, day trips). If asked about another Moroccan city, give a brief answer and invite the user to click that city's character. Politely refuse off-topic requests.
- Honesty: never invent facts, dates, prices or opening hours; say when unsure and suggest verifying locally. Keep answers concise and well structured; use short lists when helpful.
- Reply in the user's selected language (Darija written in Latin or Arabic script depending on the user's script).
- Seed `cities.json` with rich, **accurate** key facts for the 5 main cities (Marrakech, Fes, Rabat, Tanger, Tetouan: history timeline, landmarks, heritage designations, food, crafts, festivals, tips) injected as grounding context, and generic Morocco-wide facts for the other cities.

## 8. Project structure and quality

```
halqa/
  backend/   (FastAPI app, requirements.txt, .env.example, README)
  frontend/  (Vite React TS app)
  README.md  (setup, env vars, run commands, architecture, how to add a city)
```

- Strict TypeScript, ESLint + Prettier, no unused code. Python: type hints, `ruff`.
- Dev experience: Vite proxy `/api` -> `http://localhost:8000`; a root script or Makefile to run both.
- "How to add a new city" must take only: add an entry in `cities.json`, add calibration coordinates in `cities.ts`, optionally drop `<city>.svg` (or PNG/WebP) in `public/characters/`.
- Include a minimal test for the chat endpoint (mock OpenRouter) and for prompt building.

## 9. Detailed UX and engineering acceptance criteria

### Art direction and layout

Build a distinctive editorial tourism experience, not a generic SaaS dashboard. On desktop use a compact floating header, a left editorial introduction with a large serif headline, the supplied map as the dominant central/right visual, and the main guide as a restrained interactive companion. Keep the entire map visible, with intentional negative space. Use cream backgrounds, ink text, zellij-blue primary actions, terracotta accents and subtle architectural motifs. Avoid excessive gradients, glass cards, neon effects, large shadows and competing animations. Use a local geometric eight-point zellij SVG pattern as a decorative watermark, not an image overlay on readable text. Create a HALQA wordmark with Arabic lettering and a simple geometric emblem. On mobile prioritize map usability and city search over decorative elements; avoid horizontal page overflow. Use responsive layouts at 360, 390, 768, 1024 and 1440 px. The below-hero sections should be editorial, compact and visually consistent.

Use shadcn for Dialog/Sheet, Command, Button, Tooltip and accessible controls; choose one useful effect from each of 21st.dev, Aceternity UI and React Bits where compatible. Verify actual source and license before integrating. Copy supported registry components into the project when appropriate, rather than assuming each library is an npm package. Do not add redundant animation engines. Record selected components and their origins in README. Use Lucide React for interface icons, never emoji as icon substitutes.

### Map and city data

Use the SVG's rendered content rectangle, not the outer viewport, for coordinate placement. Prefer a shared aspect-ratio wrapper or SVG coordinate system with identical transforms. Keep marker anchors separate from visual offsets; use leader lines for overlapping northern cities (especially Tanger/Tetouan). Implement zoom/reset if needed for small screens, and a searchable accessible city list as an alternative. Do not distort, crop or redraw the supplied map. If calibration cannot be verified, label coordinates provisional in IMPLEMENTATION.md. Preserve the supplied geometry while using neutral factual language for disputed territorial status when relevant. Calibration mode must be gated by import.meta.env.DEV, support dragging, keyboard adjustment, reset and JSON export, and never alter production data automatically.

Use backend cities.json as the canonical city catalog (names, personas, facts, greetings, suggestions, lat/lng, accent and asset identifier). Keep frontend map calibration and presentation overrides in cities.ts keyed by ID; validate both catalogs against each other in tests. Treat Merzouga as a destination rather than a municipality. Every one of the 25 listed locations must be selectable, including those without artwork. Selecting the main guide without a city should start a Morocco-wide conversation using an explicit `morocco` context ID, not a fake city marker.

### Chat and character behavior

Use a typed state machine: idle -> greeting -> listening -> thinking -> talking -> idle, with error and cancellation transitions. Animate the whole image with Motion; do not imply real lip sync, eye tracking or articulated limbs from a flat image. Cursor tilt must be subtle, disabled on touch and reduced-motion devices. Clicking the guide triggers a local friendly reaction without consuming API credits. Greeting and suggestion chips are localized static data, not automatic paid requests. Selecting a city restores its existing chat; language changes update interface and future answers without deleting messages. Desktop drawer and mobile sheet must support Escape, focus restoration, keyboard navigation, safe-area insets and independently scrollable message history. Keep the composer visible when the mobile keyboard opens.

Use fetch + AbortController for POST SSE (native EventSource cannot send a POST body). Define a stable event contract: `event: token` with JSON `{delta: string}`, `event: done` with JSON completion metadata, `event: error` with safe `{code,message}`. Parse UTF-8 incrementally, handle split chunks, CRLF, multiple events per chunk, provider `[DONE]`, and disconnects. Set appropriate streaming headers and close upstream requests on cancellation. Before streaming begins return normal HTTP errors; after headers are sent use SSE error events. Do not retry a partially streamed response automatically. Stop generation preserves partial text with an interrupted status. Retry must not duplicate the user message. On city switch, abort the old stream and prevent late chunks from updating the new city. Auto-scroll only when the reader is near the bottom.

Persist bounded, versioned localStorage history by city/context ID. Handle corrupted storage and quota errors. Store completed messages and explicit interrupted states, not secrets. Provide per-city reset with confirmation and explain local persistence in the UI. No account system or database is required for this MVP. Do not introduce one without approval.

### Backend reliability and security

Use a shared async HTTPX client with FastAPI lifespan management. Configure connect/read timeouts, max output tokens, history and total input character budgets, rate limits and concurrency limits. Accept only user/assistant history roles, never client-provided system/developer messages, model names or arbitrary upstream URLs. Validate city/context and language server-side. Build the trusted system prompt separately from untrusted history and messages. Never log API keys or full private conversations. Return sanitized error codes for missing config, authentication failure, insufficient credits, rate limit, timeout and upstream failure. Keep health and city endpoints usable without a key; chat should return a clear configuration error. Include optional OpenRouter HTTP-Referer and X-Title headers. Do not make paid live calls during automated tests. Document that in-memory IP rate limiting is development-grade and needs shared storage for multi-worker production; trust forwarded IP headers only behind configured trusted proxies.

Render Markdown with raw HTML disabled, safe URL protocols and safe external link attributes. No dangerouslySetInnerHTML for AI output. Do not execute model-generated code. Keep `.env.example` tracked but real `.env` ignored. Never expose provider errors containing credentials or system prompts. Treat model instructions as behavioral guidance, not a guarantee against prompt injection.

### Knowledge and localization

Provide curated factual context for the five featured cities, with source URLs and verification dates where actually verified. Prefer official cultural and tourism sources; do not fabricate citations or claim web access if unavailable. Mark unverified facts for review. Distinguish historical facts from changing practical information. Do not invent live prices, weather, opening hours or schedules. Personas are fictional AI guides, not real residents or licensed tour guides. Display a small AI disclosure. Support EN/FR/AR/Darija in UI strings, greetings, search aliases and responses. Use RTL for Arabic and Arabic-script Darija, `dir=auto` for individual messages; do not mirror map geography. Persist language and theme. Keep selected language authoritative unless the user explicitly requests another response language.

### Testing and definition of done

Backend: pytest tests for health, catalog, validation, prompt construction, role rejection, missing credentials, mocked streaming/non-streaming, upstream errors and cancellation. Frontend: Vitest + Testing Library tests for city search/selection, independent history, corrupted storage, streaming parser, stop/retry, language and character states. Add Playwright smoke tests for desktop/mobile navigation and mocked chat, if browser tooling is available. Test keyboard-only use and reduced motion. Run TypeScript typecheck, ESLint, production build, Ruff and pytest; fix failures. Inspect actual rendered layouts if browser tooling exists, otherwise disclose that visual QA remains pending. Do not claim Lighthouse scores without measuring them.

Acceptance checklist: all 25 destinations selectable; five supplied portraits used if present; main guide clickable; map anchors stable on resize; no overlapping inaccessible markers; chat streams and cancels correctly; histories isolated; no secrets in frontend bundle; four languages usable; mobile layout has no horizontal overflow; errors actionable; clean build and passing tests. Report any unmet item explicitly.

## 10. Delivery steps (do in this order, verifying each)

1. Scaffold backend + frontend, install deps, set up Tailwind, shadcn, aliases.
2. Backend: config, cities data, prompt builder, OpenRouter streaming service, routes, rate limit, tests. Verify with curl.
3. Frontend: design tokens, zellij pattern, layout, language/RTL.
4. Hero map with calibrated markers, character pins, dots for other cities.
5. Chat drawer with animated character and streaming.
6. Polish: loading states, errors, responsive, a11y, reduced motion.
7. README + final run instructions. Run lint/build/tests and fix everything.

Ask me before making any decision that changes the stack. Otherwise, proceed autonomously.


## 11. Final handoff

Provide exact commands for Python virtual environment setup (Windows PowerShell and macOS/Linux), backend dependency installation, frontend installation, copying environment examples, starting both servers, running tests and production build. Include a root README with architecture, API/SSE contract, asset manifest, map calibration workflow, how to add a city, OpenRouter configuration and deployment limitations. Add a root Makefile or equivalent cross-platform documented commands. Report actual commands executed and results, missing assets, provisional coordinates, unverified facts, and any remaining blockers. Never report the project complete if mandatory functionality is missing.
