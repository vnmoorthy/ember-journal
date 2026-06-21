import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hydra } from "./hydra";
import { reflectVoice } from "./reflect";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = Number(process.env.PORT ?? 8787);

// ── Health ────────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, hydra: hydra.configured(), narrator: reflectVoice.provider() });
});

// ── HydraDB memory proxy (v2) ───────────────────────────────────────────────
// The key never leaves the server. If HydraDB isn't configured/ready, /health
// reports ok:false and the browser uses its local store + deterministic recall.
app.post("/api/hydra/health", async (_req, res) => {
  res.json({ ok: await hydra.health(), configured: hydra.configured() });
});
app.post("/api/hydra/ingest", async (req, res) => {
  try {
    res.json(await hydra.ingest(String(req.body.sub ?? "you"), req.body.memories ?? []));
  } catch (e) {
    res.status(502).json({ ok: false, error: String(e) });
  }
});
app.post("/api/hydra/recall", async (req, res) => {
  try {
    res.json({ chunks: await hydra.recall(String(req.body.sub ?? "you"), String(req.body.query ?? ""), Number(req.body.max ?? 6)) });
  } catch (e) {
    res.status(502).json({ chunks: [], error: String(e) });
  }
});

// ── Reflection (optional LLM voice for Ember) ───────────────────────────────
app.post("/api/reflect", async (req, res) => {
  const skeleton: string[] = Array.isArray(req.body.skeleton) ? req.body.skeleton : [];
  try {
    res.json({ lines: await reflectVoice.voice(String(req.body.entry ?? ""), skeleton, req.body.drawingOn ?? []) });
  } catch {
    res.json({ lines: skeleton }); // deterministic fallback — recalled memories unchanged
  }
});

// ── Serve the built client in production (single deployable) ────────────────
const dist = path.join(__dirname, "..", "dist");
app.use(express.static(dist));
app.get("*", (_req, res) => {
  res.sendFile(path.join(dist, "index.html"), (err) => {
    if (err) res.status(200).send("Run `npm run dev` for the client, or `npm run build` first.");
  });
});

app.listen(PORT, () => {
  console.log(`🕯  Ember server on http://localhost:${PORT}`);
  console.log(`    HydraDB: ${hydra.configured() ? "configured" : "not configured (client uses local store)"}`);
  console.log(`    Narrator: ${reflectVoice.provider()}`);
});
