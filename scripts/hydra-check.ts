/**
 * Live HydraDB v2 smoke check — proves the integration end to end with the real key.
 * Run: `npm run hydra:check`  (reads HYDRA_* from .env)
 * Flow: create tenant → poll until ready → ingest memories (multipart) → query them.
 */
import "dotenv/config";

const BASE = (process.env.HYDRA_API_URL ?? "https://api.hydradb.com").replace(/\/$/, "");
const KEY = process.env.HYDRA_API_KEY ?? "";
const TENANT = process.env.HYDRA_TENANT ?? "ember_hackathon";
const SUB = "demo_user";

if (!KEY) { console.error("No HYDRA_API_KEY in .env"); process.exit(1); }

const AUTH = { Authorization: `Bearer ${KEY}`, "API-Version": "2" };
const JSONH = { ...AUTH, "Content-Type": "application/json" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function postJson(label: string, path: string, body: unknown) {
  const res = await fetch(`${BASE}${path}`, { method: "POST", headers: JSONH, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  console.log(`\n● ${label} → ${res.status}`);
  console.log(JSON.stringify(out, null, 2).slice(0, 1200));
  return { status: res.status, body: out as any };
}

async function getJson(path: string) {
  const res = await fetch(`${BASE}${path}`, { headers: AUTH });
  return { status: res.status, body: (await res.json().catch(() => ({}))) as any };
}

(async () => {
  console.log(`HydraDB @ ${BASE}  tenant=${TENANT}  sub=${SUB}`);
  await postJson("create tenant", "/tenants", { tenant_id: TENANT });

  // Poll until the tenant's infra is ready for ingestion.
  process.stdout.write("\n● waiting for tenant infra");
  let ready = false;
  for (let i = 0; i < 30 && !ready; i++) {
    await sleep(5000);
    const s = await getJson(`/tenants/status?tenant_id=${TENANT}`);
    const d = s.body?.data ?? s.body ?? {};
    const infra = d.infra ?? d;
    ready = Boolean(infra.ready_for_ingestion);
    process.stdout.write(ready ? " ✓ ready\n" : ".");
    if (!ready && i === 0) console.log("\n  status:", JSON.stringify(d).slice(0, 300));
  }
  if (!ready) { console.log("\n⚠️ tenant still provisioning after ~150s — re-run shortly."); return; }

  // Ingest memories via multipart/form-data.
  const fd = new FormData();
  fd.set("type", "memory");
  fd.set("tenant_id", TENANT);
  fd.set("sub_tenant_id", SUB);
  fd.set(
    "memories",
    JSON.stringify([
      { id: "theme.sunday_dread", text: "On Sundays the user tends to write that they are dreading the week ahead.", additional_metadata: { kind: "theme" } },
      { id: "theme.running", text: "Every time the user's head feels clearer, they had been running that week.", additional_metadata: { kind: "theme" } },
      { id: "thread.call_mara", text: "The user keeps meaning to call Mara back and hasn't done it.", additional_metadata: { kind: "thread" } },
    ]),
  );
  const ing = await fetch(`${BASE}/context/ingest`, { method: "POST", headers: AUTH, body: fd });
  console.log(`\n● ingest memory → ${ing.status}`);
  console.log(JSON.stringify(await ing.json().catch(() => ({})), null, 2).slice(0, 1000));

  // Indexing lags; give it a few seconds, then query.
  await sleep(8000);
  await postJson("query memory", "/query", {
    tenant_id: TENANT,
    sub_tenant_id: SUB,
    type: "memory",
    query: "It's Sunday and I'm dreading the week, I haven't run in weeks, I should call Mara.",
    max_results: 5,
  });

  console.log("\n✅ hydra:check finished");
})().catch((e) => { console.error("\n❌ error:", e); process.exit(1); });
