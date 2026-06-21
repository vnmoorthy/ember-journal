import Anthropic from "@anthropic-ai/sdk";

// ── Ember's voice (server-side) ───────────────────────────────────────────────
// Re-voices the deterministic reflection skeleton into warm, specific prose, using
// ONLY the memories retrieved by the engine. It can never change which memories were
// recalled (that's decided deterministically) — it only changes the wording. No key,
// or any failure ⇒ the skeleton is returned unchanged, so the demo always works.
//
// Providers (both optional):
//   • Anthropic  — ANTHROPIC_API_KEY (default model: claude-haiku-4-5).
//   • Nebius     — NEBIUS_API_KEY + NEBIUS_BASE_URL + NEBIUS_MODEL (OpenAI-compatible).

const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY ?? "";
const ANTHROPIC_MODEL = process.env.REFLECT_MODEL ?? "claude-haiku-4-5-20251001";
const NEBIUS_KEY = process.env.NEBIUS_API_KEY ?? "";
const NEBIUS_BASE = process.env.NEBIUS_BASE_URL ?? "https://api.studio.nebius.com/v1";
const NEBIUS_MODEL = process.env.NEBIUS_MODEL ?? "meta-llama/Meta-Llama-3.1-70B-Instruct";

interface Recalled {
  label: string;
  detail?: string;
  kind: string;
}

const SYSTEM = `You are Ember, a warm, perceptive journaling companion who remembers.
The user just wrote tonight's entry. You are given MEMORIES retrieved from their past entries,
and a DRAFT reflection that is already factually correct.
Rewrite the draft as a warm, specific reflection of 3–5 short sentences that connects tonight to
their past — name the recurring pattern, the person, and the open thread, using ONLY the memories
provided. RULES:
- Never invent facts, dates, names, or events that are not in the memories.
- Sound like a close friend who actually remembers — not a therapist, not a chatbot. No clichés
  ("I hear you", "it's valid"), no diagnosis, no advice-listing.
- Warm, plain, specific. End with ONE gentle, concrete question.
Return ONLY JSON: {"lines": ["sentence", "sentence", ...]} (2–5 lines).`;

const anthropic = ANTHROPIC_KEY ? new Anthropic({ apiKey: ANTHROPIC_KEY }) : null;

function userPrompt(entry: string, skeleton: string[], recalled: Recalled[]): string {
  const mem = recalled.length
    ? recalled.map((r) => `- (${r.kind}) ${r.label}${r.detail ? `: ${r.detail}` : ""}`).join("\n")
    : "(none)";
  return `TONIGHT'S ENTRY:\n"${entry}"\n\nMEMORIES RECALLED:\n${mem}\n\nDRAFT REFLECTION:\n${skeleton.join("\n")}`;
}

function parseLines(text: string, fallback: string[]): string[] {
  try {
    const m = text.match(/\{[\s\S]*\}/);
    const obj = JSON.parse(m ? m[0] : text) as { lines?: string[] };
    return Array.isArray(obj.lines) && obj.lines.length ? obj.lines : fallback;
  } catch {
    return fallback;
  }
}

async function viaAnthropic(entry: string, skeleton: string[], recalled: Recalled[]): Promise<string[]> {
  const msg = await anthropic!.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: 500,
    system: SYSTEM,
    messages: [{ role: "user", content: userPrompt(entry, skeleton, recalled) }],
  });
  const text = msg.content.map((c) => (c.type === "text" ? c.text : "")).join("");
  return parseLines(text, skeleton);
}

async function viaNebius(entry: string, skeleton: string[], recalled: Recalled[]): Promise<string[]> {
  const res = await fetch(`${NEBIUS_BASE}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${NEBIUS_KEY}` },
    body: JSON.stringify({
      model: NEBIUS_MODEL,
      max_tokens: 500,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: userPrompt(entry, skeleton, recalled) },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`nebius ${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return parseLines(data.choices?.[0]?.message?.content ?? "", skeleton);
}

export const reflectVoice = {
  provider(): "anthropic" | "nebius" | "deterministic" {
    if (anthropic) return "anthropic";
    if (NEBIUS_KEY) return "nebius";
    return "deterministic";
  },
  async voice(entry: string, skeleton: string[], recalled: Recalled[]): Promise<string[]> {
    if (!skeleton.length) return skeleton;
    if (anthropic) return viaAnthropic(entry, skeleton, recalled);
    if (NEBIUS_KEY) return viaNebius(entry, skeleton, recalled);
    return skeleton;
  },
};
