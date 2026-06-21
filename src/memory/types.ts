import type { MemoryFact } from "../engine/types";

// ── The memory layer contract ─────────────────────────────────────────────────
// Two interchangeable backends implement this:
//   • LocalMemoryStore  — localStorage. Works instantly, offline, zero setup.
//   • HydraMemoryStore  — HydraDB via the /api/hydra proxy (the mandated layer).
// The app swaps between them at runtime; the rest of the code never knows which
// one is live. This is the seam that makes "Built on HydraDB" a one-line change.

export type Backend = "local" | "hydradb";

export interface MemoryStore {
  readonly backend: Backend;
  /** True if this backend is actually reachable right now. */
  health(): Promise<boolean>;
  /** All facts the harbor remembers about this player. */
  load(playerId: string): Promise<MemoryFact[]>;
  /** Upsert a single fact by key. */
  put(playerId: string, fact: MemoryFact): Promise<void>;
  /** Upsert many facts (used for seeding a prior adventure). */
  putMany(playerId: string, facts: MemoryFact[]): Promise<void>;
  /** Wipe this player's memory and reseed from scratch. */
  reset(playerId: string, seed: MemoryFact[]): Promise<void>;
}
