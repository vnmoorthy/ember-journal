import type { Recalled } from "./types";

// ── The companion's voice ─────────────────────────────────────────────────────
// Sends the deterministic reflection skeleton + the retrieved memories to the LLM
// (Anthropic or Nebius via /api/reflect) to be re-voiced as warm, specific prose.
// On any failure — or when memory is off — it returns the skeleton unchanged. The
// memory connection is already decided deterministically; this only changes tone.

export interface ReflectRequest {
  entry: string;
  skeleton: string[];
  drawingOn: Recalled[];
  memoryUsed: boolean;
}

export async function voiceReflection(req: ReflectRequest): Promise<string[]> {
  // Memory off ⇒ keep it deliberately generic and instant; no model call.
  if (!req.memoryUsed) return req.skeleton;
  try {
    const res = await fetch("/api/reflect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return req.skeleton;
    const data = (await res.json()) as { lines?: string[] };
    return Array.isArray(data.lines) && data.lines.length ? data.lines : req.skeleton;
  } catch {
    return req.skeleton; // deterministic fallback — the recalled memories are unchanged
  }
}
