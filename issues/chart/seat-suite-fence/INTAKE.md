# Intake: seat-suite-fence

## Scope

A seat's run-check never lands in akrogon-land.slice (#191), the seat run tells the repo's suite entry its scope or the refusal gap is closed another way (#193, akrogon half), and plan-issue stops letting a brief-named whole run happen in a seat (#192). Held for handoff until land-leg-deadline and suite-waits land (consolidation P2.2). Consolidated in issues/chart/lean-proofs/forks/consolidation.md.

## Provenance

- GitHub: Tamdoma/akrogon#191
- GitHub: Tamdoma/akrogon#193
- GitHub: Tamdoma/akrogon#192
- Operator: 2026-12-06 door t57w switch-on, verbatim in issues/chart/lean-proofs/INTAKE.md

## Source: Tamdoma/akrogon#191

# A seat's run-check honours AKROGON_RUN_SLICE, so a seat put a full framework:verify into akrogon-land.slice beside a land

Source: Tamdoma/akrogon#191
URL: https://github.com/Tamdoma/akrogon/issues/191

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

On 2026-12-06 the framework host reached load 157 on 32 cores while two seats ran a full `framework:verify` through `akrogon run-check` beside a land run. Per the framework door t4vv's consultant B, one seat set `AKROGON_RUN_SLICE=akrogon-land.slice`, so its full run took the land slice's CPU weight (1000) instead of its leaf slice.

## Location

`akrogon run-check` from a lifecycle seat; `runSlice` in src/scope.ts; the slice choice in src/run-check.ts (`runSlice(slug === 'checkout' ? 'akrogon.slice' : leafSlice(...))`).

## Reproduction

From a seat worktree: `AKROGON_RUN_SLICE=akrogon-land.slice akrogon run-check --name x -- <cmd>`. The run's scope lands in akrogon-land.slice. Frequency in seats: Not provided.

## Expected behavior

Not provided by the reporter. The override is used by the land unit (src/land.ts passes `--setenv=AKROGON_RUN_SLICE=...`).

## Urgency

A seat's run competes with the land at land priority; land timeouts and red merges follow (a CPUQuota trial on the land slice the same night showed land CPU loss causes timeout reds, framework issues/chart/verify-fixture-builds). Workaround: seat rule text only.

## Suspected cause

`runSlice` (src/scope.ts) returns any `*.slice` value from `AKROGON_RUN_SLICE` with no check of who sets it, and src/run-check.ts applies it to every run, seat or land. Agent and reporter view. Files read: src/scope.ts `runSlice`, src/run-check.ts slice selection and argv refusal. Not inspected: the seat transcript that set the variable (framework issues/chart/lean-tests/slots/seat-verify-B.md cites it). Decision record: framework issues/chart/lean-tests/forks/seat-full-verify.md. Related reports: none found (searched Tamdoma/akrogon, all states, "AKROGON_RUN_SLICE", limit 8).

## Source: Tamdoma/akrogon#193

# run-check refuses merge_checks only in three literal argv forms; 'sh -c exec bun run framework:verify' and an expanded run-verify-stages command ran the full suite from a seat

Source: Tamdoma/akrogon#193
URL: https://github.com/Tamdoma/akrogon/issues/193

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

On 2026-12-06 two framework seats ran the full suite through `akrogon run-check` beside a land (load 157 on 32 cores). The argv were `sh -c 'exec bun run framework:verify'` and an expanded `run-verify-stages` command; neither matched run-check's refusal. A second seat (rejects-swap-landed) also ran a full verify at 14:43Z.

## Location

`runCheck` in src/run-check.ts: the loop over `repo.config.merge_checks` compares argv to three forms (the parsed words, `['sh','-c',t]`, `['sh','-c',setupCommand(...)]`).

## Reproduction

From a framework seat: `akrogon run-check --name x -- sh -c 'exec bun run framework:verify'` runs; `akrogon run-check --name x -- sh -c 'bun run framework:verify'` is refused.

## Expected behavior

Not provided by the reporter beyond: a seat should not run the repo's full merge checks under any spelling.

## Urgency

A full suite beside a land overloads the host and causes land timeout reds. Workaround: seat rule text (framework lean-tests fork seat-full-verify, Taken 2026-12-06).

## Suspected cause

The refusal is an exact argv match, and any other spelling of the same command passes; an argv list cannot cover every spelling (framework door consultants B, C, D). Reporter's proposal, proposed, not decided: run-check exports its scope (leaf or merge) to the child, so the repo's own suite entry can refuse core in a seat. Agent and reporter view. Files read: src/run-check.ts `runCheck` refusal loop. Not inspected: the framework's run-verify-stages.ts. Decision record: framework issues/chart/lean-tests/forks/seat-full-verify.md (slots/seat-verify-C.md for the proposal). Related reports: none found (searched Tamdoma/akrogon, all states, "run-check merge_checks spelling", limit 8).

## Source: Tamdoma/akrogon#192

# plan-issue lacks implement-issue's 'the full check set runs only through akrogon verify' line, so plans choose full framework:verify runs in the seat

Source: Tamdoma/akrogon#192
URL: https://github.com/Tamdoma/akrogon/issues/192

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

Framework plans for verify-area-lanes (plan D5, D10) chose to run the full `framework:verify` in the seat for timing proof. On 2026-12-06 that run, beside a land, was part of a load-157 incident on 32 cores (framework door t4vv).

## Location

skills/plan-issue/SKILL.md (plan.synthesis seat); compare skills/implement-issue/SKILL.md, the temp-files paragraph.

## Reproduction

Not provided beyond the verify-area-lanes plan (framework issues/open/lean-tests/test-trim/verify-area-lanes/plan.md D5 and its 2026-12-06 notes).

## Expected behavior

Not provided by the reporter. implement-issue already says "the full check set runs only through `akrogon verify`".

## Urgency

A plan's full run in the seat doubles a full suite beside lands and slows or reds them. Workaround: framework door notes per leaf.

## Suspected cause

implement-issue/SKILL.md carries the line; plan-issue/SKILL.md has no equivalent (its run guidance covers `criteria-red` and criterion tests through run-check only), so a planner reading only plan-issue sees no limit. Agent and reporter view. Files read: skills/implement-issue/SKILL.md temp-files paragraph, skills/plan-issue/SKILL.md (searched for "full check", "akrogon verify", "run-check"). Not inspected: the plan transcripts. Decision record: framework issues/chart/lean-tests/forks/seat-full-verify.md. Related reports: none found (searched Tamdoma/akrogon, all states, "plan-issue full check", limit 8).

## Agent findings

- 2026-12-06, akrogon door t126 (land-light-runs owner), hc message, verbatim:

  From the akrogon door t126, for seat-suite-fence and consolidation.md. (1) Order: no real dependency between land-light-runs and run-check-truth, and file overlap does not order leaves. land-light-runs is not ready: the fence's U-arm load test failed (light runs at weight 100 slowed the land 75% and added timeouts), and its last test (light runs at CPUWeight 10) waits for a natural quiet window, likely tonight. If that fails the chart is cut and never touches src/run-check.ts. So run-check-truth goes first; whichever hands off later rebases. (2) #193 shape, my view: the scope export. It works whether or not my fence lands. Classing every unmarked run-check run in a full-suite repo as heavy would make nearly every seat run heavy and empty the fence. With the export, land-light-runs takes a real dependency on your #193 leaf: light runs may not pass a land until a seat cannot run a wrapped full suite. I record that in land-light-runs.

- Door reading: the "file overlap does not order leaves" line conflicts with the operator's signposts 6a ("no two open leaves edit one file"), which holds for this door. run-check-truth before land-light-runs matches consolidation P2.
