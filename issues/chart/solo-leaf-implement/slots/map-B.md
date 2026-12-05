# Territory map, slot B

Read: INTAKE.md, signposts `## Question` and `## Taken`, implement-issue `## Shared context`, `## implement`, `## check.fix`, worker-protocol.md, brief-template.md, plan-issue `## plan.synthesis`, door-reset.ts. Code facts for `src/next.ts`, `src/seat.ts`, `src/hc.ts`, `src/phase.ts`, `src/transcript.ts`, `src/direct.ts` came from a Haiku read with line refs. I checked the lines my design rests on myself (`next.ts` dispatchSlot, `phase.ts` commitMove, `transcript.ts` pi branch, `seat.ts` record write, `reconcile.ts` leafSeats).
Not done: no hc command was run as an experiment, no trial was run, no transcript body was read.

## Short answer

- Quality: at matched diff size, delegated leaves are never ahead of A-alone leaves in the records. They are equal or slightly worse.
- Cost: delegated leaves use about 2x the tokens and 3 to 4x the requests in the implement window, and they take longer.
- Outside sources from 2026-09 to 2026-12 say the same: small or no quality gain, 1.4x to 3.8x cost, rarely faster.
- Under signpost 1a (tie goes to A alone) the records already point to A alone. The trial's job is to catch a surprise and to prove the wipe, not to settle quality.
- Wipe: restart the seat, do not type `/clear`. Restart uses code that already runs for lost seats and behaves the same on all four harnesses.

## 1. Evidence from records

Scripts: `issues/chart/solo-leaf-implement/slots/map-B-scripts/`. Run in that folder, in this order:

```
python3 -I leafstats.py   # log.jsonl + leaf folders of all registered repos
python3 -I tokens.py      # pi transcripts, implement window
python3 -I ctx.py         # context size and compaction records
python3 -I units.py       # A-alone leaves split by plan unit count
```

Method
- Sample: every leaf in 11 registered repos with a move to `implement` and a first `check.review` in `issues/log.jsonl`. 1,827 leaves (framework 1,279, akrogon 307).
- Class: `implementation/brief-N.md` count. 0 briefs = A alone. 2+ briefs = delegated.
- Only leaves from 2026-10-13 are compared (the serial-solo rule landed that day, commit `df886891`). Before it, "0 briefs" is unreliable: 37 of 77 such leaves have no `report.md`.
- That leaves 652 A-alone leaves and 564 delegated leaves.
- Size control: lines changed at first review (`diff` field of the move row).
- Tokens: pi transcripts only (`~/.pi/agent/sessions/--home-ivan-.akrogon-worktrees-<repo>-<slug>--` for A, `-<slug>-u<N>--` for workers), messages between the `implement` move and the first `check.review` move. 526 A-alone and 399 delegated leaves had usable data. Models were almost all `devin/swe-2-max` and `devin/swe-2-1-max`.

R1. Quality, all repos, from 2026-10-13

| Diff lines | Mode | n | Clean first review | Fixes per leaf | Repair passes | Any failed exit |
|---|---|---|---|---|---|---|
| 0-150 | A alone | 174 | 66% | 0.81 | 0.87 | 6% |
| 0-150 | delegated | 41 | 44% | 1.51 | 1.22 | 10% |
| 150-400 | A alone | 177 | 40% | 1.39 | 1.47 | 8% |
| 150-400 | delegated | 111 | 38% | 1.73 | 1.68 | 7% |
| 400-1000 | A alone | 143 | 15% | 2.33 | 2.43 | 10% |
| 400-1000 | delegated | 179 | 17% | 2.80 | 2.55 | 12% |
| 1000+ | A alone | 158 | 9% | 2.97 | 2.49 | 17% |
| 1000+ | delegated | 233 | 9% | 4.00 | 3.30 | 24% |

"Clean first review" means the first `check.review` went straight to `merge`. "Repair passes" counts moves to `check.fix` or `check.repair`. Both are exact. "Fixes per leaf" counts distinct `F<n>` ids in `review-B.md` by regex and is low confidence.

R2. Cost in the implement window, medians, pi sessions

| Diff lines | Mode | Requests | Total tokens | Output tokens | Uncached input | Minutes to first review |
|---|---|---|---|---|---|---|
| 0-150 | A alone | 17 | 1.31M | 5.6k | 18k | 3 |
| 0-150 | delegated | 71 | 3.21M | 24.9k | 189k | 6 |
| 150-400 | A alone | 22 | 2.58M | 8.7k | 23k | 3 |
| 150-400 | delegated | 82 | 5.33M | 35.9k | 214k | 10 |
| 400-1000 | A alone | 34 | 4.65M | 16.6k | 37k | 6 |
| 400-1000 | delegated | 142 | 9.61M | 78.9k | 329k | 18 |
| 1000+ | A alone | 88 | 10.35M | 38.3k | 150k | 24 |
| 1000+ | delegated | 274 | 19.52M | 163.8k | 684k | 44 |

Total tokens count cache reads at face value. A delegated leaf ran a median of 3 worker sessions beside A (p90 5, max 23), so one leaf holds 4 sessions open at once.

R3. Closest comparison: A alone on a plan of 2+ units (serial-solo) versus delegated

| Diff lines | Mode | n | Clean first review | Repair passes | Any failed exit | Implement tokens | Requests |
|---|---|---|---|---|---|---|---|
| 0-400 | A alone, 2+ units | 77 | 40% | 1.43 | 12% | 2.67M | 25 |
| 0-400 | delegated | 152 | 39% | 1.55 | 8% | 4.93M | 74 |
| 400-1000 | A alone, 2+ units | 63 | 14% | 2.32 | 13% | 5.45M | 46 |
| 400-1000 | delegated | 179 | 17% | 2.55 | 12% | 9.24M | 140 |
| 1000+ | A alone, 2+ units | 117 | 11% | 2.30 | 16% | 10.81M | 89 |
| 1000+ | delegated | 233 | 9% | 3.30 | 24% | 19.48M | 270 |

R4. akrogon alone is too small to call. Per band n is 8 to 32. A alone wins the smallest band (61% clean of 31 against 38% of 13), delegated wins 150-400 (44% of 18 against 20% of 10), the rest are level.

R5. A's context, from `ctx.py`
- When implement starts, A's window already holds the planning session: median 96k tokens on A-alone leaves, 125k on delegated leaves (p90 152k and 178k).
- Peak during implement: median 129k and 180k, p90 about 195k.
- A compaction record before first review: 104 of 527 A-alone leaves (20%), 208 of 431 delegated leaves (48%).
- So delegation does not keep A's window small, and every implement request carries the planning text. This is the case for the wipe.

Bias
- B1. Mode was not assigned. A leaf ran alone because its units formed a chain or it had one unit. Delegated leaves have independent parts and touch a wider surface. Matching on diff lines removes size, not breadth.
- B2. Framework is 70% of the sample. One repo's habits weigh most.
- B3. Token data covers pi on Devin models only. The current slot A config is claude opus 5.5, with almost no records.
- B4. No leaf ever ran `implement: inline`, and no leaf was ever wiped. Nothing here measures the wipe.
- B5. The Fix count is a regex over free text.
- Reading: the quality columns show no advantage for delegation in any band, and B1 could hide a small one either way. The cost gap is 2x or more in every band and is too large for B1 to explain.

## 2. Practitioner evidence

My harness has web search. Searches run (extended mode):
1. `single agent vs subagents coding agents 2026 "subagents" context engineering moving away from multi-agent`
2. `Anthropic engineering blog subagents when to use Claude Code multi-agent token cost November 2026`
3. `Cognition Devin blog multi-agents subagents 2026 "don't build multi-agents" update`
4. `plan then clear context then implement fresh session coding agent "/clear" plan file practitioners 2026`
5. `Anthropic "Applied AI" default to a single agent loop subagents only when evals show 2026`
6. `Cursor OR Amp OR "Mario Zechner" OR "Armin Ronacher" OR "Simon Willison" subagents coding agent single agent October November 2026`

Every source below was fetched and read from its own page, not from search summaries.

Inside 2026-09 to 2026-12
- P1. Anthropic Applied AI team, Diane Sarkis, 2026-10-22, "Building agents: When to fold subagents into your main agent loop". https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop
  - Advice: "Build a small end-to-end eval, fold in one subagent, and keep it as a subagent only if the folded version scores worse".
  - A single agent with skills "frequently outperformed" the subagent design on quality. One customer saw "roughly 2x faster runtime".
  - Keep subagents for three cases: measurable degradation from context bloat, parallel tasks with fresh contexts that are thrown away, and tool-selection trouble or conflicting instructions.
  - Limit: it is about enterprise agents, with a support agent as the example. It gives no rule for coding agents and no token numbers.
- P2. Lyu, Yin, Zhang (University of Illinois), 2026-11-25, "When Are Parallel Subagents Effective for Coding?". https://arxiv.org/abs/2611.33893
  - Codex CLI, three GPT generations, NL2Repo and ProgramBench.
  - Subagents gain 1.2 to 4.7 points at 2.6x to 3.8x cost. "at equal cost a single agent matches or beats them".
  - Two runs of the same setup differ by about 7 points, more than the gap between modes.
  - Weaker-model subagents end below the single agent at higher cost.
  - Only subagent runs ended with code that does not build (2 of 30 against 0 of 38).
  - On fresh context: a single agent whose context is cleared between sessions was ahead of a resumed, auto-compacted session in the first hour in all six comparisons, and close at the end in five. "a fresh context thus gives a single agent about what subagents give at equal cost".
- P3. Li, Li, Jiang, Lou (Nanjing, CUFE, Illinois), 2026-10-07, "When Sub-Agents Work in Parallel". https://arxiv.org/abs/2610.10263
  - Codex, Claude Code and Kimi Code, 354 tasks, 2,124 runs, native parallel subagents on versus off.
  - Tokens 1.41x to 3.31x. Runtime rose in 14 of 15 agent and benchmark pairs.
  - Claude Code on SWE-bench Verified fell from 83.0 to 59.0 with subagents on.
  - Subagents helped on large from-scratch builds (Codex on NL2Repo 57.7 against 34.6).
  - Top failure group: shared state and merge, 33.2% of failure instances, with concurrent writes at 26.5%.
  - Advice: enable "selectively rather than by default".
- P4. Yuan and others (Nanjing, Shanghai Jiao Tong), 2026-09-17, "When to Use Subagents". https://arxiv.org/abs/2609.19759
  - Code tasks are "inherently more coupled" and have few clean split points. Generic multi-agent methods scored below the single agent on both code benchmarks and cost more.
  - Subagents pay only where the work splits into independent components.
- P5. Microsoft, VS Code docs, page dated 2026-12-02. https://code.visualstudio.com/docs/agents/guides/context-engineering-guide
  - Save the approved plan to a file and start implementation "with a clean context window".
  - Listed anti-pattern: "Deeply nested subagent workflows and excessive tool calls multiply token usage".
- P6. Mario Zechner (pi's author), page updated 2026-11-24. https://www.aihero.dev/armin-ronacher-and-mario-zechner-on-coding-with-agents~fn8vd
  - The one voice the other way: models "have become significantly better" at "orchestrating sub-agents and anything that is verifiable through tests". It is one remark on a summary page, so it is weak.

Older, still the primary statement of each view
- P7. Walden Yan, Cognition (maker of Devin), 2026-04-22, "Multi-Agents: What's Actually Working". https://cognition.com/blog/multi-agents-working
  - "multi-agent systems work best today when writes stay single-threaded". Parallel-writer swarms still fail. What works: a reviewer with a clean context, a stronger model called as a tool, a manager with child agents.
- P8. OpenAI Codex, PR 17499, merged 2026-04-17. https://github.com/openai/codex/pull/17499
  - Adds "Yes, clear context and implement". The new thread gets the plan verbatim, "not a summary of the previous planning transcript". Stated cost: "vague plans will produce weaker implementation starts than a compacted transcript would".
- P9. Justin Young, Anthropic, 2025-11-26, "Effective harnesses for long-running agents". https://anthropic.com/engineering/effective-harnesses-for-long-running-agents
  - Each session starts with no memory and reads a progress file and git history. Single versus multi-agent is left as "still unclear".
- P10. Systima (consultancy), 2026-07-22, "The Subagent Tax". https://systima.ai/blog/subagent-tax
  - Claude Code subagents used 2.6x to 5.9x the input tokens and "were not faster on any task we timed". One small task, so it is weak.
- P11. Simon Willison, subagents guide, undated. https://simonwillison.net/guides/agentic-engineering-patterns/subagents/
  - "the main value of subagents is in preserving that valuable root context and managing token-heavy operations".

Where they agree
- Subagents cost 1.4x to 6x the tokens and are rarely faster.
- Parallel writers on coupled code make conflicting choices.
- A written plan plus a fresh context for implementation is the recommended shape (P2, P5, P8, P9).

Where they disagree
- P3 and P2 find a real gain on large, hard, from-scratch builds. P4 and P10 find none on code.
- P6 says orchestration got better. P7 ships a manager with child agents while still warning against parallel writers.

Conditions that flip the advice toward subagents
- C1. A large build from nothing with separable modules.
- C2. Reading-heavy work whose result is a short summary (search, log reading). Signpost 3a already keeps these.
- C3. Independent checking with a clean context. Akrogon already has this as slot B.
- C4. Wall time matters more than cost and the parts share no state.

What none of them test: akrogon's own shape. They test delegation the model chooses on the fly. Akrogon plans waves with disjoint paths and cherry-picks, which removes concurrent writes by construction. That fits R1: akrogon's delegated leaves do not lose quality the way P3's do, but they still pay the cost.

Not verified: how Devin's subscription meters usage, and whether cache reads count toward its limit.

## 3. Synthetic trial

T1. The fake leaf
- A throwaway bun and TypeScript repo, `tally`, with a small existing skeleton: one finished command to copy from, and a house rule written once in the design (money is integer cents, errors print as `error: <code> <message>`).
- The leaf adds three parts with disjoint files: a CSV expense parser, a per-category report with `--json`, and a currency converter with a rounding rule.
- One criterion crosses all three: `tally report --currency EUR` must round once at the end, not per row. This is where parallel writers can make conflicting choices.
- A hidden test file (about 15 cases, 5 of them cross-part) stays outside the repo and is never shown to any seat.

T2. Arms
- Planning holds memory, so a no-wipe arm must continue its own planning session. Two real planning runs, P-x and P-y, on two copies of the repo.
- No wipe: P-x continues as A alone. P-y continues as delegated waves.
- Wiped: each plan commit is copied twice and implemented by a fresh A, once alone and once delegated.
- Result: 2 plans and 6 implement runs. Same-plan pairs give A alone against delegated (2 pairs, both wiped) and wipe against no wipe (2 pairs, one per mode).
- The wipe is also run once per harness (claude, codex, pi, agy) on the A-alone arm, to prove 7a.

T3. Measured per arm
- Hidden tests passed, split into within-part and cross-part.
- Slot B's first review: Fix count, then repair passes to an accepted leaf. This is the 1a metric.
- Tokens and requests for A and for workers, from the transcripts (`tokens.py` already does this for pi).
- Wall time from the `implement` move to first review, and peak sessions open at once.
- Subscription meter before and after each arm, arms run one at a time. Operator reads it if no command can.
- Plan gaps on wiped arms: each thing A had to find again or add under `## Implementation notes`.

T4. How it runs on existing machinery
- The repo is created with `akrogon init`, with a local bare remote, so the real lifecycle runs: plan.synthesis, implement, check.review, with the configured slot A and slot B logins.
- Mode is the `implement` line in that repo's `issues/config.yaml`. No code reads that key (only skill text does), so nothing else changes.
- Wipe before any code lands: with dispatch held, end A's terminal after its planning turn (`hc kill`, `hc rm`). Dispatch then treats the seat as lost and starts a new one with the implement prompt, which is the restart path in section 4. It writes one `seat_lost` row. Low confidence on the hold step. Prove it on the throwaway repo first.
- Arms stop at an accepted review. Nothing merges.
- Low confidence: whether `akrogon init` and the land path accept a repo with no GitHub origin. The trial does not need the land path.

T5. Cost
- From R2, a 150 to 400 line leaf costs a median of 2.6M tokens and 22 requests alone, 5.3M and 82 delegated, in 3 to 10 minutes.
- Six implement runs, two plans, six reviews and the four-harness wipe run: about the usage of 10 small leaves, under 3 hours run one at a time. The signposts file says the standing grant of 2026-11-23 covers it.

T6. What it cannot prove
- Quality. P2 measured 7 points of run-to-run noise against a gap of 1 to 5. One or two runs per cell cannot separate the modes on Fix count. Only a large, repeated difference would mean anything.
- Anything about large or tightly coupled real leaves, or sessions long enough to compact. A small leaf never fills the window, so the wipe's main benefit (R5) is not exercised.
- B's review is not blind: delegated arms leave `brief-N.md` files.

T7. What it can prove
- The cost multiple on this machine and these logins.
- That the wipe works on each harness and plan.md is enough to implement from.
- Whether cross-part hidden tests fail more under parallel workers.

## 4. The memory wipe

W1. Today. The implement prompt goes into A's existing terminal. `dispatchSlot` starts a terminal only when the seat is missing, finished or a bare shell (`src/next.ts:824`). Otherwise it calls `send` on the live seat (`src/next.ts:906-914`). The move itself touches no terminal (`src/phase.ts:235-244`).

W2. Recommended: restart the seat.
- Steps: when a wipe is due and A's terminal is idle or done, call `end()` (`hc kill` then `hc rm`, `src/hc.ts:391-395`), clear `state.seat.A`, and let the existing start branch call `startSeat` with the implement prompt as the new process's first task (`src/seat.ts:372`).
- Why it fits 7a: only `hc kill`, `hc rm` and `hc run` are used, all wrapped today. The same branch already replaces lost seats on every harness. Nothing depends on a harness slash command.

W3. In place (`/clear` for claude and agy, `/new` for codex and pi), as door-reset.ts does. Problems for a lifecycle seat:
- The reset must be typed as keys, because a sent `/clear` arrives as chat text (door-reset.ts, comment above the reset keys).
- door-reset sends the start prompt right after the keys with no wait and confirms nothing. The door's own session checks its transcript afterwards. A lifecycle seat has no such check, so the prompt can land in the old conversation.
- pi: the transcript lookup keeps naming the planning file after `/new` unless the seat publishes a label, which only the chart door's script does (`src/transcript.ts:195-206`).
- claude: the lookup returns nothing until the new session file exists, so a `prompt` row can carry `session: null` (`src/transcript.ts:97-102`).
- Unknown: whether hc raises `turn` for a slash command typed as keys. The silent-stop count compares turns (`src/next.ts:963-981`).
- Four harness-specific paths instead of one.

W4. Code that changes for W2
- `src/phase.ts`: the `plan.synthesis` to `implement` branch of `transition` (it already special-cases this move to write `frozen`) records that A's wipe is due.
- `src/state.ts`: the state schema gains that one fact.
- `src/next.ts` `dispatchSlot`: before the reuse branch, a due wipe on an idle or done seat ends it and clears the ref, then the start branch runs unchanged.
- `src/config.ts`: a switch, only if the wipe must be opt-in per repo (fork K5).
- Tests beside the existing dispatch tests.
- No change to hc, `src/hc.ts`, `src/seat.ts` or `src/transcript.ts`.

W5. What could break, and what prevents it
- X1. A is killed mid-turn. A is still running `akrogon phase` when the move commits (`src/next.ts:1637-1638`). Prevented by ending only an idle or done seat. A working seat returns, and the turn-end event wakes the pass again (`src/listen.ts:92-95`).
- X2. The restart is charged as a lost seat, and three losses fail the leaf (`src/next.ts:863-895`). Prevented by clearing `state.seat.A` with the end: `leafSeats` then knows no seat (`src/reconcile.ts:431-445`), the ref is undefined, and the start branch charges nothing.
- X3. The prompt lands in the old conversation. Impossible under restart: no old process exists and the prompt is the new one's first task.
- X4. Transcript tracking. The lookup asks the new process, and pi gets a new `--session-id` (`src/seat.ts:118-120`). The implement `prompt` row then names the implement transcript, which gives per-phase token counts for free.
- X5. Turn counting. A new terminal starts at turn 0, `startSeat` clears `prompted` (`src/seat.ts:375-380`), and `firstTask` proves the start within 60 seconds.
- X6. A redelivery inside implement wipes again. A silent stop also leaves `prompted` empty (`src/next.ts:967-974`), so "no prompt recorded" cannot be the trigger. Prevented by a recorded fact that only the move sets and the restart clears.
- X7. A crash between end and start. State has no seat A and no terminal, so the next pass starts one. Order: end first, then save, so a failed end leaves the mark in place.
- X8. Direct leaves, where A is the chart door (`src/direct.ts:58-59`). The pass never places, prompts or ends a direct seat (`src/next.ts:1106-1108`), and a direct leaf is created in `implement` (`src/direct.ts:100`), so it never makes the move. Add a test that a direct leaf's A is never ended. Unchecked: a direct leaf sent from `failed` to `plan.synthesis` (`src/routing.ts:42-46`).
- X9. Slot B starts as a child of a live A with `--outlive-parent` (`src/seat.ts:329`, `:337`). At this move B normally does not exist yet. Low confidence for a leaf where it does. Cover it with a test.
- X10. Lost work. `akrogon phase` refuses a dirty worktree, so everything is committed before the move. The new seat may get a new `$TMPDIR`, and the existing rule already says anything needed later goes in the leaf folder.
- X11. Lost planning scrollback after `hc rm`. The planning transcript path stays in the move row of `issues/log.jsonl` (`src/log.ts:38-46`).
- X12. agy takes its task by `send` after a trust dialog (`src/seat.ts:138-184`). Handled inside `startSeat`, but I found no record of agy as slot A. Low confidence until the four-harness run in T2.

## 5. plan.md for a wiped A, and what goes away

M1. A wiped A can still read `brief.md`, `design.md` and the code. plan.md must hold what only the planning session learned. It already holds decisions, read-first paths, interfaces, the criterion to proof map with commands and recorded red output. It must add what the sub-brief carries today:
- Ordered steps. Each names its files, the change, the criterion it serves, and the targeted test command to run after it.
- The one existing pattern to copy, as a path.
- Signatures and data shapes found while planning, for the interfaces the steps touch.
- Do-nots with their reasons, including alternatives the plan rejected, one line each, so implement does not re-pick them.
- Branch state at plan end: the test commit, which tests are red on purpose, and the base checks already known red.
- Environment facts learned: setup done, slow commands, env names in use.
- A progress record: one commit per step and a mark against the step. A later compaction, lost seat or second pass then resumes from files. The skill already says a repeated pass "finishes remaining work from the diff and artifacts".

M2. No format gate on any of this. The test of the plan is the wiped A: each gap it hits is written under `## Implementation notes` and counted (T3).

M3. What goes away on akrogon under 3a and 4a
- The config line: `implement: subagents` becomes `implement: inline` in `issues/config.yaml`. No code reads the key, so that one line is the whole flip.
- For an inline leaf, plan-issue `## plan.synthesis` drops wave grouping, per-unit owned-path lists and shared-test-resource grouping. Units become ordered steps.
- For an inline leaf, implement-issue drops sub-briefs (`implementation/brief-N.md`), worker worktrees (`<slug>-u<N>`), cherry-picks, mismatch returns, worker relaunch and remainder briefs, and proof-order step 2 (overlap).
- In check.fix, A repairs alone. The skill already says "repair yourself in inline mode".
- The serial-solo clause and its exception "its repair passes keep delegating" have no effect under `inline`.

M4. What stays under 4a
- worker-protocol.md, brief-template.md and all delegated text, because the other 11 repos still run `subagents` on the same skill files and standalone runs keep workers (3a).
- So every plan and implement rule must still read correctly in both modes until the deletion chart.

## 6. Forks and pitfalls

Forks this chart must answer
- K1. The verdict rule: which outcome of records, sources and trial flips akrogon to `inline`, given 1a.
- K2. The trial: the fake leaf, the arms, repeats, and the stop rule.
- K3. Which harness and model the trial runs on: pi with Devin (where the limits bite), claude opus 5.5 (current config), or both.
- K4. Wipe mechanism: restart or in place.
- K5. Wipe trigger and switch: how "due" is recorded, and whether the wipe is always on or a per-repo setting, so it can ship apart from the mode flip (6a).
- K6. Plan shape: one plan format for both modes, or steps for inline and waves for subagents.
- K7. Progress record: where step completion is written.
- K8. check.fix under 3a: A repairs alone inside its implement session, with no wipe there (6a).
- K9. Skill text for the kept worker path: edit now for two modes, or leave until deletion.
- K10. Leaf size at charting (5a): the rule in chart-issues that cuts a three-part leaf into leaves.
- K11. The pilot after the trial: how many real akrogon leaves, what is compared, and what opens the deletion chart.
- K12. Leaves in flight at release (need N3).
- K13. Slot A effort once A writes all the code (need N2): hold it fixed during proof.
- K14. Read-only helper agents (kept by 3a): what counts as read-only, and whether they still trip the pi limit.
- K15. The leaf split: the config flip, the wipe code, the skill text and the trial, and their order.

Pitfalls over the work's lifetime, and what removes each
- L1. The trial is read as a quality proof. Removed by stating T6 before it runs and deciding quality on R1, the sources and the pilot.
- L2. The two changes get tangled. Removed by separate arms, separate leaves and a separate switch.
- L3. plan.md grows into a second brief. Removed by M1's rule: only what planning learned, with brief and design read from disk.
- L4. A long solo implement fills the window and compacts mid-work (R5 peaks near 195k). Removed by the wipe (about 100k of headroom back), the progress record, and smaller leaves (5a).
- L5. Wide leaves get slower. Removed by 5a. R2 shows delegated leaves were slower at matched size anyway.
- L6. Two paths stay forever. Removed by fixing, in this chart, the pilot result that opens the deletion chart.
- L7. A skill edit for inline breaks delegated mode in the other 11 repos. Removed by keeping the delegated text intact and checking one delegated leaf after release.
- L8. Wipes show up as lost seats in timings and alerts. Removed by X2.
- L9. Subscription limits do not drop because reviews and helper agents remain. Removed by reading the meter in the trial and the pilot instead of assuming.
- L10. The evidence is from pi on Devin models, while slot A now runs claude opus 5.5. Removed by rerunning `leafstats.py` and `tokens.py` after the pilot (a claude reader is needed for tokens).
- L11. A harness update changes a slash command. Removed by W2, which uses none.
- L12. The chart door gets wiped on a direct leaf. Removed by X8's test.
