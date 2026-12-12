Verbatim copy made 2026-12-12 by the deferred-triggers sweep; the original is issues/chart/solo-leaf-implement/forks/trial.md.

# Trial on a fake case

## Question

Q1. What fake leaf, which arms, which harness, what budget, and what pass line, fixed before any run?

### Carries

- Signposts 1a (quality first, ties to A alone), 2 (operator: "We need to taste it on a fake case that you can come up with."), 6a (wipe proven on its own), 7a (all four harnesses).
- slots/map-merged.md and its corrections.

## Findings

- All four maps propose a throwaway bun/TypeScript repo with independent parts, a cross-part rule and hidden tests (A,B,C,D).
- One planning conversation forked gives two warm arms with identical memory (B,D). `claude --resume <id> --fork-session` exists in the installed claude CLI (checked 2026-12-05 with `claude --help`).
- n=1 cannot separate quality: UIUC measured about 7 points run-to-run noise (B). The trial observes cost, plan sufficiency and failure shape for this run (D).
- The pi token multiple is already measured over about 900 real leaves (B R2: about 2x tokens, 3x requests). Slot A today is claude opus 5.5, with few records (B bias B3).
- Wipe on four harnesses is a separate continuity check, not a trial arm (B,D).

## Charting proofs

Budget: each session `--max-budget-usd 15` and `timeout 2400` (reviews 1800) inside the run-check argv. Reason: a small leaf, generous guess with no history; 7 sessions total. Standing grant 2026-11-23 covers paid launches. Fixture: scratch repo under /tmp/claude-1000/s/536786591203/scratchpad/trial, discarded after the chart; no outside write.

- 2026-12-05 plan session P: `claude -p --model claude-opus-5-5 --effort medium --permission-mode acceptEdits --allowedTools <read/edit/bun/git> --session-id 11111111-...` (the first form with `--dangerously-skip-permissions` was refused by this door's permission classifier; scoped tools used instead). Log direct/check-trial-plan-1796457559131-1091555.log, exit 0. plan.md 103 lines, 3 waves (2, 3, 1 units), criterion tests committed red at d2b2b06. 0.40M tokens, 8 requests, 2.4 min.
- Arms, logs direct/check-trial-arm-{D,W,F}-*.log, exit 0 (F's first try failed on argument order, rerun). Implement window only, from transcripts with copied planning messages removed (script /tmp/claude-1000/s/536786591203/scratchpad/tok.py):

| Arm | Hidden tests | Blind review Fixes | Tokens | Requests | Sessions | Wall time |
|---|---|---|---|---|---|---|
| D delegated, warm fork | 17/17 | 4 | 4.68M (main 2.83M, workers 1.85M) | 81 | 1 + 6 workers | 3.9 min |
| W alone, warm fork | 17/17 | 4 | 0.65M | 10 | 1 | 1.5 min |
| F alone, fresh session | 17/17 | 5 | 0.28M | 6 | 1 | 0.9 min |

- Blind reviews: `codex exec -m gpt-6.1-sol -c model_reasoning_effort=high -s workspace-write` on neutral copies r1=F, r2=D, r3=W, logs direct/check-trial-review-r{1,2,3}-*.log, exit 0. Every arm got the same classes of Fix: impossible calendar dates accepted, file or rates-JSON errors not wrapped in TallyError, bigint-to-Number precision loss on huge amounts. F alone also missed the header line number; D alone also had a summing precision loss.
- Fresh arm F logged no plan gap: its report has no `## Implementation notes` and names no missing context (leaf-F/implementation/report.md).
- Limits: n=1 per arm; one small leaf with no compaction; claude only; the blind review is codex reading the brief and diff, not the full check-issue pass; token totals count cache reads at face value; the shared Fixes come from the shared plan, so this run cannot separate quality between modes, only show no loss.

## Taken

A's pick (semi-autopilot), 2026-12-05.

- Fake leaf `tally`: a bun/TypeScript CLI repo with one finished command (`add`) and a money helper. The leaf adds three parts with disjoint files: `import` (CSV expenses), `report` (per-category totals, `--json`), and `convert` (currency rates file). One cross-part rule: `report --currency EUR` converts the summed cents once at the end and rounds half-even once. Brief, design and plan rules follow akrogon's shapes. Hidden tests (CLI level, 17 cases, 4 cross-part) live outside the repo and no seat sees them.
- Arms, all on claude opus 5.5 medium (today's slot A config): one planning session P writes plan.md with waves and commits red criterion tests. Arm D (delegated, warm): fork of P, runs each wave with up to 3 subagent workers in their own worktrees. Arm W (alone, warm): fork of P, implements alone. Arm F (alone, fresh): a new session given only the files, implements alone. The fresh session is what the restart mechanism produces, so arm F also previews it.
- Measured per arm: hidden tests passed; one blind review per arm by codex gpt-6.1-sol high (today's slot B) counting blocking Fixes against the brief; total cost and tokens including subagents from claude's own result record; wall time; worker sessions; plan gaps the fresh arm had to fill.
- Runs through `akrogon run-check --holder <chart>/direct` with `--max-budget-usd 15` per session and the timeout as the minute bound. Covered by the standing grant of 2026-11-23.
- Pass line, fixed now: A alone (W or F) passes if its hidden-test pass count and blocking-Fix count are no worse than arm D by more than one case or one Fix (noise allowance), and its cost is lower. A worse result by more than that sends the verdict back to records plus sources only, with the trial named as contrary evidence.
- Not done in this trial: pi arms (records already give pi's multiple), and the four-harness wipe check (it belongs to the wipe leaf's done-criteria).
- Rejected: a full lifecycle run in a registered throwaway repo (needs registration, outside the door, and adds merge noise); two independent plans (plan quality would differ between arms).
- Dissent: C asked for pi arms too; B asked for the wipe on all four harnesses inside the trial.

Operator corrections 2026-12-05, verbatim: "do it in its own tabs, not here. Everything according to how the lifecylce works now"; "don't test on claude, hc is the main driver layer, test it as if it weere a real lifecycle process."; "maybe it was changed today, look it up. Return it back to that, and start retesting. swe-2-1-max is my main workhorse planner and implementer inside of the lifecycle route."

Lifecycle trial, run 1 (slot A claude-opus-5-5 medium, the effective default at 08:20Z): three registered throwaway repos /home/ivan/Work/trials/tally-{sub,warm,fresh} (implement subagents, inline, inline plus an in-place /clear before implement), each leaf in its own herdr space and tab, dispatched by `akrogon next`. All three reached check.review; hidden tests 17/17 each. Slot A tokens across plan and implement from transcripts: sub 3.52M main plus 0.66M in 3 workers (4.18M), warm 2.08M, fresh 2.34M. Stopped at check.review after the operator restored slot A; artifacts kept in /tmp/claude-1000/s/536786591203/scratchpad/claude-run.

Slot A history: framework's last pi slot A session (2026-12-04T20:21Z, satellite-render-test-audit) ran provider devin, model swe-2-1-max, thinking high; framework's first claude slot A prompt is 2026-12-05T07:04Z, before this door opened. The door restored `~/.akrogon/config.yaml` slots.a to pi devin/swe-2-1-max high at the operator's word (backup /tmp/claude-1000/s/536786591203/scratchpad/config.yaml.bak2). Run 2 (pi swe-2-1-max high) started 2026-12-05 in the same three repos after resetting the leaves.

Operator correction 2026-12-05, verbatim: "ok, but it needs to run exacly he way we're planning to do it, so that we have fair and accurate tests."

Run 2 setup (pi devin/swe-2-1-max high, all arms dispatched by `akrogon next` into their own tabs):
- sub: today's process exactly (implement: subagents, installed skills). Started first; kept.
- warm and fresh: restarted on the planned text. The planned plan-issue `## plan.synthesis` and implement-issue `## implement`/`## check.fix` text (inline-plan-steps criteria 1 to 4) is committed in each repo as project skills under `.pi/skills/` (copy of the installed skills tree with only those edits, source /tmp/claude-1000/s/536786591203/scratchpad/trial-skills). Pi's startup lists each as "✓ auto (project)" with the global copy "(skipped)" (seats t576, t577); installed skills for real repos are untouched. Run-1 pi artifacts on today's text are kept in /tmp/claude-1000/s/536786591203/scratchpad/pi-run1.
- fresh: dispatch paused at implement; the reset is `hc keys <A> / n e w enter` (pi's word, the planned in-place mechanism), the new transcript confirmed before unpause. Stated difference from the planned build: the door types the keys while dispatch is paused, where the build makes dispatch type them.
- Compaction: pi slot A already compacts at about 194k (user settings reserveTokens 68000 on a 262.1k window), so every arm runs the same threshold and the planned about-200k cap needs no pi change.

Operator 2026-12-05, verbatim: "We need to repeat the test multiple time on different use cases, just to make sure. Let's do 10 tests in total, ok? We need a total winner when it comes to speed, quality and price. We can't rely on 1 test only." Answer to the door's Q1/Q2: "q1 o2 - I need to find out whether fresh vs warm is better too. | q2 o1".

Run 2 design, extended to 10 cases × 3 arms (sub, warm, fresh), all pi devin/swe-2-1-max high through the real lifecycle in the three registered trial repos, to merge into each repo's local bare remote:
- Case 1 is tally. Cases 2 to 10 are bugfix, refactor, parser, locking, http, migration, crossrule, perf and docs. Each is a self-contained folder `cases/<name>/` with its own leaf, hidden tests and a reference solution proving the hidden tests can pass (built by three door subagents from /tmp/claude-1000/s/536786591203/scratchpad/cases/BRIEF.md).
- Concurrency: 3 leaves at a time, one per arm, each arm running the same case at the same time, under the operator's 4 cap (A's change: 4 slots over 3 arms would give one arm an extra concurrent leaf). Each arm's leaves run in one fixed order through `blocked-by`.
- Measures per leaf: wall time from plan dispatch to merge; hidden tests passed; blocking Fixes in B's first review; repair rounds; total tokens and requests including workers. Winner rule as before: quality first with a tie to the planned process, then cost, then speed; medians plus worst case per arm.

### Run 3 anomalies (10 cases, 2026-12-05)

- Fresh tally started 11:12, about 40 min late: a closed `tally` issue left from run 2 made akrogon refuse "Twin owner folder"; moved to scratchpad pi-run2-tally/closed-fresh-leftover.
- Fresh locking started 11:59, about 85 min late: a stop mark from the run-2 leaf of the same slug; cleared with `akrogon start`.
- Sub bugfix is void: its A read warm's bugfix plan at 09:46 (`find /home/ivan/Work/trials/tally-warm ... plan.md`, then `sed` of it) before writing its own. No other run-3 pi session touched another arm. Rerun as `stock-list-quote-sell-fixes-r2` from 11:59 with every earlier bugfix plan and solution set unreadable (list in scratchpad cases/hidden-during-r2.txt).
- Sub http B (codex GPT-6.1-Sol) was blocked by the provider's cybersecurity content filter mid-review (about 11:00) and refused every later turn; restarted with a fresh B at 12:06. Its time to review end is inflated and not used for speed.
- The driver restart at 11:59 re-logged finished leaves as "first review done"; scoring reads timings.jsonl, not the driver log.

### Run 3 result (10 cases × 3 arms, pi devin/swe-2-1-max high, B codex; all 30 to the end of B's first review)

Sub bugfix is the isolated rerun (r2). Fresh locking is measured from its real start 11:58:36 (a 2-min run-2 session excluded). Sub http's time is excluded from speed (provider block). Cost is cache-weighted over cache read 0.1–0.25, output 4–8 × input; about 90% of tokens in every arm were cache reads. Scores: scratchpad cases/score.py, cases/score.json.

| Arm | Hidden tests failed | First-review Fixes | Clean (to merge) | Median to review end | Worst | Median plan | Median implement | Cost units, sum | Raw tokens |
|---|---|---|---|---|---|---|---|---|---|
| sub | 0 of 10 | 12 | 4 | 44.6 min | 80.5 | 25.0 | 14.5 | 14.5–26.6M | 60.9M |
| warm | 1 (docs) | 10 | 2 | 39.6 min | 60.8 | 27.0 | 4.0 | 8.1–14.9M | 31.9M |
| fresh | 1 (docs) | 8 | 4 | 37.7 min | 73.1 | 25.1 | 5.6 | 9.1–16.9M | 35.6M |

- Workers cost 1.6–1.8× the solo arms after caching and implement about 3× slower, with no better first-review quality (12 Fixes against 8–10). Sub alone passed the docs hidden case (default README path without KV_README); warm and fresh both missed it and warm's B passed it with 0 Fixes.
- Fresh against warm: 8 against 10 Fixes, 4 against 2 clean passes, about 12% more cost, same median speed. A small gap on one model, one run per case.
- Planning is the bottleneck in every arm: median 25–27 min against 4–15 min implement.
- Winner on the operator's order (quality, then price, then speed): fresh, by a small quality margin; workers are out on every measure.
- Correction (2026-12-05, after tracing): the two docs hidden failures are different and neither points at the planned skill text. Warm failed `without KV_README, docs targets the case README` because its plan D7 resolves the default `cases/docs/README.md` against the working directory and rejected source-relative, a defensible reading of brief line 17, which names no base; the hidden test runs from tmpdir. Fresh resolved source-relative (plan D6) and failed `docs replaces only the lines between the markers`, in the area B's first review already flagged (F3: docs corrupts bytes outside the table).
