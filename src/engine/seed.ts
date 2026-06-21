import type { MemoryFact } from "./types";

// ── A month of journaling, pre-seeded into HydraDB ────────────────────────────
// So the live demo has a loaded, bulletproof payoff: open a fresh session and
// Ember already remembers weeks of your inner life. The entries establish three
// patterns the live "tonight" entry will collide with — the Halden launch stress,
// the Sunday dread, and how running clears your head — plus an open thread (Mara).

const ENTRIES: { date: string; ago: string; text: string }[] = [
  {
    date: "2026-05-28",
    ago: "Three weeks ago",
    text: "Another late night on the Halden launch. I keep telling myself it eases up after the deadline, but it never does. Talked to Mara and felt a little less alone.",
  },
  {
    date: "2026-06-01",
    ago: "Three weeks ago, a Sunday",
    text: "Sunday again and the dread is already creeping in about Monday. The Halden thing is eating me from the inside.",
  },
  {
    date: "2026-06-07",
    ago: "Two weeks ago",
    text: "Started running this week — three mornings before work. My head feels clearer than it has in months. Why do I always forget that this helps?",
  },
  {
    date: "2026-06-08",
    ago: "Two weeks ago, a Sunday",
    text: "Sunday. The dread is back but lighter today. Maybe the running. Mara says I sound less wound up on the phone.",
  },
  {
    date: "2026-06-15",
    ago: "Last week",
    text: "Halden finally shipped. I thought I'd feel relief but I just feel empty and tired. Haven't run since Tuesday.",
  },
  {
    date: "2026-06-18",
    ago: "Three days ago",
    text: "Keep meaning to call Mara back. Keep not doing it. I don't really know why.",
  },
];

export function priorMonthSeed(now: number): MemoryFact[] {
  const entryFacts: MemoryFact[] = ENTRIES.map((e) => ({
    key: `entry.${e.date}`,
    value: e.date,
    kind: "entry",
    label: e.date,
    detail: e.text,
    session: e.ago,
    updatedAt: now,
    date: e.date,
  }));

  const modelFacts: MemoryFact[] = [
    {
      key: "theme.work_stress",
      value: 3,
      kind: "theme",
      label: "Work stress — the Halden launch",
      detail: "It surfaces again and again, almost always tied to a deadline.",
      session: "Recurring this month",
      updatedAt: now,
    },
    {
      key: "theme.sunday_dread",
      value: 2,
      kind: "theme",
      label: "Sunday dread",
      detail: "You tend to write that you're dreading Monday — on Sundays specifically.",
      session: "Recurring this month",
      updatedAt: now,
    },
    {
      key: "theme.running",
      value: 2,
      kind: "theme",
      label: "Running clears your head",
      detail: "Every time you write that your head feels clearer, you'd been running that week.",
      session: "Recurring this month",
      updatedAt: now,
    },
    {
      key: "person.mara",
      value: "your anchor",
      kind: "person",
      label: "Mara",
      detail: "The person you turn to. She notices when you're wound up before you do.",
      session: "Comes up often",
      updatedAt: now,
    },
    {
      key: "thread.call_mara",
      value: "open",
      kind: "thread",
      label: "Call Mara back",
      detail: "You've meant to for days and keep not doing it.",
      session: "Open since three days ago",
      updatedAt: now,
    },
    {
      key: "mood.trend",
      value: "tense → flat",
      kind: "mood",
      label: "Mood this month",
      detail: "Anxious through the launch, briefly lighter when you ran, flat and empty since it shipped.",
      session: "Last 30 days",
      updatedAt: now,
    },
  ];

  return [...entryFacts, ...modelFacts];
}

/** A clean slate: Ember has never met you. */
export function freshStartSeed(_now: number): MemoryFact[] {
  return [];
}
