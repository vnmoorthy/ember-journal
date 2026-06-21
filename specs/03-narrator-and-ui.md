# Spec 03 — Reflection voice & UI

## Reflection voice (`server/reflect.ts`)
- Input: the deterministic skeleton lines + the recalled memories (`drawingOn`) + the entry.
- Job: re-voice the skeleton as warm, specific Ember prose. **Never invent facts, never
  change which memories were recalled.** Same number of lines in spirit, end with one gentle
  question.
- Providers (all optional): Anthropic (`ANTHROPIC_API_KEY`) or Nebius / OpenAI-compatible
  (`NEBIUS_API_KEY`). With neither, the skeleton is returned unchanged.
- Any error / timeout ⇒ return the skeleton. The client (`engine/companion.ts`) also falls
  back. Memory OFF skips the LLM entirely (instant, deliberately generic).

## UI (`src/components/`, `src/styles/global.css`)
Two-pane editorial-warm layout per [DESIGN.md](DESIGN.md): a journal reading column +
a "What Ember remembers" memory rail.

- **Feed:** your entries as clean paper cards (date + serif text); Ember's reflections as
  clay-tinted cards with the ember mark, "drawing on" recall chips, and serif prose.
- **Composer:** serif textarea (writing), a "use tonight's entry" demo helper, the Reflect button.
- **Memory ledger:** backend badge (HydraDB / Local), memory count, the **Memory ON/OFF
  toggle** (the headline control), records grouped by kind with a brief clay ring when
  freshly written, and reset controls (reseed the month / start fresh).

## Visual quality bar (from DESIGN.md)
- Type: Fraunces for everything authored; Instrument Sans for UI. Never Inter/Roboto/Space Grotesk.
- Color: warm ivory paper + one restrained clay accent; muted slate for the HydraDB layer.
- No text clipping/overlap at desktop, tablet, or mobile. Honor `prefers-reduced-motion`.
- The freshly written record must visibly cue so judges can track cause → effect.
