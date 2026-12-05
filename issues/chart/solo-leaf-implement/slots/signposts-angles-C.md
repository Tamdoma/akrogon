# Signposts angles — slot C

## 1. Every direction the session could take

### Execution model (subagents vs solo)
1. **Keep subagents as default (status quo)** — keep `implement: subagents` with serial-solo only when every wave has 1 unit, and delegated repairs in `check.fix`.
2. **Drop subagents everywhere in akrogon** — make solo the only mode across `implement`, `check.fix`, `direct` leaves, and `Standalone`; remove `implement: subagents`, `worker-protocol.md`, `brief-template.md`, worker worktrees, cherry-pick landing, and wave-overlap rules.
3. **Flip default to solo, keep `implement: subagents` as opt-in** — change `src/config.ts` (`implement` key) default and repo configs to `inline`, keeping worker delegation available per repo (or per leaf) during bake-in or for special cases.
4. **Threshold / adaptive hybrid** — run solo by default and delegate only when a concrete trigger hits (e.g. wave width above N units, leaf size/file cap, or slow-run overlap where a worker can run beside an hours-long live check).
5. **Drop subagents in `implement` only, keep them in `check.fix` (or unify both)** — A implements the leaf alone from a fresh context, while multi-finding `check.fix` still delegates disjoint fixes (or drop delegation in `check.fix` too, removing today's split where a serial-solo leaf still delegates repairs).
6. **Standalone & direct leaves** — decide separately whether `implement-issue` `## Standalone` (no `plan-issue` phase, no config read) and `akrogon direct` (chart door acting as A starting at `implement`) stay delegated, go solo, or diverge.
7. **Formal worktree workers vs ad-hoc subagents** — distinguish removing akrogon's wave/sub-brief/worktree worker protocol from banning harness-native read-only exploration subagents (e.g. Claude's Agent tool) during `plan.synthesis` or `implement`.

### Planning (`plan-issue` / `plan.synthesis`)
8. **Self-contained plan for cold-start solo A** — tighten `plan.md` so a freshly cleared A gets every decision, file boundary, interface, edge note, and proof command it needs without re-exploring the codebase or bloating the plan into code.
9. **Remove wave-partitioning ceremony** — if parallel workers go away (or become opt-in), drop disjoint-owned-path and shared-resource wave grouping from `plan.synthesis` in favor of a single ordered checklist.
10. **Test-authoring boundary** — keep red criterion tests committed at the end of `plan.synthesis` (a context reset then gives clean separation between test writing and implementation) vs keeping planning and test writing in the same warm context as implementation.

### Context reset and `herdr-core` (`hc`) mechanics
11. **No reset (warm continuation)** — keep today's `src/next.ts` (`dispatchSlot`) behavior where A keeps one live session from `plan.synthesis` into `implement`, relying on prompt caching and modern compaction rather than paying a cold re-read.
12. **Reset via `hc` kill + respawn in `akrogon`** — when A finishes `plan.synthesis` and goes idle, `dispatchSlot` ends A's terminal (`end()`) and spawns a fresh seat (`startSeat()`) in the same leaf tab for `implement`. Works identically across `claude`, `codex`, `pi`, and `agy` with a clean new transcript, at the cost of losing `plan.synthesis` scrollback in the live pane.
13. **In-place reset via `hc keys` (`door-reset.ts` style)** — keep the same terminal/pane alive and inject `/clear` (`claude`/`agy`) or `/new` (`codex`/`pi`) after turn end, then send the `implement` prompt. Preserves pane scrollback and can also cover `direct` leaves (where A is the shared chart door), but relies on harness-specific TUI commands and transcript-rotation checks.
14. **Reset at other phase boundaries too** — reset only at `plan.synthesis -> implement`, or also clear A before `check.review` (fresh-eyes self-review) and/or before `check.fix`.
15. **`akrogon`-only vs `herdr-core` change** — orchestrate reset using existing `hc` commands inside `akrogon`, or add a native reset/respawn primitive in `herdr-core` itself.
16. **Harness uniformity vs per-harness policy** — enforce one execution/reset rule across all 4 configured harnesses (`claude`, `codex`, `pi`, `agy`), tune primarily for the main slot A harness (`claude`), or allow per-harness settings.

### Proving the hypothesis and acting on the result
17. **Observational evidence only** — compare historical delegated leaves vs serial-solo leaves across closed repos, timings, logs, and transcripts.
18. **Historical evidence + controlled live A/B trials** — because most historical runs used `pi` and older models/compaction while the claim cites the last two months, replay a small set of real multi-unit leaves on current slot A (`subagents` vs `solo + reset`, and optionally `solo warm`) to separate execution mode from context reset.
19. **Canary rollout** — enable `implement: inline` (+ reset) on 1–2 active repos first and judge on real incoming leaves before deleting worker machinery.
20. **Metric priority** — decide what wins when metrics conflict: quality/reliability (review pass rate, `fix_rounds`, worker/cherry-pick/scratchpad failures), wall-clock speed (parallel waves and slow-run overlap), or token cost and process simplicity.
21. **If disproved or mixed** — stop with a findings report, pivot to fixing the specific bottlenecks evidence shows (e.g. context reset alone, tighter wave thresholds, scratchpad isolation), or still ship the solo+reset path behind `implement: inline`.

---

## 2. Proposed signposts questions

### Q1. When outcomes trade off, what defines "better"?
- **A. Quality and reliability first (Recommended):** Prefer higher first-pass review pass rate, fewer `fix_rounds`, and fewer worker/worktree/merge failures; accept modestly slower wall-clock time on wide leaves.
- **B. Wall-clock speed first:** Keep parallel wave speedup and slow-run overlap; drop subagents only if solo matches or beats elapsed time too.
- **C. Token cost and process simplicity first:** Cut token overhead and delete worker/wave complexity as long as quality stays at least equal.
- **Steers:** How mixed evidence is called, whether slow-run overlap and wide-wave escape hatches survive, and how much `plan-issue` / `implement-issue` can be simplified.

### Q2. What proof bar do you want before changing the lifecycle?
- **A. Repo history + small capped live A/B on current slot A (Recommended):** Analyze existing logs/transcripts for failure modes and overhead, then run a small paired trial (e.g. 3–5 recent multi-unit leaves: subagents vs solo+reset, and warm vs cleared if needed) on current slot A before deciding.
- **B. Existing repo data and transcripts only:** No paid live A/B runs; decide from historical delegated vs serial-solo data and validate live via a canary rollout later.
- **C. Multi-harness live A/B:** Spend budget to benchmark across `claude`, `pi`, and `codex` (and warm vs cleared solo) before deciding.
- **Steers:** Whether the chart includes a live experiment design and budget cap, and whether we can test "last two months" compaction directly rather than inferring from older `pi` runs.

### Q3. If solo wins, which surfaces and subagent uses should change?
- **A. Formal split-work workers in lifecycle `implement` and `check.fix` (Recommended):** Unify `implement` and `check.fix` onto solo (no sub-briefs/worker worktrees); leave `Standalone` separate and still allow read-only exploration subagents if the harness uses them.
- **B. Every surface, zero subagents:** Drop worker delegation across `implement`, `check.fix`, `direct`, and `Standalone`, and explicitly forbid subagent spawning during implementation.
- **C. `implement` only:** Run `implement` solo after reset, but keep wave delegation in `check.fix` and `Standalone`.
- **Steers:** Whether `check.fix`, `Standalone`, and `direct` leaves stay unified, and whether `plan.synthesis` / `implement-issue` rules need to ban native exploration subagents or only akrogon's worker protocol.

### Q4. If solo wins, how aggressively should we cut over?
- **A. Flip default to solo, keep `implement: subagents` opt-in for bake-in (Recommended):** Make solo the default first, validate on live repos, and delete worker/wave machinery in a follow-up once proven.
- **B. Hard cutover now:** Delete `worker-protocol.md`, `brief-template.md`, worker worktrees, and wave grouping in this work.
- **C. Permanent hybrid:** Keep solo as default and keep subagents permanently for explicit triggers (per-repo config, wide waves, or slow-run overlap).
- **Steers:** Whether `src/config.ts` keeps `implement: subagents`, whether `plan.synthesis` removes wave rules now, and total diff size/reversibility.

### Q5. Where should context reset apply, and is `herdr-core` in scope?
- **A. `akrogon`-only, start with `plan.synthesis -> implement` (Recommended):** Use existing `hc` primitives in `akrogon` without modifying `herdr-core`; evaluate resetting before `check.review` or `check.fix` only if evidence points there.
- **B. `akrogon`-only, fresh context before every A phase:** Design for clearing A before `implement`, `check.review`, and `check.fix` so every phase works from artifacts alone.
- **C. Allow `herdr-core` changes too:** Open `herdr-core` as a second repo in scope if a native `hc` reset/respawn command is cleaner than orchestrating it from `akrogon`.
- **Steers:** Repo boundary, leaf split, whether `check.review`/`check.fix` context is touched, and how much `hc` plumbing is built.

### Q6. What is your hard limit on harness portability and terminal UX during a reset?
- **A. All 4 harnesses equally; prefer reliability over pane scrollback (Recommended):** Work cleanly across `claude`, `codex`, `pi`, and `agy` — allow killing and respawning seat A in the same tab even though `plan.synthesis` scrollback leaves the live pane (transcript stays on disk).
- **B. All 4 harnesses, preserve the live pane and scrollback:** Require in-place reset (`/clear` / `/new` like `door-reset.ts`) so the same terminal stays open, accepting harness-specific TUI reset handling.
- **C. Optimize for primary slot A (`claude`) first:** Tune plan sizing, solo behavior, and reset for Claude Opus; keep other harnesses best-effort or unchanged.
- **Steers:** Kill+respawn (`src/next.ts` `dispatchSlot`) vs in-place `hc keys` reset, direct-leaf reset handling, and whether `pi`/`codex`/`agy` reset quirks block shipping.

### Q7. If evidence disproves solo (or only favors it on small leaves), what should happen?
- **A. Follow the evidence — stop or pivot to the real bottleneck (Recommended):** Do not force solo; either close with the evidence report or chart the narrower fix evidence supports (e.g. context reset alone, wave threshold, or worker-overhead fixes).
- **B. Ship `plan -> clear -> solo` as opt-in anyway:** Build the context-reset + detailed-plan path behind `implement: inline` so you can test it in daily use regardless.
- **Steers:** Exit condition of the chart and whether a negative/mixed proof produces no code leaves, a reset-only leaf, or an opt-in solo leaf.

---

## 3. Foreseeable operator-only needs

- **Paid model runs / spend approval (conditional on Q2):** If live paired A/B trials are run on current slot A (`claude-opus-5-5` or other harnesses), they consume real model quota/credits and need operator approval on sample size and spend cap. No new API keys or accounts are needed — existing local harness logins cover them.
- **Cross-repo canary or trial approval (conditional on Q2/Q4):** Flipping `issues/config.yaml` (`implement: inline`) or running trial leaves in registered repos outside `akrogon` (e.g. `framework`, `Himne`, `lingua-relay`) requires operator approval (plus any repo-local `.env` secrets if a chosen trial leaf exercises live external services).
- **`herdr-core` repo scope and host binary install (conditional on Q5):** Only needed if `herdr-core` itself is changed; requires operator approval to work in that repo and install/restart the updated `hc` binary.
- **Host deploy / global config timing (at rollout):** Updating `/home/ivan/.akrogon/config.yaml` or restarting/deploying live `akrogon listen` affects in-flight leaves across repos and needs operator timing/approval.
- For pure historical analysis and `akrogon`-only code/skill changes: **none** (all data is local and tests run offline).

---

## 4. Evidence sources on this machine

### Lifecycle ledgers across registered repos
Listed in `/home/ivan/.akrogon/config.yaml` (all 12 repos currently default to `implement: subagents`, so observational comparisons contrast multi-unit delegated leaves against organic `serial-solo` leaves). Largest datasets:
- `/home/ivan/Work/infra/akrogon/issues/timings.jsonl` (24k rows), `/home/ivan/Work/infra/tamdoma/framework/issues/timings.jsonl` (131k rows), `/home/ivan/Work/personal/lingua-relay/issues/timings.jsonl` (15.6k rows), `/home/ivan/Work/personal/Himne/issues/timings.jsonl` (8.2k rows), `/home/ivan/.pi/agent/extensions/issues/timings.jsonl` (3.8k rows), `/home/ivan/Work/infra/herdr-setup/issues/timings.jsonl` (2.4k rows), plus smaller repos (`boulevard-automation`, `blepsis`, `varhop`, `lens`, `mdcny-ghl-data-pulls`).
  - *Shows:* per-phase elapsed time (`visit_start`, `prompt`, `seat_done`, `check_start`/`check_end`, `wait`), seat crashes (`seat_lost`), harness mix over time, and the exact `session` transcript path for every phase prompt.
- `<repo>/issues/log.jsonl` (e.g. `/home/ivan/Work/infra/akrogon/issues/log.jsonl`, `/home/ivan/Work/infra/tamdoma/framework/issues/log.jsonl`).
  - *Shows:* phase transitions, `fix_rounds`, `attempts`, review verdicts, and failure rates per leaf.
- `<repo>/issues/merge-attempts.jsonl` and `<repo>/issues/verify-runs.jsonl`.
  - *Shows:* post-review merge red/conflict rates and leaf vs merge verification outcomes.
- `<repo>/issues/timings-kill.jsonl`.
  - *Shows:* leftover/stuck tool process kills (`tool_kill`) by leaf scope.
- `/home/ivan/Work/infra/tamdoma/framework/issues/token-ledger.yaml` and `/home/ivan/.akrogon/budget.jsonl`.
  - *Shows:* aggregated token accounting (`framework`) and paid-session budget usage.

### Closed leaf artifacts
- `<repo>/issues/closed/**` (e.g. `/home/ivan/Work/infra/akrogon/issues/closed/` — 288 leaf reports; `/home/ivan/Work/infra/tamdoma/framework/issues/closed/` — 1,209 leaf reports; `lingua-relay` — 72; `Himne` — 55; `pi-extensions` — 50):
  - `**/plan.md` — wave count, units per wave (identifies delegated vs serial-solo), plan detail, and read-first lists.
  - `**/implementation/brief-*.md` and `**/implementation/u*.md` — confirms delegation and shows sub-brief count, size, and rework.
  - `**/implementation/report.md` — worker returns, mismatches, cherry-pick conflicts, provider retries, command durations, and failure causes.
  - `**/review-A.md` and `**/review-B.md` — defect count and type (integration mismatches between workers, missed criteria, repeated fixes, `Handed to A` items).
  - `**/state.yaml` — final `fix_rounds`, `attempts`, `lost`, and `direct` flag.
  - `**/evidence.tar.zst` — archived `run-check` logs (worker targeted checks vs A's final proofs).

### Session and subagent transcripts
- `/home/ivan/.claude/projects/` (500 project dirs, including `-home-ivan--akrogon-worktrees-*` and per-session `subagents/` dirs — 317 subagent dirs matching `*akrogon*`).
  - *Shows:* recent Claude Code slot A and subagent turns, token/cache counts, context size at `plan.synthesis -> implement` transition, compaction events, subagent spawn/prompt overhead, and actual parallel overlap.
- `/home/ivan/.pi/agent/sessions/` (5,029 session dirs, including 1,871 worker-worktree `-u1`/`-u2`/`-u3` dirs).
  - *Shows:* historical Pi slot A and worker token usage, compaction frequency, worker failures/retries, and runtime overhead.
- `/home/ivan/.codex/sessions/` (764 rollout `.jsonl` files).
  - *Shows:* Codex slot B review/repair sessions, useful for correlating review cost/effort with A's execution mode.
- `/home/ivan/.gemini/antigravity-cli/brain/*/.system_generated/logs/transcript.jsonl` (344 transcripts).
  - *Shows:* AGY session logs where AGY ran as a seat or consultant.

### Lessons, git history, and existing repo helpers
- `/home/ivan/Work/infra/akrogon/learnings/LESSONS.md` and `/home/ivan/Work/infra/akrogon/learnings/history/` (notably `2026-11-27-parallel-workers-share-scratchpad.md`), plus `<other-repo>/learnings/LESSONS.md`.
  - *Shows:* documented worker/subagent failure modes and regressions across repos.
- Git history of `/home/ivan/Work/infra/akrogon` (and registered repos).
  - *Shows:* commit patterns (cherry-picked worker waves vs solo commits, expectation-fixup commits) and exact dates of serial-solo/wave changes to isolate the last-two-months window.
- Existing measurement and reset code in `/home/ivan/Work/infra/akrogon/`:
  - `src/timing-report.ts` — computes phase active/wait breakdown from `timings.jsonl` and `log.jsonl`.
  - `skills/chart-issues/scripts/chart-usage.ts` and `src/transcript.ts` — existing transcript locators and token/context/call counters across `claude`, `codex`, `pi`, and `agy`.
  - `skills/chart-issues/scripts/door-reset.ts`, `src/next.ts` (`dispatchSlot`), `src/seat.ts`, and `src/hc.ts` — show exact current `hc` seat-reuse, kill+respawn, and in-place `/clear`/`/new` capabilities.
