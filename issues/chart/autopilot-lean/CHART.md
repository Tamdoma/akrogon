# Chart: autopilot-lean

## Destination

The chart-issues door spends fewer tokens and minutes per chart in every mode (No autopilot, Semi-autopilot, Full autopilot), with every consultant step, relabelling, every round the operator answers and merge quality unchanged, each cut proven by repeated paired end-to-end runs (signposts 1a to 6a, 5a amended). Map: slots/merged/map.md.

Route: pending

## Forks taken

- [signposts](forks/signposts.md): session direction
- [split](forks/split.md): six leaves
- [bench](forks/bench.md): 6 Full autopilot pairs two-sided, parity pairs for No autopilot and Semi, 2 through merge, no kept runner, subagents counted in chart-usage.ts (leaf usage-subagents)
- [no-autopilot-reach](forks/no-autopilot-reach.md): fresh start after the answered signposts round in No autopilot, no entry reset there, no trigger loading in any mode
- [exchange-home](forks/exchange-home.md): skill script exchange.ts; the operator can interrupt and send the door back at any time, every form reruns from disk
- [consultant-launch](forks/consultant-launch.md): door-created Claude consultants drop user-level MCP connectors and Chrome, keep the repo's .mcp.json and skills

## Open forks

- none

## Fog

- none

## Off route

- Dropping or merging consultant steps, relabelling, merged notes, prose caps, consultant count, model or effort: signposts 1a and 3a.
- Script copying of binding decisions into designs: already copied by shell in three charts (slots/merged/map.md rebuttal, L7).
- Script copying of the printed signposts round from A's transcript: about 3,000 output tokens once per session against an extractor for four harness transcript kinds.
- A sentence asking A to batch reads: no mechanism; the bench reports evidence calls per run instead.
- Subagent reads for A: harness-specific and uncounted by chart-usage.ts.
- A handoff check script: locked by chart-cost/forks/handoff-script.md Taken ("No handoff script", 2026-10-06, pruned in 622d3302), not reopened by signposts 3a; cut from check-scripts at leaf review 1.
- A reset at entry to a used session under Semi or Full autopilot: the reset after the signposts round clears the same history with the intake on disk; cut from clean-start at leaf review 1.

- A fresh consultant session for each new fork (consultant-launch rebuttal c8: 55% gross on this session's 89 consultant calls; each restart writes about 95k to 110k at the double rate, and token-spend parked fresh-session rebuttals behind a paired quality trial): outside this chart's split; offered to the operator for a later chart.
- A no-code edit of the machine Claude launch line: reaches lifecycle seats and watch consultants in every registered repo (forks/consultant-launch.md Taken).

## Waiting steps

- Owner: the door. Origin: forks/bench.md Taken. Action: after the six product leaves and usage-subagents land, run the free pilot, then the 6 Full autopilot pairs, 2 No autopilot and 1 Semi parity pairs and 2 through-merge pairs as recorded there, and write the result to this chart. Due check: `grep -c '"to":"merged"' issues/log.jsonl` rows for exchange-runner, rule-split, check-scripts, clean-start, autopilot-record, consultant-launch and usage-subagents all present. Done check: a result file in this chart naming each pair's figures, the test outcome and the reviewer's findings. A run whose usage shows a seat with `subagents unmeasured` is incomplete and is rerun on measured seats. Status 2026-12-13 (door t13w): due; intakes named and free pilot passed in both arms (direct/bench/intakes.md, direct/bench/pilot.md); paid runs not started.

## Done steps

- none

## Mode record


## Seats

Operator, 2026-12-12, after handoff and before any dispatch: "Yes, high effort. Let's go". ISSUE.md seats A claude claude-opus-5-5 high, B codex gpt-6.3-astra high; live-check doors run claude claude-opus-5-5 high with claude-haiku-5-5 high consultants.

## Rollback

The work is experimental. Baseline: local tag `autopilot-lean-base` on dd0cafc9, the installed release and the code every leaf branches from (no code change between it and main 40570a3f).

- Each leaf reaches live doors when it merges and the release relinks.
- One bad release: `akrogon rollback` points the install back one release and blocks that commit from redeploying.
- One leaf: `git revert` its landed commits on main (its `to: merged` row in issues/log.jsonl names the landed head); the next deploy brings back the old text and scripts for that leaf only.
- The whole experiment: revert all seven leaves the same way, newest first; work landed by other charts stays.
- Old releases are pruned a day after they are replaced, so the old door for the bench's baseline arm runs from a worktree at the tag (`git worktree add <scratch> autopilot-lean-base`), never from a release folder.
- The decision to keep or revert is the operator's, read from the bench result.

Handed off 2026-12-12

## Lean fixes

After bench p1 the operator took forks/optimize.md ("Let's go with recommendations."). Issue lean-fixes: door-text (no reset after the signposts round; presence-check root from the skill folder's real path) and exchange-fixes (consultants launched with `--no-notify`, marker-file report, block-style seats.yaml, full interface text). Leaf review 2: slots/merged/leaf-review-2.md. Cut at leaf review: usage-buckets (the bench prices from transcripts in direct/bench/cost.ts; the agy reader's checkpoint records are unresolved; filed https://github.com/Tamdoma/akrogon/issues/212) and the round.md skip under Full autopilot (round.md holds rules Full autopilot needs). Seats as autopilot-lean. Rollback: as above, per leaf. The bench restarts as runs-r2 from p1 once both merge.

Handed off 2026-12-13

## Lean quality

Bench runs-r2 p1-p6: lean cheaper in all 6 Full pairs ($61.24 against $74.77), 6 review findings against base's 4. Trace: slots/merged/quality-1.md; decision forks/quality.md (operator: "we need to patch it. I like the cheaper process, but the quality shouldn't suffer."). Issue lean-quality, leaf quality-patches: research line back in the decision record, Open-first with a closed chart for a nothing-to-build note, dropped sub-claims named when merging. Leaf review 3: slots/merged/leaf-review-3.md. After merge the bench reruns p2 and p3 on the patched release. The bench counter fix (direct/bench/breakdown.py) is done.

quality-patches merged 2026-12-14 at d7f4151c.

## Fix read-back

Bench runs-r2 p9 (Semi-autopilot): lean $12.33 against base $10.83 and 3 review losses against 1. Trace (slots/merged/quality-2.md): the cost gap is base's consultant dropped on a connection error; two losses are run-to-run picks; one is a fix edit that matched nothing and was marked fixed unread, a pattern both versions share. Issue lean-readback, leaf fix-readback: A reads back every targeted passage from disk before recording a leaf-review finding fixed. Leaf review 4: slots/merged/leaf-review-4.md.

fix-readback merged 2026-12-14 at 78065750.

## No-op close

Bench p2q and p3q on the patched release: lean losses on p2 and p3 fell from 5 to 1; p3q lean spent $6.03 with consultants on a no-op note against base's $1.03 alone in p3. Operator: "ok, do it", then "let's do it and move on". Issue lean-noop, leaf noop-close: a single-note session whose premise A proves false at the current head closes at Open without consultants; No autopilot asks close or chart. Leaf review 5: slots/merged/leaf-review-5.md. After merge the bench reruns p3 and p8.

Full-suite name keying (src/run-check.ts:569), raised by leaf review 5: checked by two consultants (slots/bug-check-C.md, slots/bug-check-D.md), intended behaviour. issues/closed/test-line/one-test-run/design.md keeps the queue to configured names, and tests/isolation.ts refuses a whole suite under run-check whatever its name. Not filed.

noop-close merged 2026-12-14 at 11ef3972.

## Result

Bench runs-r2, latest run of each pair (p2q, p3n, p8n replace p2, p3, p8), base autopilot-lean-base against lean at the release named in each run: base $109.37, lean $84.54 (-22.7%); lean cheaper in 8 of 9 (p9 the exception: base's consultant dropped on a connection error). Blind-review losses: base 8, lean 5. Chart time over the pairs where both arms ended: base 135 min, lean 115 min (-15%). Untested: cheaper subagents (p10, no subagent was spawned). Per-pair reports: forks/bench.md and direct/bench/runs-r2/.

New base: tag `lean-base` marks this chart's final main (code at 11ef3972); later door benches compare against it instead of `autopilot-lean-base`.

## Left open

- none

Handed off 2026-12-14
