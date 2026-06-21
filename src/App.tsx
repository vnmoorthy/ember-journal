import { useCallback, useEffect, useRef, useState } from "react";
import { Composer } from "./components/Composer";
import { Feed, type FeedItem } from "./components/Feed";
import { MemoryLedger } from "./components/MemoryLedger";
import { TopBar } from "./components/TopBar";
import { voiceReflection } from "./engine/companion";
import { entriesOf, ingestEntry, reflect } from "./engine/journal";
import { freshStartSeed, priorMonthSeed } from "./engine/seed";
import type { MemoryFact } from "./engine/types";
import { hydraIngest, hydraRecall, hydraStatus } from "./hydra/client";
import { createStore, type Backend, type MemoryStore } from "./memory";

const PLAYER = "you";
const TODAY = "2026-06-21";
const now = () => Date.now();

let seq = 0;
const nextId = () => `f${seq++}`;

export default function App() {
  const storeRef = useRef<MemoryStore>(createStore());
  const [backend, setBackend] = useState<Backend>("local");
  const [notice, setNotice] = useState<string | null>(null);
  const [hydraActive, setHydraActive] = useState(false);
  const [facts, setFacts] = useState<MemoryFact[]>([]);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [items, setItems] = useState<FeedItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [recentlyWritten, setRecentlyWritten] = useState<Set<string>>(new Set());
  const hydraRef = useRef(false);
  const submittingRef = useRef(false); // synchronous guard against double-submit

  const buildHistoryFeed = useCallback((f: MemoryFact[]): FeedItem[] => {
    const entries = entriesOf(f);
    const head: FeedItem =
      entries.length > 0
        ? { id: nextId(), kind: "system", lines: ["Your last month, as Ember remembers it."] }
        : { id: nextId(), kind: "system", lines: ["A blank page. Whatever you write, Ember will hold onto."] };
    return [head, ...entries.map((e) => ({ id: nextId(), kind: "entry" as const, date: e.date, lines: [e.text] }))];
  }, []);

  // Boot: load local memory (seed the prior month if blank), then probe HydraDB.
  useEffect(() => {
    let alive = true;
    (async () => {
      const store = storeRef.current;
      let loaded = await store.load(PLAYER);
      if (loaded.length === 0) {
        loaded = priorMonthSeed(now());
        await store.reset(PLAYER, loaded);
      }
      if (!alive) return;
      setFacts(loaded);
      setItems(buildHistoryFeed(loaded));
      setReady(true);

      const status = await hydraStatus();
      if (!alive) return;
      hydraRef.current = status.active;
      setHydraActive(status.active);
      setBackend(status.active ? "hydradb" : "local");
      setNotice(
        status.active
          ? null
          : status.configured
            ? "HydraDB tenant is still provisioning — using the local store until it's ready."
            : "No HydraDB key set — persisting to the local store. Add one in .env to use HydraDB.",
      );
      if (status.active) void hydraIngest(PLAYER, loaded); // mirror the month into HydraDB
    })();
    return () => {
      alive = false;
    };
  }, [buildHistoryFeed]);

  const onSubmit = useCallback(
    async (text: string) => {
      // `busy` is React state (async); a synchronous ref blocks fast double-clicks too.
      if (busy || submittingRef.current) return;
      submittingRef.current = true;
      setBusy(true);
      try {
        setItems((prev) => [...prev, { id: nextId(), kind: "entry", date: TODAY, lines: [text] }]);

        // Reflect against history (pre-ingest), then update Ember's model.
        const local = reflect(facts, text, memoryEnabled);
        const writes = ingestEntry(facts, text, TODAY, now());
        await storeRef.current.putMany(PLAYER, writes);
        const merged = (() => {
          const m = new Map(facts.map((f) => [f.key, f]));
          for (const w of writes) m.set(w.key, w);
          return [...m.values()];
        })();
        setFacts(merged);
        setRecentlyWritten(new Set(writes.map((w) => w.key)));
        if (hydraRef.current) void hydraIngest(PLAYER, writes); // persist to HydraDB

        // HydraDB's semantic recall powers the "drawing on" when it's live.
        let drawingOn = local.drawingOn;
        if (memoryEnabled && hydraRef.current) {
          const hy = await hydraRecall(PLAYER, text);
          if (hy.length) drawingOn = hy;
        }

        const lines = await voiceReflection({
          entry: text,
          skeleton: local.lines,
          drawingOn,
          memoryUsed: memoryEnabled,
        });
        setItems((prev) => [...prev, { id: nextId(), kind: "reflection", lines, drawingOn }]);
      } finally {
        setBusy(false);
        submittingRef.current = false;
      }
    },
    [busy, facts, memoryEnabled],
  );

  const onToggleMemory = useCallback(() => {
    const next = !memoryEnabled;
    setMemoryEnabled(next);
    setItems((prev) => [
      ...prev,
      {
        id: nextId(),
        kind: "system",
        lines: next
          ? ["Memory on. Ember remembers everything you've written."]
          : ["Memory off. Ember will read tonight's entry alone — the records stay, but it won't look back."],
      },
    ]);
  }, [memoryEnabled]);

  const reseed = useCallback(
    async (seedFacts: MemoryFact[], systemLine: string) => {
      setBusy(true);
      try {
        await storeRef.current.reset(PLAYER, seedFacts);
        setFacts(seedFacts);
        setMemoryEnabled(true);
        setRecentlyWritten(new Set());
        setItems([{ id: nextId(), kind: "system", lines: [systemLine] }, ...buildHistoryFeed(seedFacts).slice(1)]);
        if (hydraRef.current) void hydraIngest(PLAYER, seedFacts);
      } finally {
        setBusy(false);
      }
    },
    [buildHistoryFeed],
  );

  const onReseed = useCallback(
    () => reseed(priorMonthSeed(now()), "Restored — a month of journaling is back in Ember's memory."),
    [reseed],
  );
  const onFreshStart = useCallback(
    () => reseed(freshStartSeed(now()), "Ember has forgotten everything. A blank page."),
    [reseed],
  );

  return (
    <div className="app">
      <TopBar />
      <main className="stage">
        <section className="journal">
          <Feed items={items} thinking={busy} />
          {ready && <Composer busy={busy} onSubmit={onSubmit} />}
        </section>

        <MemoryLedger
          facts={facts}
          backend={backend}
          notice={notice}
          memoryEnabled={memoryEnabled}
          recentlyWritten={recentlyWritten}
          busy={busy}
          onToggleMemory={onToggleMemory}
          onReseed={onReseed}
          onFreshStart={onFreshStart}
        />
      </main>
    </div>
  );
}
