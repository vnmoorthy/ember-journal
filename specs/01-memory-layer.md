# Spec 01 — Memory layer

Ember keeps memory in two complementary places. The local store is the structured source
of truth for the UI; HydraDB is the durable, semantic memory of record.

## Local structured store (`src/memory/`)
- `MemoryStore` interface: `load`, `put`, `putMany`, `reset` (upsert by `key`).
- `LocalMemoryStore` — localStorage backed. Always available, instant, offline.
- Drives the "What Ember remembers" panel and the deterministic engine. Bulletproof.

## MemoryFact shape (`src/engine/types.ts`)
`{ key, value, kind, label, detail?, session, updatedAt, date? }`
- `kind` ∈ `entry | theme | person | thread | mood` (drives ledger grouping + chip colors).
- `key` is the address (e.g. `theme.sunday_dread`, `entry.2026-06-15`); writes upsert by key.

## HydraDB (`src/hydra/client.ts` → `/api/hydra/*` → `server/hydra.ts`)
The mandated layer, v2 API at `https://api.hydradb.com` (`Authorization: Bearer` + `API-Version: 2`).
- **Ingest** — `POST /context/ingest` (multipart/form-data): each MemoryFact becomes a memory
  with a stable `id` (= the fact key, so re-writes upsert), `text`, and `additional_metadata`
  (an object, not a string). Used to persist entries + derived facts.
- **Recall** — `POST /query` (`type: "memory"`): semantic retrieval that powers a reflection's
  "drawing on" chips. Returns `chunks` with `id`, `chunk_content`, `relevancy_score`, metadata.
- **Health** — `GET /tenants/status?tenant_id=…` → `data.infra.ready_for_ingestion`. Tenant
  creation is async; poll until ready.

## Fallback contract
HydraDB is best-effort. If unconfigured/unreachable: `hydraStatus().active=false`, the badge
shows **Local store**, and recall falls back to the deterministic local `retrieveFor`. The
demo never dies. The key lives only on the server (`HYDRA_*` in `.env`). Credentials: promo
`HYDRA2026`, submission code `MEMORY2026`. Prove it live with `npm run hydra:check`.
