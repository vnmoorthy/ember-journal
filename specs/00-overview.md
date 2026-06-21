# Spec 00 — Overview & demo script

## Pitch (one line)
Ember — a journaling companion that remembers your inner life and reflects back the
patterns you can't see. Built on HydraDB.

## Why it fits the brief
The hackathon theme is *agents people actually want to use*, on a memory layer. Ember is
something you'd open every night, and it is **useless without its memory** — strip the
memory and it's a generic "that sounds hard" bot. Memory isn't a feature; it's the product.

## The 60-second demo (rehearse this)
1. The panel — **"What Ember remembers"** — is already full of a month of entries and
   derived patterns, persisted in HydraDB (badge reads **HydraDB**).
2. Click **"use tonight's entry"** → **Reflect with Ember**. It connects tonight to your
   past: the recurring Sunday dread, the running you've dropped, the call to Mara you keep
   putting off. The **"drawing on"** chips are the memories HydraDB's `/query` recalled.
3. Flip **Memory OFF** and reflect again on the same entry: a generic, kind-stranger reply,
   no recall. The records are still in the panel — Ember just stopped reading them.
4. (Optional) `npm run hydra:check` on a second screen to show the raw ingest + query.

## Judging-criteria mapping
- **Best Use of Memory** — memory is the mechanic; HydraDB does persistence + semantic recall.
- **Best Agent People Love** — a warm nightly companion that notices what you can't.
- **Best Overall** — a complete, polished, genuinely useful product about a real human.
- **Most Creative** — reflective AI with a visible memory ledger and an honest on/off proof.
