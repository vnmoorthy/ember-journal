import type { FactKind, MemoryFact } from "../engine/types";
import type { Backend } from "../memory";

const KIND_ORDER: FactKind[] = ["theme", "person", "thread", "mood", "entry"];
const KIND_LABEL: Record<FactKind, string> = {
  theme: "Recurring patterns",
  person: "People who matter",
  thread: "Open threads",
  mood: "Mood",
  entry: "Entries remembered",
};

function valueBadge(f: MemoryFact): string {
  if (f.kind === "theme" && typeof f.value === "number") return `×${f.value}`;
  if (f.kind === "entry") return "✎";
  return String(f.value);
}

export function MemoryLedger({
  facts,
  backend,
  notice,
  memoryEnabled,
  recentlyWritten,
  busy,
  onToggleMemory,
  onReseed,
  onFreshStart,
}: {
  facts: MemoryFact[];
  backend: Backend;
  notice: string | null;
  memoryEnabled: boolean;
  recentlyWritten: Set<string>;
  busy: boolean;
  onToggleMemory: () => void;
  onReseed: () => void;
  onFreshStart: () => void;
}) {
  const grouped = KIND_ORDER.map((kind) => ({
    kind,
    items: facts
      .filter((f) => f.kind === kind)
      .sort((a, b) =>
        kind === "entry" ? ((a.date ?? "") < (b.date ?? "") ? 1 : -1) : Number(b.value) - Number(a.value),
      ),
  })).filter((g) => g.items.length > 0);

  return (
    <aside className={`ledger ${memoryEnabled ? "" : "ledger-muted"}`}>
      <div className="ledger-head">
        <div className="ledger-brand">
          <span className="hydra-mark">⬡</span>
          <div>
            <div className="ledger-title">What Ember remembers</div>
            <div className="ledger-sub">
              persisted in{" "}
              <span className={`backend-badge backend-${backend}`}>
                {backend === "hydradb" ? "HydraDB" : "Local store"}
              </span>
            </div>
          </div>
        </div>
        <div className="ledger-count">{facts.length} memories</div>
      </div>

      {notice && <div className="ledger-warn">{notice}</div>}

      <button
        className={`mem-toggle ${memoryEnabled ? "on" : "off"}`}
        data-testid="memory-toggle"
        aria-label={memoryEnabled ? "Turn memory off" : "Turn memory on"}
        onClick={onToggleMemory}
        disabled={busy}
        aria-pressed={memoryEnabled}
      >
        <span className="mem-toggle-track">
          <span className="mem-toggle-knob" />
        </span>
        <span className="mem-toggle-text">
          {memoryEnabled ? "Memory ON — Ember knows you" : "Memory OFF — Ember meets a stranger"}
        </span>
      </button>

      <div className="ledger-scroll">
        {grouped.map((g) => (
          <div key={g.kind} className="ledger-group">
            <div className="ledger-group-title">{KIND_LABEL[g.kind]}</div>
            {g.items.map((f) => (
              <div key={f.key} className={`record record-${f.kind} ${recentlyWritten.has(f.key) ? "record-new" : ""}`}>
                <div className="record-top">
                  <span className="record-key">{f.key}</span>
                  <span className="record-value">{valueBadge(f)}</span>
                </div>
                <div className="record-label">{f.label}</div>
                {f.detail && <div className="record-detail">{f.detail}</div>}
                <div className="record-session">{f.session}</div>
              </div>
            ))}
          </div>
        ))}
        {facts.length === 0 && <div className="ledger-empty">Ember hasn't met you yet. Write your first entry.</div>}
      </div>

      <div className="ledger-foot">
        <button className="ghost-btn" onClick={onReseed} disabled={busy}>
          ↺ Reseed the past month (demo)
        </button>
        <button className="ghost-btn" onClick={onFreshStart} disabled={busy}>
          ✶ Start fresh — Ember forgets everything
        </button>
      </div>
    </aside>
  );
}
