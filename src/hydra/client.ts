import type { FactKind, MemoryFact, Recalled } from "../engine/types";

// ── HydraDB client (browser-side) ─────────────────────────────────────────────
// Talks to the server proxy (/api/hydra/*), which holds the key. Two real uses:
//   • ingest — mirror Ember's memories into HydraDB (persistence; proves integration)
//   • recall — HydraDB's semantic /query powers a reflection's "drawing on" memories
// Everything is best-effort: if HydraDB is absent or slow, the caller falls back to
// the local store + deterministic recall, so the experience never breaks.

async function post(path: string, body: unknown, timeout = 12000): Promise<any> {
  const res = await fetch(`/api/hydra/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`hydra ${path} ${res.status}`);
  return res.json();
}

export interface HydraStatus {
  active: boolean; // tenant provisioned and ready
  configured: boolean; // a key is set
}

export async function hydraStatus(): Promise<HydraStatus> {
  try {
    const d = await post("health", {}, 10000);
    return { active: Boolean(d.ok), configured: Boolean(d.configured) };
  } catch {
    return { active: false, configured: false };
  }
}

function toMemory(f: MemoryFact) {
  return {
    id: f.key,
    text: f.detail ? `${f.label}. ${f.detail}` : f.label,
    additional_metadata: {
      kind: f.kind,
      label: f.label,
      detail: f.detail ?? "",
      value: String(f.value),
      session: f.session,
      date: f.date ?? "",
    },
  };
}

/** Mirror Ember's memories into HydraDB. Fire-and-forget; never throws. */
export async function hydraIngest(sub: string, facts: MemoryFact[]): Promise<void> {
  if (facts.length === 0) return;
  try {
    await post("ingest", { sub, memories: facts.map(toMemory) }, 15000);
  } catch {
    /* best-effort */
  }
}

/** Semantic recall from HydraDB — the memories Ember "draws on" for a reflection. */
export async function hydraRecall(sub: string, query: string): Promise<Recalled[]> {
  try {
    const d = await post("recall", { sub, query, max: 6 });
    const chunks = (d.chunks ?? []) as any[];
    return chunks.map((c) => ({
      label: c.additional_metadata?.label || c.source_title || String(c.chunk_content ?? "").slice(0, 48) || "memory",
      detail: c.chunk_content,
      kind: (c.additional_metadata?.kind as FactKind) || "entry",
    }));
  } catch {
    return [];
  }
}
