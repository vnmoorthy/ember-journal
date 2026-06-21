// ── Domain types ────────────────────────────────────────────────────────────
// Ember is a reflective journal companion. Its whole value is MEMORY: every entry
// persists to HydraDB, and Ember connects tonight's entry to your past — recurring
// themes, the people who matter, open threads. The retrieval that powers a
// reflection is DETERMINISTIC (so the memory payoff can never misfire); the LLM
// only re-voices the already-retrieved truth into warm prose.

export type FactKind = "entry" | "theme" | "person" | "thread" | "mood";

export interface MemoryFact {
  /** Stable address, e.g. "theme.work_stress", "person.mara", "entry.2026-06-15". */
  key: string;
  value: string | number | boolean;
  kind: FactKind;
  /** Human label for the memory panel, e.g. "Work stress (the Halden launch)". */
  label: string;
  /** The remembered detail — for entries, the entry text; for themes, the pattern. */
  detail?: string;
  /** When this memory was formed, e.g. "Three weeks ago" or "Tonight". */
  session: string;
  updatedAt: number;
  /** For entries only: the calendar date (YYYY-MM-DD). */
  date?: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  mood?: Mood;
}

export type Mood = "heavy" | "low" | "flat" | "okay" | "bright";

/** A memory Ember drew on, shown as a "drawing on" chip beneath a reflection. */
export interface Recalled {
  label: string;
  detail?: string;
  kind: FactKind;
}

export interface Reflection {
  /** The companion's response, line by line. */
  lines: string[];
  /** The memories that produced it (deterministic; always accurate). */
  drawingOn: Recalled[];
  /** False when memory is toggled off — Ember answers in isolation. */
  memoryUsed: boolean;
}

/** What Ember has come to understand about you — the evolving model, for the panel. */
export interface SelfModel {
  themes: MemoryFact[];
  people: MemoryFact[];
  threads: MemoryFact[];
  mood?: MemoryFact;
}
