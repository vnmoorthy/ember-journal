# Ember

An AI journaling companion that remembers your inner life (persisted in HydraDB) and
reflects back the patterns you can't see. React + Vite client, Express API.

## Design System
Always read [DESIGN.md](DESIGN.md) before making any visual or UI change. Font choices,
colors, spacing, radii, and the aesthetic direction are defined there. The short version:

- **Aesthetic:** editorial-warm — a calm, premium private notebook.
- **Type:** Fraunces (serif) for everything *authored* (wordmark, journal entries, Ember's
  reflections, the composer). Instrument Sans for all UI chrome. Never Inter/Roboto/Space Grotesk.
- **Color:** warm ivory paper + a single restrained **clay** accent (`#bf5836`). Muted slate
  for the HydraDB/memory layer. Color is rare and meaningful.
- **Motion:** subtle rise/fade, soft hover lifts, no bounce. Honor `prefers-reduced-motion`.

Do not deviate without explicit user approval.

## Architecture
- `src/engine/` — deterministic journal engine (pure; no I/O). The LLM never decides outcomes.
- `src/memory/` — local structured store (UI source of truth).
- `src/hydra/` + `server/hydra.ts` — HydraDB v2: ingest (persist) + query (semantic recall).
- `server/reflect.ts` — optional LLM voice (Anthropic / Nebius); falls back to the deterministic skeleton.

## Commands
- `npm run dev` — client :5173 + API :8787
- `npm run typecheck` · `npm run test:smoke` · `npm run build`
- `npm run hydra:check` — prove the live HydraDB integration
