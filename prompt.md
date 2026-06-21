# Ralph loop prompt — Ember

You are an autonomous coding agent working one iteration of a loop. Do exactly ONE unit
of work this pass, verify it, and stop. Another loop will pick up the next item.

## Orient (use sub-agents for searches to preserve your context window)
1. Study `AGENT.md` — the architecture and the invariants you must not break.
2. Study `specs/` — the specifications for the memory layer, engine, narrator, and UI.
3. Study `fix_plan.md` — the backlog and current progress.

## Pick exactly one task
- Choose the highest-priority **unchecked** item in `fix_plan.md` (P0 before P1 before P2…).
- Do ONE task only. Do not batch multiple items. Do not start a second task.

## Before you implement
- Do NOT assume code exists or doesn't — verify by searching the repo first.
- Dispatch repo searches to sub-agents so your main context stays clean.
- Re-read the relevant spec section and the files you will touch.

## Implement
- Make the smallest change that fully satisfies the task.
- Honor every invariant in `AGENT.md` — especially: the LLM never decides outcomes
  (recall + fact-selection stay in the engine); `reflect()` and `ingestEntry()` stay pure;
  the app must run with no `.env` and no network; the memory toggle never deletes records;
  honor DESIGN.md (Fraunces + Instrument Sans, clay accent, never Inter).
- Match the surrounding code style and the candlelit aesthetic.

## Verify (required before finishing)
- Run `npm run typecheck` — must pass.
- Run `npm run build` — must pass.
- If the task touches behavior, confirm the dev app still boots and the headline
  Memory ON/OFF beat still works.

## Close the loop
- Check the item off in `fix_plan.md` with a one-line note on what changed.
- Write a one-paragraph summary of the change.
- If and only if `fix_plan.md` has no unchecked items left, print exactly:
  `ALL TASKS COMPLETE`
