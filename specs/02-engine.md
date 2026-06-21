# Spec 02 — Deterministic journal engine

## Contract
`src/engine/journal.ts` is pure and synchronous. No React, no I/O, no LLM.

- `reflect(facts, text, memoryEnabled): Reflection`
  - `memoryEnabled === false` ⇒ a generic, recall-free reflection (kind-stranger).
  - Otherwise: deterministically retrieve relevant memories (`retrieveFor`) and build the
    reflection skeleton (lead theme + running pattern + open thread + a gentle question).
- `ingestEntry(facts, text, dateISO, now): MemoryFact[]`
  - Stores tonight's entry, bumps matched theme counts, refreshes the mood fact. Pure.
- `retrieveFor(facts, text)` — keyword/theme matching over themes, people, open threads,
  mood, and past entries. The deterministic baseline; HydraDB's `/query` augments it at runtime.
- `moodOf`, `entriesOf`, `selfModel` — derived views for the UI and tests.

## Themes, people, threads
- Themes are matched from a small vocabulary (`THEME_DEFS`): work_stress, sunday_dread,
  running, sleep. Each has `words`, a ledger `label`, a prose `phrase`, and a `detail`.
- People + threads come from stored facts (e.g. `person.mara`, `thread.call_mara`).

## The deterministic-recall principle
The memories Ember surfaces are chosen by code, not the model, so the "drawing on" chips are
always accurate. The LLM only re-voices the skeleton. When extending: keep selection in the
engine; never let the model invent a fact or decide what is recalled.

## Adding a theme/pattern (recipe)
1. Add a `THEME_DEFS` entry (key, words, label, phrase, detail).
2. (Optional) seed prior entries/facts in `seed.ts` so it has history to recall.
3. Add a smoke assertion in `scripts/smoke.ts`. Keep `reflect`/`ingestEntry` pure.
