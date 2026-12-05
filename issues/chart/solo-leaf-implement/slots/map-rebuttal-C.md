# Map rebuttal — slot C

1. **Concurrent sessions overstated (`## Records verdict`):** The map says a delegated leaf holds *"a median 3 to 4 extra sessions open at once, up to 14 (B, C)."* In `map-C.md`, 3–4 (max 14) is **total** worker sessions spawned across waves and repairs, not simultaneous; `skills/implement-issue/worker-protocol.md` (`## Launch and return`) caps concurrency at **3 workers per wave**. Change to "spawns a median 3–4 worker sessions per leaf (up to 14), up to 3 concurrent per wave."

2. **Compaction-vs-wipe split and OpenAI counter-voice missing (`## Practitioners`):** Add **Factory** (`2026-09-24`, `https://factory.com/articles/coding-agent-context-compaction`, structured compaction + reconciling against the working tree), **Amp** (`2026-05-06`, `https://ampcode.com/news/neo`, compaction-first), and **OpenAI Agents API** (`2026-09-10`, `https://openai.com/index/introducing-the-agents-api/`, native Codex subagents). Without them, `## Practitioners` omits the compaction-vs-wipe disagreement (Signpost 6a) and OpenAI's push for subagents.

3. **One-line flip omits `plan-issue` wave rules (`## plan.md and the cut`):** `src/config.ts` (`repoSchema`) parses and prints `implement` via `akrogon config` (say "dispatch does not branch on it," not "no code reads it"). More importantly, `skills/plan-issue/SKILL.md` (`## plan.synthesis`) still demands wave/disjoint-path grouping even under `implement: inline`, and `skills/implement-issue/SKILL.md` (`## implement`) needs explicit wording keeping read-only helper agents allowed (Signpost 3a).

4. **Missing wipe edge case (`## Wipe`):** Add checking `herdr-app` tab re-adoption in `src/seat.ts` (`place()`) after `end()` removes the sole terminal in `state.tab`, and confirming `end()` (`src/hc.ts`) finishes `hc rm` before `startSeat()` reuses `seatName`.

5. **Minor mis-attributions (`map-C.md`):** Remove `C` from "hidden tests" (`## Trial`) and "progress mark" (`## plan.md and the cut`); add `C` to Diane Sarkis, Cognition, Cursor Projects, and `/clear` rejection reasons.
