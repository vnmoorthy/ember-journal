import { LocalMemoryStore } from "./local";
import type { Backend, MemoryStore } from "./types";

export type { Backend, MemoryStore };
export { LocalMemoryStore };

// The structured model (entries + Ember's derived understanding) lives in the local
// store — always available, instant, the bulletproof source of truth for the UI and
// the deterministic engine. HydraDB (see src/hydra/client.ts) layers on top of this
// as the persistence + semantic-recall engine when a key is configured.
export function createStore(): MemoryStore {
  return new LocalMemoryStore();
}
