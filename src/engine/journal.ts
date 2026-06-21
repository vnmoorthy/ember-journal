import type { JournalEntry, MemoryFact, Mood, Recalled, Reflection, SelfModel } from "./types";

// ── The deterministic core ────────────────────────────────────────────────────
// Pure, synchronous, no I/O. Given your past (memory facts) and tonight's entry, it
// decides which memories are RELEVANT and builds a reflection skeleton. Retrieval is
// deterministic, so the "drawing on…" memories Ember shows are always accurate — the
// LLM (server) only re-voices this skeleton into warmer prose, never invents it.

interface ThemeDef {
  key: string;
  label: string;
  /** A prose-ready phrase for reflections, e.g. "the Halden launch". */
  phrase: string;
  detail: string;
  words: string[];
}

const THEME_DEFS: ThemeDef[] = [
  {
    key: "work_stress",
    label: "Work stress — the Halden launch",
    phrase: "the Halden launch",
    detail: "It surfaces again and again, almost always tied to a deadline.",
    words: ["work", "job", "halden", "launch", "deadline", "project", "boss", "email", "meeting", "overtime", "office", "late night"],
  },
  {
    key: "sunday_dread",
    label: "Sunday dread",
    phrase: "dreading the week ahead",
    detail: "You tend to write that you're dreading Monday — on Sundays specifically.",
    words: ["sunday", "monday", "the week ahead", "dread", "dreading", "weekend's over"],
  },
  {
    key: "running",
    label: "Running clears your head",
    phrase: "how running clears your head",
    detail: "Every time you write that your head feels clearer, you'd been running that week.",
    words: ["run", "running", "ran", "jog", "jogging", "gym", "exercise", "workout", "walk"],
  },
  {
    key: "sleep",
    label: "Sleep",
    phrase: "how you've been sleeping",
    detail: "Rest keeps coming up in what you write.",
    words: ["sleep", "tired", "exhausted", "insomnia", "awake", "slept", "rest"],
  },
];

const lowerFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const themePhrase = (key: string): string => {
  const def = THEME_DEFS.find((d) => `theme.${d.key}` === key);
  return def ? def.phrase : lowerFirst(key.replace("theme.", "").replace(/_/g, " "));
};

const NEG = ["anxious", "worried", "dread", "overwhelmed", "numb", "empty", "sad", "stressed", "wound up", "tense", "down", "heavy", "lonely", "afraid", "scared", "exhausted"];
const POS = ["better", "clearer", "calm", "grateful", "proud", "happy", "relief", "lighter", "good", "hopeful", "peaceful", "content"];

const has = (text: string, word: string) => text.includes(word);

function matchThemes(text: string): ThemeDef[] {
  const t = text.toLowerCase();
  return THEME_DEFS.filter((d) => d.words.some((w) => has(t, w)));
}

function matchPeople(text: string, facts: MemoryFact[]): MemoryFact[] {
  const t = text.toLowerCase();
  return facts.filter((f) => f.kind === "person" && has(t, f.label.toLowerCase()));
}

export function moodOf(text: string): Mood {
  const t = text.toLowerCase();
  const neg = NEG.filter((w) => has(t, w)).length;
  const pos = POS.filter((w) => has(t, w)).length;
  const score = pos - neg;
  if (score <= -2) return "heavy";
  if (score === -1) return "low";
  if (score === 0) return "flat";
  if (score === 1) return "okay";
  return "bright";
}

const find = (facts: MemoryFact[], key: string) => facts.find((f) => f.key === key);
const entriesWith = (facts: MemoryFact[], words: string[], excludeDate?: string): MemoryFact[] =>
  facts
    .filter((f) => f.kind === "entry" && f.date !== excludeDate)
    .filter((f) => words.some((w) => (f.detail ?? "").toLowerCase().includes(w)))
    .sort((a, b) => (a.date! < b.date! ? 1 : -1));

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
};

// ── Retrieval: which memories are relevant to tonight ─────────────────────────
export function retrieveFor(facts: MemoryFact[], text: string, excludeDate?: string): Recalled[] {
  const out: Recalled[] = [];
  const seen = new Set<string>();
  const push = (f?: MemoryFact) => {
    if (f && !seen.has(f.key)) {
      seen.add(f.key);
      out.push({ label: f.label, detail: f.detail, kind: f.kind });
    }
  };

  const themes = matchThemes(text);
  for (const d of themes) {
    push(find(facts, `theme.${d.key}`));
    for (const e of entriesWith(facts, d.words, excludeDate).slice(0, 1)) push(e);
  }
  for (const p of matchPeople(text, facts)) push(p);
  // Open threads are always worth a gentle nudge.
  for (const f of facts.filter((f) => f.kind === "thread" && f.value === "open")) push(f);
  // Mood trend, if tonight carries any charge.
  if (moodOf(text) !== "flat") push(find(facts, "mood.trend"));

  return out;
}

// ── Ingest: store the entry and update Ember's evolving model of you ───────────
export function ingestEntry(
  facts: MemoryFact[],
  text: string,
  dateISO: string,
  now: number,
): MemoryFact[] {
  const writes: MemoryFact[] = [];
  const mood = moodOf(text);

  writes.push({
    key: `entry.${dateISO}`,
    value: dateISO,
    kind: "entry",
    label: dateISO,
    detail: text.trim(),
    session: "Tonight",
    updatedAt: now,
    date: dateISO,
  });

  for (const d of matchThemes(text)) {
    const existing = find(facts, `theme.${d.key}`);
    const count = (typeof existing?.value === "number" ? existing.value : 0) + 1;
    writes.push({
      key: `theme.${d.key}`,
      value: count,
      kind: "theme",
      label: existing?.label ?? d.label,
      detail: existing?.detail ?? d.detail,
      session: "Noticed again tonight",
      updatedAt: now,
    });
  }

  const mt = find(facts, "mood.trend");
  if (mt) {
    writes.push({ ...mt, session: "Updated tonight", updatedAt: now });
  }

  return writes;
}

// ── The reflection skeleton (deterministic fallback; LLM re-voices it) ─────────
export function reflect(facts: MemoryFact[], text: string, memoryUsed: boolean, excludeDate?: string): Reflection {
  if (!memoryUsed) {
    return {
      memoryUsed: false,
      drawingOn: [],
      lines: [
        "Thank you for writing tonight.",
        "Naming how you feel is worth something on its own.",
        "What's one small thing that might make tomorrow feel even slightly lighter?",
      ],
    };
  }

  const drawingOn = retrieveFor(facts, text, excludeDate);
  const themes = matchThemes(text);
  const lines: string[] = [];

  // Lead with the strongest recurring theme.
  const themeFacts = themes
    .map((d) => find(facts, `theme.${d.key}`))
    .filter((f): f is MemoryFact => Boolean(f))
    .sort((a, b) => Number(b.value) - Number(a.value));
  const lead = themeFacts[0];
  if (lead) {
    const n = Number(lead.value) + 1;
    lines.push(`This is the ${ordinal(n)} time this month you've written about ${themePhrase(lead.key)} — it's clearly weighing on you.`);
  }

  // The running pattern, if tonight touches it.
  if (themes.some((d) => d.key === "running") && find(facts, "theme.running")) {
    lines.push("And every stretch you wrote that your head felt clearer, you'd been running — it's been a little while.");
  }

  // Surface an open thread as a gentle nudge.
  const thread = facts.find((f) => f.kind === "thread" && f.value === "open");
  if (thread) {
    lines.push(`You've also been meaning to ${lowerFirst(thread.label)}, and you keep not getting to it.`);
  }

  if (lines.length === 0) {
    lines.push("This feels new — I don't see it in what you've written before. I'll hold onto it.");
  }
  lines.push("What if tomorrow you did just one of those small things?");

  return { memoryUsed: true, drawingOn, lines };
}

// ── Views for the UI ──────────────────────────────────────────────────────────
export function entriesOf(facts: MemoryFact[]): JournalEntry[] {
  return facts
    .filter((f) => f.kind === "entry")
    .sort((a, b) => (a.date! < b.date! ? -1 : 1))
    .map((f) => ({ id: f.key, date: f.date!, text: f.detail ?? "", mood: moodOf(f.detail ?? "") }));
}

export function selfModel(facts: MemoryFact[]): SelfModel {
  return {
    themes: facts.filter((f) => f.kind === "theme").sort((a, b) => Number(b.value) - Number(a.value)),
    people: facts.filter((f) => f.kind === "person"),
    threads: facts.filter((f) => f.kind === "thread"),
    mood: facts.find((f) => f.kind === "mood"),
  };
}
