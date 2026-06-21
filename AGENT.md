# AGENT.md — development guide for AI coding agents

> Read this first. It is the contract for working on **Ember**.
> (Equivalent to CLAUDE.md, but tool-agnostic so any coding agent can use it.)

## What this project is

**Ember** is an AI journaling companion that **remembers your inner life**. You write a
nightly entry; every entry persists in **HydraDB** (the mandated memory layer); and Ember
reflects back the patterns you can't see — recurring themes, the people who matter, the
open threads you keep putting off. The headline beat: with **Memory ON**, Ember connects
tonight to weeks of your past; flip **Memory OFF** and it answers as a kind stranger, while
the records stay untouched in the panel. Built for the "Agents You Love" hackathon.

## The one rule that must never break

**The LLM never decides outcomes.** Which memories Ember recalls and the reflection's
factual content are computed deterministically (`src/engine/journal.ts` + HydraDB's
`/query`). The LLM (`server/reflect.ts`) only *re-voices* the deterministic skeleton into
warm prose, and falls back to that skeleton on any failure. This is why the on-stage
memory payoff can never misfire. Do not move recall or fact-selection into the LLM.

## Architecture (where things live)

- `src/engine/` — the deterministic core (no React, no I/O).
  - `types.ts` — domain types (`MemoryFact`, `Reflection`, `Recalled`, `SelfModel`).
  - `seed.ts` — the pre-seeded "prior month" of entries + Ember's derived model.
  - `journal.ts` — **the brain**: `reflect(facts, text, memoryEnabled)`,
    `ingestEntry(facts, text, date)`, `retrieveFor`, `moodOf`, `selfModel`, `entriesOf`.
  - `companion.ts` — client wrapper that POSTs the skeleton to `/api/reflect`, falls back.
- `src/memory/` — the structured local store (UI source of truth, always available).
  - `local.ts` — localStorage `MemoryStore`; `index.ts` exposes `createStore()`.
- `src/hydra/client.ts` — HydraDB browser client: `hydraStatus()`, `hydraIngest()`, `hydraRecall()`.
- `src/components/` — React UI (TopBar, Feed, Composer, MemoryLedger).
- `src/App.tsx` — orchestrates state, local persistence, HydraDB ingest + recall, the narrator.
- `server/` — Express. `hydra.ts` (HydraDB v2 ingest/query proxy), `reflect.ts` (LLM voice), `index.ts`.

## Invariants (do not regress these)

1. The app must run with **no `.env` and no network** — local store + deterministic
   reflection. HydraDB and an LLM key only *upgrade* it (persistence + semantic recall + prose).
2. `reflect()` and `ingestEntry()` in `journal.ts` are **pure**: facts in, facts/strings out,
   no I/O. Persistence happens in `App.tsx` (local store + best-effort HydraDB).
3. A memory fact is addressed by its `key`; writes **upsert** by key.
4. The memory **toggle** changes only what the engine may *read* this turn — it never
   deletes records. (Memory OFF = recall is skipped; the ledger still shows the records.)
5. **Honor [DESIGN.md](DESIGN.md).** Editorial-warm: Fraunces (serif) for authored text,
   Instrument Sans for UI, one restrained clay accent, warm ivory paper. Never Inter/Roboto.

## Commands

- `npm run dev` — Vite (5173) + Express (8787), proxied. Use this to develop.
- `npm run typecheck` — `tsc --noEmit`. Must pass before marking work done.
- `npm run test:smoke` — engine-level assertions guarding the headline memory beat. Must pass.
- `npm run build` — typecheck + production bundle into `dist/`. Must pass.
- `npm run hydra:check` — prove the live HydraDB integration (needs `.env`).

## Definition of done for any task

Run `npm run verify` (typecheck → smoke → build) and it must pass, the dev app still boots,
and the change preserves all invariants above. Update `fix_plan.md` (check the item off) in
the same change.
