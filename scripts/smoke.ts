/**
 * Demo smoke test — guards Ember's headline memory beat at the engine level.
 * Pure (no browser, no network); runs in milliseconds via `npm run test:smoke`.
 * If this fails, the on-stage recall payoff is broken — fix before demoing.
 */
import { ingestEntry, moodOf, reflect, retrieveFor, entriesOf } from "../src/engine/journal";
import { priorMonthSeed } from "../src/engine/seed";

let failures = 0;
function check(name: string, cond: boolean) {
  if (cond) console.log(`  ✓ ${name}`);
  else { console.error(`  ✗ ${name}`); failures++; }
}

const seed = priorMonthSeed(1_000);
const TONIGHT =
  "It's Sunday night and I'm dreading the week even though Halden finally shipped. I haven't run in two weeks and I feel kind of numb. I keep meaning to call Mara back.";

// 0) The seed establishes a remembered past.
check("seed has 6 past entries", entriesOf(seed).length === 6);
check("seed remembers the Sunday-dread pattern", seed.some((f) => f.key === "theme.sunday_dread"));
check("seed has an open thread (call Mara)", seed.some((f) => f.key === "thread.call_mara" && f.value === "open"));

// 1) Memory ON: Ember recalls the right past and connects it.
const on = reflect(seed, TONIGHT, true);
const labels = on.drawingOn.map((d) => d.label.toLowerCase());
check("memory ON ⇒ memoryUsed", on.memoryUsed === true);
check("memory ON ⇒ recalls ≥3 memories", on.drawingOn.length >= 3);
check("memory ON ⇒ recalls Sunday dread", labels.some((l) => l.includes("sunday dread")));
check("memory ON ⇒ recalls the open Mara thread", labels.some((l) => l.includes("call mara")));
check("memory ON ⇒ recalls running pattern", labels.some((l) => l.includes("running")));
check("memory ON ⇒ produces a reflection", on.lines.length >= 2);

// 2) Memory OFF: same entry, but Ember answers in isolation — no recall.
const off = reflect(seed, TONIGHT, false);
check("memory OFF ⇒ memoryUsed false", off.memoryUsed === false);
check("memory OFF ⇒ recalls nothing", off.drawingOn.length === 0);
check("memory OFF ⇒ falls back to a generic reflection", off.lines.length === 3);

// 3) Writing the entry updates Ember's evolving model.
const before = Number(seed.find((f) => f.key === "theme.sunday_dread")?.value ?? 0);
const writes = ingestEntry(seed, TONIGHT, "2026-06-21", 2_000);
check("ingest ⇒ stores tonight's entry", writes.some((w) => w.key === "entry.2026-06-21"));
check("ingest ⇒ bumps the Sunday-dread count", Number(writes.find((w) => w.key === "theme.sunday_dread")?.value) === before + 1);

// 4) Mood reading + safety on unrelated input.
check("mood of a bleak entry reads low", ["heavy", "low"].includes(moodOf(TONIGHT)));
check("unrelated entry ⇒ retrieval never throws", Array.isArray(retrieveFor(seed, "had a quiet cup of tea")));

// 5) Extra mood + ordering guarantees (Ralph backlog P0).
check("mood of a bright entry reads bright/okay", ["bright", "okay"].includes(moodOf("Today was wonderful — calm, grateful and proud; everything feels lighter and better")));
check("mood of an empty entry reads flat", moodOf("") === "flat");
check("entriesOf is sorted ascending by date", (() => { const e = entriesOf(seed); return e.length > 1 && e.every((x, i) => i === 0 || e[i - 1].date <= x.date); })());

console.log(failures === 0 ? "\n✅ smoke test passed" : `\n❌ ${failures} smoke check(s) failed`);
process.exit(failures === 0 ? 0 : 1);
