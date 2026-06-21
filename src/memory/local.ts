import type { MemoryFact } from "../engine/types";
import type { Backend, MemoryStore } from "./types";

// ── Local memory store ────────────────────────────────────────────────────────
// localStorage-backed, upsert-by-key. No network, no setup. Used as the default
// so the game is always playable, and as a deterministic fallback if HydraDB is
// unreachable mid-demo. Same MemoryFact shape as the HydraDB documents.

const keyFor = (playerId: string) => `tavern.memory.${playerId}`;

function read(playerId: string): MemoryFact[] {
  try {
    const raw = localStorage.getItem(keyFor(playerId));
    return raw ? (JSON.parse(raw) as MemoryFact[]) : [];
  } catch {
    return [];
  }
}

function write(playerId: string, facts: MemoryFact[]): void {
  localStorage.setItem(keyFor(playerId), JSON.stringify(facts));
}

function upsert(facts: MemoryFact[], incoming: MemoryFact): MemoryFact[] {
  const i = facts.findIndex((f) => f.key === incoming.key);
  if (i === -1) return [...facts, incoming];
  const next = facts.slice();
  next[i] = incoming;
  return next;
}

export class LocalMemoryStore implements MemoryStore {
  readonly backend: Backend = "local";

  async health(): Promise<boolean> {
    try {
      localStorage.setItem("tavern.ping", "1");
      localStorage.removeItem("tavern.ping");
      return true;
    } catch {
      return false;
    }
  }

  async load(playerId: string): Promise<MemoryFact[]> {
    return read(playerId);
  }

  async put(playerId: string, fact: MemoryFact): Promise<void> {
    write(playerId, upsert(read(playerId), fact));
  }

  async putMany(playerId: string, facts: MemoryFact[]): Promise<void> {
    let current = read(playerId);
    for (const f of facts) current = upsert(current, f);
    write(playerId, current);
  }

  async reset(playerId: string, seed: MemoryFact[]): Promise<void> {
    write(playerId, seed);
  }
}
