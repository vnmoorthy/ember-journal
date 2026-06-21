# fix_plan.md — Ralph backlog (Ember)

> One item per loop, highest priority first. Check the box and add a one-line note when
> done. Verify with `npm run typecheck` && `npm run test:smoke` && `npm run build` before
> checking anything off.

## ✅ Done (foundation)
- [x] Ember pivot: journaling companion that remembers — entries + derived patterns.
- [x] Deterministic engine (`journal.ts`): reflect, ingestEntry, retrieveFor, moodOf, selfModel.
- [x] Local structured store + pre-seeded prior month.
- [x] HydraDB v2 integration: ingest (`/context/ingest`) + semantic recall (`/query`); proven live (`npm run hydra:check`).
- [x] Reflection voice (`server/reflect.ts`): deterministic skeleton + optional Anthropic/Nebius, safe fallback.
- [x] Editorial-warm design system (DESIGN.md): Fraunces + Instrument Sans, clay accent, warm paper.
- [x] Headline beat verified in-browser: Memory ON ⇒ HydraDB-recalled reflection; OFF ⇒ generic.
- [x] Smoke test (16 assertions), `prefers-reduced-motion`, responsive layout.
- [x] `npm run build` green; production bundle emits to `dist/`.

## ⚡ priority — small, safe polish (good Ralph tasks)
- [x] P0 — Extended `scripts/smoke.ts`: `moodOf` bright/okay + empty→flat, `entriesOf` sorted. 19/19 green.
- [x] P0 — Accessibility: `aria-label` on the composer textarea; accessible names on the toggle (+`aria-label`) and Reflect button.
- [x] P1 — Added `npm run verify` (typecheck → smoke → build); AGENT.md "definition of done" points at it.
- [x] P1 — Added `data-testid` to composer input, Reflect button, memory toggle, reflection block.

> Note: these were completed directly (not via the autonomous `./ralph.sh` loop) — the headless
> `claude -p` CLI returns 401 in this environment (stale OAuth token; needs `claude login`).

## 🎚 later
- [ ] P2 — Wire the LLM voice on by default when a key is present; tune the reflection prompt.
- [ ] P2 — A "previous reflections" view; a shareable "what Ember noticed" card.
