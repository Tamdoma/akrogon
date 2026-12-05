# Map, slot A

## 1. Records

Script: /tmp/claude-1000/s/536786591203/scratchpad/leaf_stats.py (Haiku extraction, spot-checked: away-pictures report.md:37 quote matches). Delegated = any sub-brief file or 2+ units in report.md; solo = serial-solo or inline text and no sub-brief; 200 leaves with both signals counted apart.

| Repo, created >= 2026-10-05 | Class | Leaves | Mean fix_rounds | fix_rounds = 0 | Mean Fix items | Median plan lines |
|---|---|---|---|---|---|---|
| akrogon | delegated | 113 | 0.59 | 62% | 1.34 | 88 |
| akrogon | solo | 65 | 0.46 | 68% | 1.09 | 84 |
| framework | delegated | 388 | 1.19 | 33% | 1.88 | 103 |
| framework | solo | 453 | 0.80 | 46% | 1.10 | 93 |

- Solo leaves need fewer repairs in both repos since October. The size proxy (plan lines) differs by about 5 to 10 percent, so size alone does not explain a 33 percent gap in framework. Plan lines is a weak proxy (low confidence on size).
- Worker friction is routine: of 182 akrogon delegated reports, 35 mention conflicts and 6 a shared scratch folder (LESSONS 2026-11-27).
- Not measured yet: tokens or subscription usage per leaf. The transcripts in timings.jsonl `prompt` rows hold them. This is the operator's first reason, so the trial must measure it.

## 2. Practitioners (searched 2026-12-05: "single agent vs subagents coding 2026", "subagents token cost usage limits", "Anthropic/Cognition/OpenAI single-threaded agent")

- Lyu, Yin, Zhang (UIUC), arXiv 2611.33893, 2026-11-25, https://arxiv.org/abs/2611.33893. Codex CLI with GPT-5.6 to 6.1 Sol, plus a Claude Code Opus 5.5 replication. Parallel subagents add 1 to 5 points of hidden-test pass rate at up to 3.8x the cost. At equal spend a single agent wins until the multi setup has spent about 4x. Subagents pay on hard tasks where one agent stops checking too early, and a one-line self-check prompt recovers most of that gain on older models. A single agent that restarts with an empty conversation makes faster early progress in every comparison. Strongest source, measured, current models.
- Cost blogs (systima.ai "The Subagent Tax", mindstudio, replicas.dev, 2026): 2.6x to 5.9x input tokens for fan-outs, never faster on timed tasks; each subagent starts with 37K to 84K tokens of context before work. Subagent tokens count against the same subscription limit. Secondary sources, figures disagree, direction agrees.
- Anthropic applied AI (October 2026, reported by dev.to Joan Comadran, primary post not found): default to one loop, keep a subagent only when evals show it beats the folded version. Cognition (reported, primary not found): one writer, read-only helpers. Unverified, labelled as such.
- Counter view: reactify-solutions 2026 calls lead-plus-subagents the production norm. Anecdotal.
- What flips the advice: very hard tasks where one agent stops early, and work that is truly modular and large. Akrogon already handles size by cutting leaves, now capped at 4 at once.

## 3. Synthetic trial

One throwaway git repo built by a script in the chart's direct/ holder, with a fixed brief, design and plan.md for 3 independent units (for example three small CLI subcommands with hidden tests the seat never sees). Arms: (a) delegated per worker-protocol, (b) A alone warm (plan then implement in one session), (c) A alone fresh (plan written, new session implements). Each arm runs on claude (opus 5.5) and on pi with the codex subscription model, because the operator's limit pain is pi. Measured: hidden tests passed, total tokens across A and workers from transcripts, wall time, subscription usage where the harness reports it. Runs through `akrogon run-check --holder <chart>/direct` with a session and minute budget. Cannot prove: behavior on real akrogon leaves, review Fix counts (no B review), harness variance from one run per arm.

## 4. Memory wipe

- `src/next.ts` `dispatchSlot` already has two branches that `end()` a seat and call `startSeat()` with the phase prompt as the new session's task. `startSeat` (`src/seat.ts`) launches any of the four harnesses with the task, so a fresh-session restart is harness-neutral and types no keys.
- The change: when the phase is `implement`, slot A's live seat is idle and its last prompt was the plan.synthesis prompt, end it and start a fresh seat with the implement prompt, without charging `attempts` or `lost`. Restart over in-place /clear: no per-harness reset words, no risk of the prompt landing in the old conversation (the failure door-reset guards against), and the timing `prompt` row gets the new transcript by the existing code.
- Pitfalls: direct leaves (the door is A and must never be ended; `direct: true` is excluded), a restart counted as a lost seat (a done-criterion), the leaf tab losing A's pane position (startSeat places A in the leaf tab today), check.fix staying warm under 6a.

## 5. plan.md for a wiped A

Inline mode already implements from plan.md, brief and design alone, and implement-issue re-reads them at every phase prompt. A wiped A also loses the reasons behind plan decisions it explored, so plan-issue should require each D-decision to state its reason and the facts it rests on, and the checklist to be in execution order. Under 4a the wave grouping stays (the opt-in path still uses it).

## 6. Forks

1. trial: the synthetic trial's design, arms, harnesses, budget and pass line.
2. reset: fresh-session restart in `dispatchSlot` versus in-place /clear, and which phase transitions it covers.
3. switch: under 4a, is the "A alone" change only `implement: inline` in akrogon's issues/config.yaml (a step on main after the trial), or does implement-issue need a change too.
4. plan: what plan-issue must add so a wiped A can work from plan.md alone.

Pitfalls over the lifetime: inline also stops delegated repairs (wanted under 3a); a later chart must delete the worker path or the opt-in rots; a trial on one fake task can mislead, so the pass line must be set before the runs.
