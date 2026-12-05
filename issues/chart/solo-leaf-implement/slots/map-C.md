# Opening map — slot C

## 1. Evidence from records

All 12 registered repos in `/home/ivan/.akrogon/config.yaml` currently use `implement: subagents`, so every solo run in the corpus is an organic **serial-solo** leaf (every wave held 1 unit, no worker sub-briefs). Direct leaves (`direct: true`, $n=4$) are excluded from both groups below.

### Outcome comparison (`issues/closed/**/state.yaml`, `review-B.md`, `plan.md`, `implementation/`, `issues/log.jsonl`, `issues/timings.jsonl`)

| Slice | Mode | Leaves ($n$) | `fix_rounds` avg (`>0`) | `review-B` Fixes avg (`>0`) | Initial `fix` verdict | Ever `failed` | Median files / LOC / units | Median `implement` min |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All 12 repos, all time | Delegated | 1,102 | 0.88 (53.7%) | 1.59 (55.6%) | 66.2% | 13.2% (145) | 13 / 655 / 3 | 21.9 |
| All 12 repos, all time | Serial-solo | 634 | 0.73 (49.1%) | 1.25 (56.3%) | 64.6% | 10.1% (64) | 6 / 340 / 1 | 4.7 |
| **All 12 repos, last 2 mo (`>= 2026-10-05`)** | Delegated | 772 | **1.08** (62.7%) | **2.08** (72.6%) | **79.1%** | **16.5%** (127) | 14 / 763 / 3 | 21.9 |
| **All 12 repos, last 2 mo (`>= 2026-10-05`)** | Serial-solo | 633 | **0.73** (49.1%) | **1.26** (56.4%) | **64.7%** | **10.0%** (63) | 6 / 340 / 1 | 4.7 |
| **akrogon only, last 2 mo (`>= 2026-10-05`)** | Delegated | 138 | 0.64 (40.6%) | 1.60 (59.8%) | 68.4% | 8.7% (12) | 10 / 443 / 3 | 16.2 |
| **akrogon only, last 2 mo (`>= 2026-10-05`)** | Serial-solo | 66 | 0.42 (28.8%) | 1.26 (57.4%) | 63.6% | 12.1% (8)\* | 6 / 177 / 1 | 7.1 |
| **Claude slot A only (`>= 2026-10-05`)** | Delegated | 83 | 0.92 (60.2%) | 2.34 (77.9%) | 85.4% | 30.1% (25) | 23 / 1,126 / 4 | 16.7 |
| **Claude slot A only (`>= 2026-10-05`)** | Serial-solo | 70 | 0.67 (47.1%) | 1.46 (62.5%) | 72.9% | 21.4% (15) | 9 / 410 / 2 | 6.2 |

\*All 8 failed `akrogon` serial-solo exits were environmental/grant/base-test blockers (date-rotted base test, missing trust grant, exhausted paid grant, locked decision), not implementation quality failures. Across all repos since `2026-10-05`, 34/234 failed transitions in delegated leaves matched worker/worktree/provider/lost/rate-limit text vs 13/92 in serial-solo.

### Size-stratified comparison (all repos, `>= 2026-10-05`, controlling for leaf size)

| Band | Mode | $n$ | Median files / LOC / units | `fix_rounds` avg | `review-B` Fixes avg | Initial `fix` verdict | Ever `failed` | Median `implement` min |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Small (`<= 150` LOC) | Delegated | 87 | 4 / 63 / 3 | 0.31 | 0.64 | 46.0% | 6.9% | 6.3 |
| Small (`<= 150` LOC) | Serial-solo | 175 | 3 / 64 / 1 | 0.37 | 0.42 | 34.3% | 5.7% | 2.2 |
| Medium (`151–500` LOC) | Delegated | 192 | 8 / 328 / 3 | 0.80 | 1.07 | 66.5% | 12.0% | 11.0 |
| Medium (`151–500` LOC) | Serial-solo | 220 | 5 / 288 / 1 | 0.71 | 0.95 | 65.0% | 8.2% | 3.6 |
| Large (`> 500` LOC) | Delegated | 492 | 25.5 / 1,348 / 4 | 1.33 | 2.70 | 89.8% | 19.7% | 32.1 |
| Large (`> 500` LOC) | Serial-solo | 237 | 16 / 1,172 / 2 | 1.03 | 2.15 | 86.9% | 14.3% | 14.3 |
| **Multi-unit (`>= 2` plan units)** | Delegated | 704 | 15 / 791 / 3 | 1.08 | 2.11 | 80.5% | 16.2% | 22.6 |
| **Multi-unit (`>= 2` plan units)** | Serial-solo | 244 | 12 / 733 / 3 | 0.83 | 1.65 | 78.2% | 13.9% | 10.0 |

### Tokens, sessions, API calls, and compactions (`>= 2026-10-05`, `~/.claude/projects/` and `~/.pi/agent/sessions/`)

| Harness & band | Mode | $n$ | Avg worker sessions (med / max) | Median total tokens (sub share) | Median output tokens | Median API calls (sub) | Main A compacted `>0` (avg) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pi, all sizes | Delegated | 460 | 3.05 (3 / 14) | 24.65M (18.8%) | 175.1k | 294 (78) | 69.3% (1.10) |
| Pi, all sizes | Serial-solo | 511 | 0.00 (0 / 1) | 10.50M (0.0%) | 72.1k | 112 (0) | 28.8% (0.44) |
| Claude, all sizes | Delegated | 83 | 4.42 (4 / 13) | 25.48M (18.8%) | 146.7k | 177 (45) | 73.5% (1.45) |
| Claude, all sizes | Serial-solo | 70 | 0.13 (0 / 5) | 13.78M (0.8%) | 64.8k | 90 (0) | 47.1% (0.63) |
| Pi, medium (`151–500` LOC) | Delegated | 133 | 2.66 (2 / 7) | 16.06M (8.9%) | 113.7k | 196 (48) | 41.4% (0.44) |
| Pi, medium (`151–500` LOC) | Serial-solo | 193 | 0.00 (0 / 0) | 11.21M (0.0%) | 73.0k | 113 (0) | 21.2% (0.22) |
| Pi, large (`> 500` LOC) | Delegated | 293 | 3.28 (3 / 14) | 34.50M (21.0%) | 239.7k | 375 (115) | 87.7% (1.49) |
| Pi, large (`> 500` LOC) | Serial-solo | 162 | 0.01 (0 / 1) | 21.18M (0.0%) | 131.5k | 192 (0) | 63.6% (1.09) |
| Claude, large (`> 500` LOC) | Delegated | 60 | 4.85 (4.5 / 13) | 38.19M (19.8%) | 188.4k | 257 (70) | 88.3% (1.85) |
| Claude, large (`> 500` LOC) | Serial-solo | 32 | 0.28 (0 / 5) | 20.45M (1.2%) | 119.0k | 124 (0) | 71.9% (1.06) |

**Key findings from records:**
- **Workers do NOT save main A from compacting.** Even inside the same size band (`> 500` LOC), delegated leaves compact main A **more** often than serial-solo leaves (87.7% vs 63.6% on Pi; 88.3% vs 71.9% on Claude), burn **39–46% more total tokens** and **49–52% more API calls**, and spawn **3–5 extra sessions per leaf (up to 14)** — directly explaining subscription usage-limit exhaustion when multiple leaves run in parallel.
- **A enters `implement` already near compaction.** Measuring A's last usage entry before the `implement` prompt timestamp (`timings.jsonl` joined to transcripts): on **Claude** ($n=152$), A enters `implement` at median **170.4k tokens** (p90 232.0k, max 264.3k; **14.5%** already compacted during `plan.synthesis`). On **Pi** ($n=250$ sample), median **108.0k tokens** (p90 163.0k, max 191.0k; **6.0%** already compacted). That is a strong independent signal for testing the memory wipe (Signpost 6a).
- **How biased this comparison is:** Strongly biased by selection — delegated leaves are ~2.2× larger unstratified (14 vs 6 files; 763 vs 340 LOC; 3 vs 1 units). Even inside the `> 500` LOC band and `>= 2`-unit slice, delegated leaves remain slightly larger (1,348 vs 1,172 LOC; 15 vs 12 files) and have inherently different graph shape (independent parallel modules vs serial-dependent files). Also, `review-B` Fix counts come from regex parsing (low-confidence exact counts; `log.jsonl` `verdict` and `state.yaml` `fix_rounds` are exact), and serial-solo leaves still delegated during `check.fix`, mixing modes on repair passes. So records **support** the hypothesis (especially on cost, API calls, session bursts, and compaction) but **cannot prove causation** without the controlled trial.

**Commands run (read-only):**
1. Outcome & size stratification: `python3` walking `repos` from `/home/ivan/.akrogon/config.yaml`, scanning `<repo>/issues/closed/**/implementation/report.md` + `state.yaml` (excluding `direct: true`), classifying `delegated` vs `serial-solo` by presence of non-repair `implementation/*.md` sub-briefs (excluding `standing|notes|repair|fix|cleared|brief-r\d`) and `serial-solo` markers in `plan.md`, joining `slug` to `<repo>/issues/log.jsonl` (first `check.review` `verdict`, `to == "failed"`, `implement -> check.review` `diff` files/LOC), `<repo>/issues/timings.jsonl` (`prompt` timestamps/sessions), and `review-B.md` initial-review `## Fix(es)` / `## F<N>` regex counts.
2. Token, API-call, worker-session, and compaction audit (`created >= 2026-10-05`): `python3` joining slot A `prompt.session` paths from `<repo>/issues/timings.jsonl` to `~/.claude/projects/*/*.jsonl` (+ `<session>/subagents/*.jsonl`, deduplicating `message.id`, counting `subtype == "compact_boundary"` / `type == "summary"`) and `~/.pi/agent/sessions/--home-ivan-.akrogon-worktrees-*/*.jsonl` (+ matching `-u<N>` worker dirs, counting `type == "compaction"`).
3. Plan-to-implement context audit (`>= 2026-10-05`): `python3` reading the last assistant `usage` (`input + cache_read + cache_creation`) and compaction count before the first `phase == "implement"` prompt `ts` in each slot A transcript.

---

## 2. Practitioner evidence (roughly 2026-09 to 2026-12, plus key 2026 anchors)

**Searches run (via `search_web`, then canonical URL + date verification via HTTP fetch):**
- `"single agent" vs "subagents" coding compaction 2026 Anthropic OR OpenAI OR Cognition OR Cursor`
- `subagents coding agents "context compaction" OR "clear context" plan implement 2026`
- `"don't build multi-agents" OR "subagents" coding agent 2026 blog engineering`
- `Claude Code subagents vs single context compaction 2026 engineering blog`
- Domain-scoped queries on `anthropic.com`, `claude.com`, `cursor.com`, `cognition.ai`, `openai.com`, `ampcode.com`, `lucumr.pocoo.org`, `simonwillison.net`, `factory.ai`, `vercel.com`, `blog.langchain.com`
- `"September 2026" OR "October 2026" OR "November 2026" OR "December 2026"` + subagents/single agent/compaction; `"stop using subagents" OR "fewer subagents"` + 2026; `"Boris Cherny" OR "Thariq Shihipar" OR "Anthropic"` + Sept–Nov 2026.

### Named practitioners & labs

| Who | When | URL | What they say |
| --- | --- | --- | --- |
| **Anthropic Applied AI (Diane Sarkis)** | **2026-10-22** | `https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop` | Folding routers, planners, and domain subagents back into one main agent loop (with progressive-disclosure skills + tool search) frequently beats subagent setups on **quality, cost, and latency**. Keep subagents only when a single loop hits measurable context-bloat degradation, for parallel tasks with disposable fresh windows, or for verification / strict permission isolation. |
| **Factory** | **2026-09-24** | `https://factory.com/articles/coding-agent-context-compaction` | Single long-running sessions work well when structured compaction keeps task constraints, modified files, validation status, rejected approaches, and the next step — and always reconciles against the live working tree/diff/test output rather than memory alone. |
| **Cursor** | **2026-09-10** & **2026-11-10** | `https://cursor.com/blog/projects` and `https://cursor.com/blog/projects-multiplayer` | Pushes **multi-agent fleets at the project level** (a coordinator directing many agents across a whole feature/migration with shared files), while relying on trained self-summarization for single long-horizon agents (`https://cursor.com/blog/self-summarization`, Federico Cassano & Sasha Rush, 2026-03-17). |
| **OpenAI** | **2026-09-10** | `https://openai.com/index/introducing-the-agents-api/` | Markets native subagents in the hosted Codex Agents API for workflow speed and eval gains; Codex docs (`https://developers.openai.com/codex/agent-configuration/subagents`) split roles into read-only `explorer` vs `worker`. |
| **Simon Willison** | **2026-09-27** & ongoing guide | `https://simonwillison.net/2026/Sep/27/2026-in-llms-so-far/` and `https://simonwillison.net/guides/agentic-engineering-patterns/subagents/` | Coding agents became daily workhorses in 2026, but multi-agent runs demand strict test discipline and spend control; subagents earn their keep mainly for disposable **exploration** (cheaper models mapping files) to protect top-level context. |
| **Cognition (Walden Yan)** *(earlier-2026 anchor)* | **2026-04-22** (updating 2025-06-12) | `https://cognition.com/blog/multi-agents-working` (and `https://cognition.com/blog/dont-build-multi-agents`) | Explicitly reaffirms that **parallel-writer swarms still do not work reliably** because parallel writers make conflicting implicit choices (style, edge cases, patterns). Most working production subagents remain **read-only**. |
| **Amp / Sourcegraph** *(earlier-2026 anchor)* | **2026-05-06** | `https://ampcode.com/news/neo` (reversing `https://ampcode.com/news/handoff`, 2025-10-23) | Reversed its "no more compaction" stance: newer frontier models handle auto-compaction well (triggered at 90% full), removing the need for manual thread handoffs; still keeps read-only specialist subagents (Oracle). |
| **Anthropic Labs (Prithvi Rajasekaran)** *(earlier-2026 anchor)* | **2026-03-24** & **2026-04-08** | `https://www.anthropic.com/research/harness-design-long-running-apps` and `https://www.anthropic.com/research/managed-agents` | For multi-hour builds, **context resets + structured disk handoff artifacts + a separate fresh-context evaluator** beat compaction alone when models show context anxiety — *and* warns to re-test every harness workaround as frontier models improve (e.g. Opus 5.5, `https://www.anthropic.com/claude-opus-5-5`). |
| **Mario Zechner (`pi`) & Armin Ronacher** *(earlier-2026 anchor)* | **2025-11-30** & **2026-01-31** | `https://mariozechner.at/posts/2025-11-30-pi-coding-agent/` and `https://lucumr.pocoo.org/2026/1/31/pi/` | Minimal single-agent core with no built-in black-box subagents; transparent context, tiny prompt, session branching/topic compaction instead. |

**Where they agree, where they disagree, and what flips the advice:**
- **Agreement (strong support for Signpost 3a + 5a):** Parallel code-writing swarms inside one coupled task incur coordination tax, conflicting implicit decisions, and token/rate-limit spikes (Anthropic Oct 2026, Cognition Apr 2026). Read-only subagents (search/log reading) and independent fresh-context reviewers (akrogon's **slot B**) remain broadly endorsed.
- **Disagreement #1 — where parallelism lives:** Cursor Projects (Sep/Nov 2026) and OpenAI Agents API (Sep 2026) lean into parallel agents at the **epic/project level**. That actually matches akrogon's model under Signpost 5a: akrogon already runs parallel **leaves** (capped at `max_active: 4`), so spawning a *second* layer of writer subagents inside a leaf duplicates parallelism where files are most tightly coupled.
- **Disagreement #2 — compaction vs hard context reset:** Amp (May 2026) and Factory (Sep 2026) bet on better compaction inside one thread; Anthropic Harness Design (Mar 2026) bets on hard resets with disk handoff artifacts. What flips it is whether the model actually suffers quality loss or context anxiety past ~150–170k tokens — exactly why Signpost 6a tests the wipe independently.
- **Confidence note:** Only 5 of the primary practitioner posts above are strictly inside 2026-09..12 (Anthropic Oct 22, Factory Sep 24, Cursor Sep 10 & Nov 10, OpenAI Sep 10, Simon Willison Sep 27); several major voices (Cognition, Amp, Mario Zechner, Armin Ronacher) published their main architectural positions earlier in 2025–2026 and did not publish major reversals in Sep–Dec 2026 that surfaced in search.

---

## 3. Synthetic trial ("taste it on a fake case")

### Proposed fake leaf
Create a throwaway Bun/TypeScript repo (~15 existing files, ~1,500 LOC, with `bun test`, `tsc --noEmit`, and `prettier` matching `akrogon`'s `issues/config.yaml`) — e.g. a small local event-pipeline CLI + HTTP tool (`evpipe`) with existing storage, config, and CLI scaffolding. Enough existing code that `plan.synthesis` must genuinely read the repo and build real context (~80k–130k tokens), not a toy 2-file fixture.

**Leaf task (3 mostly independent units + 1 shared seam, ~350–500 LOC diff, 7 done-criteria):**
- **U1 (Ingestion module, `src/ingest.ts`, `src/schema.ts`):** NDJSON batch ingestion, strict schema validation, dedupe by `(source, id)` keeping the latest timestamp, structured per-line rejection records.
- **U2 (Query/rollup module, `src/query.ts`, `src/format.ts`):** Time-windowed rollup (`--since`, `--until`, `--group-by`), exact nearest-rank p50/p95 latency, empty-window and invalid-range handling.
- **U3 (CLI + HTTP wiring + docs, `src/cli.ts`, `src/http.ts`, `AREA.md`):** `ingest` and `report` commands plus `/api/report` JSON/CSV response with shared error envelope and exit codes.
- **Wave structure:** Wave 1 = `U1` + `U2` (disjoint paths, shared read-only types in `src/types.ts` — exercises real parallel workers and tests cross-unit seam coherence such as timestamp tie-breaking affecting p95); Wave 2 = `U3` (depends on U1 + U2).

### Three arms from one frozen plan (`P0`)
Run `plan.synthesis` **once** to produce a single frozen `plan.md` + committed red criterion tests at SHA `P0`:
1. **Arm 1 — Delegated waves (`implement: subagents`, warm from `plan.synthesis`):** Baseline. Continues A's post-plan session (`pi` session copy or `claude --resume <id> --fork-session`) and runs Wave 1 (2 worker worktrees) + Wave 2 (1 worker worktree).
2. **Arm 2 — A alone, no wipe (`implement: inline`, warm from `plan.synthesis`):** Branches from the *same* post-plan session at `P0`; A implements U1 -> U2 -> U3 sequentially with no workers.
3. **Arm 3 — A alone, wiped (`implement: inline`, fresh seat after `plan.synthesis`):** Starts a brand-new slot A seat at `P0` reading only `brief.md`, `design.md`, `plan.md`, and the worktree; A implements U1 -> U2 -> U3 sequentially with no workers.
- **Blind evaluation:** Run the exact same slot B (`codex`, `gpt-6.1-sol`, high) blind `check.review` on each arm's handed-off head (with `review-A.md` and `implementation/report.md` scrubbed of arm labels or reviewed against the diff + `plan.md` + `brief.md`).
- **Harness choice:** Run the 3 arms on the primary slot A harness (`claude` `claude-opus-5-5` medium) — and optionally repeat Arms 1 & 3 on `pi` if testing the operator's `pi` subscription rate-limit pain directly.

### What is measured
1. **Review quality (primary, Signpost 1a):** Slot B initial verdict (`ready`/`nits`/`fix`), count & category of `Fixes` (flagging cross-unit integration mismatches vs missed criteria vs mechanical bugs), and `fix_rounds` to reach `ready`.
2. **Tokens & compaction:** Main A + all worker/subagent input, cache-read, cache-write, output tokens, API call count, peak context size, and compaction count — parsed from `~/.claude/projects/` or `~/.pi/agent/sessions/` via the same logic as `skills/chart-issues/scripts/chart-usage.ts`.
3. **Wall time:** Active `implement` duration, `check.review` duration, and `run-check` durations from the trial repo's `issues/timings.jsonl`.
4. **Subscription usage & burst pressure:** Total sessions spawned, peak concurrent sessions, any 429/rate-limit/retry events, and manual before/after check of the provider's subscription usage gauge (since subscription % meters are not written to local JSONL).

### How it runs with existing machinery & estimated cost
- **Machinery:** Register the throwaway repo in an isolated `AKROGON_HOME` (or a temporary entry removed afterward so `akrogon`'s real ledgers stay clean), with `checks: format, test, typecheck`. Use existing `akrogon phase`, `akrogon verify`, `akrogon run-check`, `hc` seats, and existing host logins (`claude` / `pi` / `codex`) — zero new keys or code required to run the trial.
- **Estimated cost (1 full 3-arm run = 1 plan + 3 implements + 3 blind B reviews):** Using Part 1 medians for medium `151–500` LOC leaves, ~16M tokens (Arm 1) + ~12M (Arm 2) + ~12M (Arm 3) + ~9M (3 B reviews) ≈ **45–55M total tokens** (mostly cached input), ~300–400k output tokens — roughly **$15–$30 API-equivalent** (or covered by existing subscriptions), ~45–60 min wall time. Roughly 2× if run on both `claude` and `pi`.

### What the synthetic trial CANNOT prove
- **Statistical win rate ($n=1$ per arm):** One task shows mechanics, failure shape, and token/session multiplier, not statistical significance; one lucky or unlucky choice flips 0 vs 1 Fix.
- **Large-leaf compaction ceiling (`> 1,000` LOC / 25+ files):** A medium fake leaf won't stress whether a wiped solo A degrades after multiple in-implement compactions on giant leaves.
- **Legacy repo coupling & flaky checks:** Clean greenfield code lacks the historical traps and test flakiness of `framework` or `akrogon`.
- **Multi-leaf subscription burst limits:** Running 1 leaf alone won't trigger the 4 leaves × 3 workers = 12–16 concurrent session burst; it only measures the per-leaf session/call multiplier to extrapolate from.
- **Average `plan.md` sensitivity:** All 3 arms inherit one plan's quality; an unusually sharp (or vague) plan shifts Arm 3's advantage.

---

## 4. Memory wipe between `plan.synthesis` and `implement` on existing `hc` commands

Today (`src/next.ts` `dispatchSlot` + `src/phase.ts` `commitMove`): when A runs `akrogon phase <slug> implement --slot A`, `commitMove` clears `done`, `prompted`, `delivery_error`, `attempts`, `lost`, and keeps `state.seat.A`. `phaseWake` sees A is still `working` and exits; when A finishes its turn, `akrogon listen` wakes `next`, and `dispatchSlot` sees live idle A with `prompted.A === undefined` and calls `send()` into the **same** live session.

### Option A (Recommended under Signpost 7a): Kill and restart seat A (`end()` + `startSeat()`)
Uses only existing `hc` commands (`hc kill`, `hc rm`, `hc run`, `hc send` for `agy`) already wrapped in `src/hc.ts` and `src/seat.ts`:
- **Code that changes:**
  1. `src/state.ts` (`stateSchema`): add optional persisted flag `reset_seat: z.record(slotSchema, z.boolean()).default({})` (or `wipe_before_prompt` per slot).
  2. `src/phase.ts` (`commitMove` and the `plan.synthesis -> implement` branch): set `reset_seat: { A: true }` **only** when `recorded.phase === 'plan.synthesis' && to === 'implement' && recorded.direct !== true`; clear `reset_seat: {}` on every other phase move.
  3. `src/next.ts` (`dispatchSlot`):
     - When `seat` is live and `status === 'idle' || status === 'done'` and `state.reset_seat[slot] === true`: `await end(place.session, seat.address)`, save state clearing `seat[slot]`, `reset_seat[slot]`, `prompted[slot]`, `delivery_error[slot]`, then run `startSeat(...)` with the `implement` prompt and log the `prompt` timing row.
     - When `seat === undefined || seat.state === 'finished' || recoveredShellSeat(seat)` and `recorded.reset_seat[slot] === true`: treat as an interrupted intentional reset — skip `seat_lost` and `lost[slot] += 1`, clear `reset_seat[slot]`, clean up if finished, and call `startSeat(...)`.
  4. *(Recommended companion fix in `src/next.ts` / `src/phase.ts`)*: backfill `akrogon.transcript` / `timings.jsonl` session resolution for `claude` seats whose session file did not yet exist at `startSeat` confirmation time (see below).
- **Harness compatibility:** Identical across all four harnesses because `startSeat` already boots `claude`, `codex`, `pi` (with a fresh `--session-id <uuid>`), and `agy` (trust dialog + `agyTask` idle-wait + `send`), places the new pane into `state.tab` (`place()`), and proves start via `firstTask`.
- **Trade-off:** Loses `plan.synthesis` scrollback in the live Herdr pane (transcript stays on disk) and pays ~2–5s process startup.

### Option B: Type `/clear` or `/new` in place (`hc keys`, `skills/chart-issues/scripts/door-reset.ts` style)
- **Why it is fragile for unattended managed seats across all 4 harnesses:**
  - `hc keys` returns immediately with no confirmation that `/clear` (`claude`/`agy`) or `/new` (`codex`/`pi`) finished resetting (`door-reset.ts` explicitly notes *"It confirms nothing after the reset"*).
  - Harness TUI updates (autocomplete menu eating `enter`, confirmation dialogs, keybinding drift) can silently glue the `implement` prompt onto `/clear` or into the old session.
  - `pi` transcript tracking breaks unless the seat itself republishes `akrogon.transcript` (see `src/transcript.ts` `transcriptFor`).
  - Only advantage: keeps the same Herdr pane/scrollback and could work on a shared chart-door terminal (`direct` leaf).

### Failure modes and how Option A avoids each

| Failure mode | What could break | How Option A avoids it |
| --- | --- | --- |
| **Lost seat (`lost.A` / `seat_lost`)** | If `next` crashes between `end(oldA)` and `startSeat(newA)`, next wake sees `ref !== undefined && seat === undefined`, logs a false `seat_lost`, and charges `lost.A += 1` (3 strikes fails the leaf). | Keep `reset_seat.A = true` on disk until `end()` completes and `seat.A` is cleared. On a missing/finished seat with `reset_seat.A === true`, skip `seat_lost` and `lost.A` increment, clear `reset_seat.A`, and start the fresh seat. |
| **Prompt delivered into old conversation** | Prompt sent while old A is still finishing `plan.synthesis`, or `send()` racing ahead of `/clear` in Option B. | Gate `end()` on `status === 'idle' || status === 'done'` (so `phaseWake` while A is `working` does nothing); check `reset_seat[slot]` *before* `deliver()`; `await end()` (both `hc kill` and `hc rm`) before `startSeat()` passes `implement` to the new process. Old process is dead before the prompt exists. |
| **Transcript tracking (`src/transcript.ts`)** | (1) Option B leaves `pi`'s `/proc` `--session-id` pointing at the pre-wipe file unless the skill runs `scripts/transcript.ts`. (2) **Existing bug found in Part 1:** in 150/152 Claude leaves, `transcriptFor()` returned `null` right after `startSeat` because Claude hadn't written `<config>/sessions/<pid>.json` yet; with seat reuse, `implement` later captured it, whereas kill+restart would leave *both* `plan.synthesis` and `implement` `prompt.session` rows `null`. | Kill+restart mints a fresh terminal, fresh PID, and fresh `pi --session-id` (zero stale `akrogon.transcript` label). Fix the Claude `null` gap by resolving/caching `transcriptFor()` lazily in `observeBusy` and/or recording it in `logMove` (which already runs when A finishes the phase and its session file exists). |
| **Turn counting (`prompted.A`, `attempts.A`, `silentEnd`)** | In Option B, `/clear` can bump `seat.turn` on the same `address`, tripping `prompted.turn < seat.turn` and charging a fake silent-end `attempts.A += 1`. | Kill+restart creates a new `seat.address` at `turn = 0`; `commitMove` clears `prompted: {}` and `startSeat` overwrites `seat.A`, clears `prompted.A`/`delivery_error.A`, and writes `{ turn: started.turn, address: newAddr }`. Old and new addresses never collide. |
| **Direct leaves (`direct: true`, chart door is A)** | Killing A would kill the operator's chart door; `direct` leaves also start directly at `implement` with no `plan.synthesis` phase. | Set `reset_seat.A` **only** on `plan.synthesis -> implement` when `state.direct !== true`. `dispatchLeaf` (`src/next.ts`) already exits early for `direct === true` and never starts, prompts, or kills direct seats. |
| **Empty-tab / name / capacity edge cases** *(extra check)* | (1) Ending A frees `seatName` only after `hc rm`. (2) If A was the sole pane in `state.tab`, verify `herdr-app` adopts new A's `herdr.tab` label cleanly in `place()`. (3) If `startSeat` fails after `end()`, `live` becomes `false` so `allocate()` re-checks capacity (safe: leaf waits for capacity rather than corrupting state). (4) Slot B does not exist at `plan.synthesis -> implement`, and even on recovery B runs with `outlive: true`. | `end()` awaits `hc kill` then `hc rm` before `startSeat()`. Add an explicit fixture test covering tab re-adoption after `end(A) -> startSeat(A)` with an open fake `herdr-app` window. |

---

## 5. `plan.md` for a wiped A, and what changes under signposts 3a and 4a

### What `plan.md` must hold so a wiped A can implement alone
`skills/plan-issue/SKILL.md` (`## plan.synthesis`) already requires `D1...Dn` decisions, read-first paths, needed interfaces, criterion-to-observation proof table, condition-trace cases, doc checklist, and committed red criterion tests. When A is wiped before `implement` (and writes no sub-briefs), `plan.md` must also carry the concrete execution handoff that used to live in A's working memory or `brief-template.md`:
1. **File-by-file change list and exact interface shapes** — exact files to create/edit and the function signatures, schemas, or config keys they expose/consume (moved from `brief-template.md` `## 4. Change list and needed interfaces`).
2. **One existing pattern to copy per surface** — concrete reference file/function in the repo so wiped A matches local conventions without re-scanning dozens of files (moved from `brief-template.md` `## 3. Read-first list`).
3. **Ordered implementation steps with per-step targeted test commands** — the narrowest fast command to run after each step so A iterates red-to-green before running full `checks` (moved from `brief-template.md` `## 6. Ordered steps` and `## 7. Commands`).
4. **Do-not list, invariants, and rejected approaches discovered during planning** — explicit non-obvious constraints and pitfalls traced while writing the plan/tests so wiped A does not repeat dead ends or break repo invariants (aligned with Factory's 2026-09-24 handoff finding).
5. **Committed red-test inventory** — exact test file paths, commit SHA, and red test names committed by `plan.synthesis` so wiped A immediately knows what is locked under `Test-Change:`.
6. **Stay concise** — structured bullets/tables, no pasted code implementations, so fresh A starts lean (target well under ~15–20k tokens read on boot instead of 170k carried over).

### What goes away vs what stays under Signposts 3a and 4a
- **Goes away NOW for `inline` leaves (and `akrogon` once flipped to `implement: inline`):**
  - **In `akrogon/issues/config.yaml`:** `implement: subagents` -> `implement: inline` (`max_active: 4` is already landed).
  - **In `skills/plan-issue/SKILL.md` (`## plan.synthesis`):** When `akrogon config` prints `implement: inline`, skip wave partitioning, disjoint-owned-path rules, shared-test-resource wave splitting, up-to-3-per-wave caps, and serial-solo detection; write one ordered step list instead.
  - **In `skills/implement-issue/SKILL.md` (`## implement`, `## check.fix`, `## Shared context`):** In `inline` mode, A writes zero sub-briefs (`implementation/brief-*.md`), creates zero worker worktrees (`<worktree_store>/<slug>-u<N>`), does zero cherry-pick landing, runs no overlap waves, and repairs **both `implement` and `check.fix`** itself (removing the asymmetry where serial-solo leaves still delegated in `check.fix`). State explicitly that read-only helper/search subagents remain allowed (Signpost 3a).
- **STAYS during the 4a bake-in (removed only in a follow-up chart after pilot):**
  - `src/config.ts` keeps `implement: z.enum(['subagents', 'inline'])` so client repos stay untouched and `subagents` remains an opt-in switch (4a).
  - `skills/implement-issue/worker-protocol.md` and `skills/implement-issue/brief-template.md` remain on disk because both opt-in `implement: subagents` (4a) and `implement-issue` `## Standalone` (3a) still use them.
  - `src/phase.ts`'s guard refusing moves while worker worktrees remain stays harmlessly in place while opt-in `subagents` exists.

---

## 6. Forks to answer and lifetime pitfalls

### Forks this chart must answer (one line each)
1. **Synthetic trial verdict on workers vs A alone:** Does A alone beat or tie delegated subagent waves on review Fixes (1a) while cutting tokens/API calls/concurrent sessions on the fake leaf?
2. **Synthetic trial verdict on memory wipe (6a):** Does A alone *with* a post-plan wipe beat or tie A alone *without* a wipe on review Fixes and tokens, so we know whether to ship solo only, wipe only, or both?
3. **Trial harness scope:** Run the 3-arm fake leaf on `claude` (`claude-opus-5-5`) only, or also on `pi` to directly observe `pi` subscription usage limits?
4. **Reset mechanism:** Implement the `plan.synthesis -> implement` memory wipe via `end()` + `startSeat()` kill-and-restart (recommended) or `hc keys` `/clear`/`/new` in place?
5. **Reset opt-in scope:** Enable the `plan.synthesis -> implement` memory wipe for all leaves in `akrogon`, gate it on a config switch (e.g. `reset_before_implement` or tied to `implement: inline`), or roll out behind `issues/config.yaml` first?
6. **Global default in `src/config.ts`:** Under 4a (akrogon first, client repos untouched), keep `repoSchema`'s default `implement: 'subagents'` and set `implement: inline` in `akrogon/issues/config.yaml`, or flip the schema default and explicitly pin client repos?
7. **`plan.md` format for `inline` leaves:** Add the self-contained handoff checklist (`patterns`, `per-step commands`, `do-not/invariants`, `red-test SHA`) only when `implement: inline`, or for all leaves?
8. **Claude `prompt.session: null` tracking fix:** Fix `transcriptFor` backfill during this work so pre- and post-wipe Claude transcripts are reliably recorded in `timings.jsonl`, or leave for a separate issue?
9. **Charting leaf-size guidance (5a):** Add an explicit leaf-splitting rule to `chart-issues` (e.g. split independent 3+ part work into separate leaves now that `implement` is solo and `max_active: 4`), or leave charting heuristics unchanged until pilot data arrives?

### Lifetime pitfalls and what removes each
- **Pitfall: Bundling solo execution and memory wipe into one unseparated test or leaf.** If quality drops, you cannot tell whether solo or the wipe caused it (violates 6a). *Removed by:* 3-arm trial (`subagents` vs `solo-warm` vs `solo-wiped`) and shipping the `implement: inline` skill/config flip and the `hc` seat-reset mechanism as separately toggleable / separately landed changes.
- **Pitfall: `plan.md` bloat after wiping A.** Trying to compensate for the wipe by pasting whole code snippets into `plan.md` recreates context bloat and duplicates code into Markdown. *Removed by:* requiring pointers (file paths, symbol signatures, one pattern-to-copy, targeted test commands, short do-not list) and forbidding code implementations in `plan.md`.
- **Pitfall: False `seat_lost` failures or orphaned terminals on mid-reset crashes.** Ending A and crashing before `startSeat` trips the 3-strike `lost.A` limit or leaks an unrecorded process. *Removed by:* persisting `reset_seat.A` in `state.yaml` across `end()`, exempting `reset_seat.A` from `seat_lost`/`lost.A`, and covering crash-between-kill-and-start in a real-`hc` fixture test.
- **Pitfall: Breaking `direct` leaves (killing the chart door) or `failed -> implement` operator recovery (wiping a manually-fixed seat unexpectedly).** *Removed by:* setting `reset_seat.A` strictly on the `plan.synthesis -> implement` transition when `state.direct !== true` and testing both paths.
- **Pitfall: Losing Claude transcript paths in `timings.jsonl` after kill+restart.** Because `startSeat` logs `prompt` before Claude writes `<config>/sessions/<pid>.json`, both `plan.synthesis` and `implement` rows would show `session: null`, blinding post-pilot token checks. *Removed by:* resolving `transcriptFor` lazily in `observeBusy` / `logMove` and testing that post-pilot transcripts stay linked.
- **Pitfall: Over-interpreting an $n=1$ synthetic leaf.** Treating one fake case as statistical proof could hide degradation on `> 1,000` LOC production leaves. *Removed by:* keeping `implement: subagents` opt-in under 4a, measuring the next ~15–20 real `akrogon` pilot leaves (`fix_rounds`, `review-B` Fixes, tokens, compactions) before a later chart deletes the worker path.
- **Pitfall: Unintentionally restricting read-only helper agents or breaking `Standalone`.** Blanket "no subagents" wording in `implement-issue` would violate 3a and break `Standalone` or Claude's Explore helper. *Removed by:* scoping the prohibition explicitly to akrogon's worker sub-briefs / worker worktrees in `inline` leaf lifecycle passes while keeping `Standalone`, `worker-protocol.md`, `brief-template.md`, and read-only helpers intact.
