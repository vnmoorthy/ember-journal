# Design System — Ember

## Product Context
- **What this is:** Ember, an AI journaling companion that remembers your inner life and reflects back the patterns you can't see.
- **Who it's for:** Everyday people who journal for reflection and mental wellbeing.
- **Space/industry:** Consumer wellness / journaling (peers: Day One, Stoic, Reflectly, Finch, Apple Journal).
- **Project type:** Web app (React + Vite).
- **Memorable thing:** *Being gently understood.* The moment Ember names a pattern you'd half-forgotten should feel like a calm, trusted friend who actually remembers. Every design choice serves that feeling.

## Aesthetic Direction
- **Direction:** Editorial-warm — a calm, premium private notebook that happens to be quietly intelligent.
- **Decoration level:** Intentional. Warmth and soft depth, nothing loud. The writing is the hero.
- **Mood:** Unhurried, safe, grown-up, tactile. Closer to a fine paper journal than a chat app or a clinical mood-tracker.

### Landscape read (and where Ember departs)
- **Layer 1 (table stakes):** warm light surfaces, generous whitespace, a single calm accent, a clear reading column. Journaling users expect calm, not dashboards.
- **Layer 2 (current):** soft gradients + rounded sans (Reflectly/Finch). Friendly but interchangeable and slightly juvenile.
- **Layer 3 (Ember's edge):** treat the user's own words as *writing*, not chat. Serif for everything authored (entries + Ember's reflections); sans only for interface chrome. That single decision makes journaling feel like craft and gives Ember a literary, premium voice the category mostly lacks.

## Typography
- **Display + voice (wordmark, journal entries, Ember's reflections, composer):** **Fraunces** — a warm modern serif with soft optical sizing. Writing is serif; this is the soul of the system.
- **UI / labels / buttons / memory panel / dates / system text:** **Instrument Sans** — a clean, slightly editorial humanist sans that pairs naturally with Fraunces. (Deliberately not Inter/Roboto/Space Grotesk — the convergence trap.)
- **Data keys (memory record ids):** ui-monospace / SF Mono — small, muted.
- **Loading:** Google Fonts — `Fraunces` (opsz 9..144, wght 400/500/600 + italic), `Instrument Sans` (wght 400/500/600).
- **Scale (rem):** display 1.9 / h 1.18 / lead 1.18 / body 1.0 (16px) / ui 0.875 / micro 0.72. Reflection prose at ~1.12rem, line-height 1.55.

## Color
- **Approach:** Restrained. Warm neutrals carry the product; the clay accent is rare and meaningful.
- **Paper (bg):** `#faf6ef` warming to `#f4ecdF` — soft ivory.
- **Surface:** `#fffdfa` (cards), `#f6efe4` (inset/secondary).
- **Ink:** `#262019` primary · `#6e655a` secondary · `#9a8f81` muted · `#bcb2a4` faint.
- **Accent — Clay:** `#bf5836` (the warm "ember") · `#a5472a` deep (hover/emphasis) · `#f3e3da` tint · `#ecd8cb` tint-2. Earthy and grown-up, not candy-coral.
- **Memory/data hue (restrained, for the HydraDB layer):** slate `#5c6580` · tint `#e9ebf1`. A quiet "this is the system's memory" signal, never loud.
- **Chip hues (memory kinds, all muted):** theme=clay, person=`#b06a86` rose, thread=`#7b6aa6` plum, mood=`#3f8c80` teal, entry=neutral sand.
- **Dark mode:** not shipped (light-first journaling product). If added: warm charcoal surfaces, clay desaturated ~15%.

## Spacing
- **Base unit:** 8px. **Density:** comfortable-to-spacious (calm).
- **Scale:** 2xs(2) xs(4) sm(8) md(16) lg(24) xl(32) 2xl(48) 3xl(64). Card padding 20–24, section gaps 16–22.

## Layout
- **Approach:** Hybrid — disciplined reading column for the journal, calm two-pane for journal + memory.
- **Grid:** main `minmax(0,1fr)` + `360px` memory rail; collapses to one column < 920px.
- **Max content width:** 1140px.
- **Border radius:** refined hierarchy — cards 18px, inner cards 14px, inputs 12px, pills/chips 999px. No bubble-everything.
- **Entries vs reflections:** entries are clean paper cards (date + serif text); Ember's reflections are clay-tinted cards with the ember mark, recall chips, and serif prose. Distinguished by treatment, not loudness.

## Motion
- **Approach:** Intentional, subtle. Content rises and fades in (no bounce); soft hover lifts on actionable cards; the memory record that just changed gets a brief clay ring.
- **Easing:** enter `cubic-bezier(0.22,1,0.36,1)` · move ease-in-out.
- **Duration:** micro 120ms · short 200–280ms · medium 360ms. Honor `prefers-reduced-motion`.

## SAFE vs RISK
- **SAFE:** warm paper canvas; single calm accent; clear reading column. Keeps Ember literate in the journaling category.
- **RISK 1:** Serif for the user's *own* entries and the composer — journaling as craft. Uncommon; premium.
- **RISK 2:** Clay/terracotta accent instead of the category-default blue/lavender/coral — earthy, memorable, grown-up.
- **RISK 3:** The memory ledger as a designed first-class panel (not a debug readout) — turns "built on HydraDB" into part of the product's soul.

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-06-21 | Initial design system | /design-consultation. Editorial-warm journaling aesthetic; serif-for-writing; clay accent; memory ledger as first-class. |
