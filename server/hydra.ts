// ── HydraDB client (server-side, v2 API) ──────────────────────────────────────
// The mandated memory layer. HydraDB is a semantic memory store, so we use it the
// way it's built to be used:
//   • ingest  — write each of Ember's memories (entries + derived facts) as a HydraDB
//               memory, keyed by a stable id so re-writes upsert.
//   • recall  — POST /query does the semantic retrieval that powers a reflection.
// The browser never sees the key. If HydraDB isn't configured or a call fails, the
// client falls back to its local store + deterministic recall, so the demo is safe.

const BASE = (process.env.HYDRA_API_URL ?? "https://api.hydradb.com").replace(/\/$/, "");
const KEY = process.env.HYDRA_API_KEY ?? "";
const TENANT = process.env.HYDRA_TENANT ?? "ember_hackathon";

const AUTH = { Authorization: `Bearer ${KEY}`, "API-Version": "2" };
const JSONH = { ...AUTH, "Content-Type": "application/json" };

export interface HydraMemory {
  id: string;
  text: string;
  additional_metadata?: Record<string, unknown>;
}

export interface HydraChunk {
  id: string;
  chunk_content: string;
  source_title?: string;
  relevancy_score?: number;
  additional_metadata?: Record<string, unknown>;
}

async function ensureTenant(): Promise<void> {
  try {
    await fetch(`${BASE}/tenants`, {
      method: "POST",
      headers: JSONH,
      body: JSON.stringify({ tenant_id: TENANT }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    /* 409 = already exists; ignore */
  }
}

export const hydra = {
  configured(): boolean {
    return Boolean(KEY);
  },

  /** True when the tenant's infra is provisioned and ready for ingest/query. */
  async health(): Promise<boolean> {
    if (!KEY) return false;
    try {
      const res = await fetch(`${BASE}/tenants/status?tenant_id=${encodeURIComponent(TENANT)}`, {
        headers: AUTH,
        signal: AbortSignal.timeout(8000),
      });
      if (res.status === 404) {
        await ensureTenant();
        return false; // provisioning; client uses local until ready
      }
      const body = (await res.json()) as any;
      const infra = body?.data?.infra ?? body?.infra ?? body?.data ?? body;
      return Boolean(infra?.ready_for_ingestion);
    } catch {
      return false;
    }
  },

  /** Write memories (multipart/form-data). Stable ids upsert. */
  async ingest(subTenant: string, memories: HydraMemory[]): Promise<{ ok: boolean; results?: unknown }> {
    if (!KEY || memories.length === 0) return { ok: false };
    const fd = new FormData();
    fd.set("type", "memory");
    fd.set("tenant_id", TENANT);
    fd.set("sub_tenant_id", subTenant);
    fd.set("upsert", "true");
    fd.set("memories", JSON.stringify(memories));
    const res = await fetch(`${BASE}/context/ingest`, {
      method: "POST",
      headers: AUTH, // do NOT set Content-Type; fetch sets the multipart boundary
      body: fd,
      signal: AbortSignal.timeout(15000),
    });
    const body = (await res.json().catch(() => ({}))) as any;
    return { ok: res.ok, results: body?.data ?? body };
  },

  /** Semantic recall — the retrieval that powers a reflection. */
  async recall(subTenant: string, query: string, maxResults = 6): Promise<HydraChunk[]> {
    if (!KEY || !query.trim()) return [];
    const res = await fetch(`${BASE}/query`, {
      method: "POST",
      headers: JSONH,
      body: JSON.stringify({
        tenant_id: TENANT,
        sub_tenant_id: subTenant,
        type: "memory",
        query,
        max_results: maxResults,
        recency_bias: 0.2,
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return [];
    const body = (await res.json()) as any;
    return (body?.data?.chunks ?? []) as HydraChunk[];
  },
};
