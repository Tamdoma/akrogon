# Leaf review, slot B

## implement-seat-restart

- V1. Scope is unstated. "Always on, no config key" lands in command code all 12 repos run, 11 of them on `subagents` (`grep '^implement:' <repo>/issues/config.yaml`). The brief argues only from `inline`. No proof reaches a fresh A that writes sub-briefs: trial arm F was fresh and alone (forks/trial.md, Taken), and brief-template.md has A copy binding facts into each sub-brief. Signposts `## Taken` gives up client-repo rollout, and need N3 is pending. Change: say "every registered repo" in What and settle N3, or set the mark only under `inline`.
- V2. Missing decision: the wipe is due but A's planning terminal is already finished or gone. `dispatchSlot`'s existing arm (`src/next.ts`, `ref !== undefined`) writes `seat_lost` and adds to `lost`. Criterion 1 covers only a live idle seat. State whether that case charges.
- V3. Criterion 3, "restarted at most once", reads as forbidding today's lost-seat replacement inside implement. Say "the wipe restart". Also state that a second `plan.synthesis` to `implement` move (after `failed`) wipes again.
- V4. Criterion 6 names `tests/e2e/tier.ts`. shapes `## Preflight and validation` refuses a criterion naming a test file. Move the path to the design.
- V5. Criterion 6, "a transcript different": on claude `transcriptFor` returns null until the new session file exists (`src/transcript.ts`), and that file is excluded. State that null is not a pass.
- V6. `stateSchema` is `z.strictObject` (`src/state.ts`). A rollback to the prior release while a leaf carries the new field makes that state unreadable. Name it as an accepted limit.

## inline-plan-steps

- V7. Missing criterion. implement-issue `## implement` tells an inline A to implement "in wave order, then listed order inside a wave" and to commit "on top of the wave commits". With step plans that text is stale. It must also accept a wave plan written before release and implemented inline after.
- V8. Criterion 2 names no mode. forks/plan.md `## Taken` can be read as inline-only. With the wipe always on (V1), every mode needs the reasons. Say so.
- V9. Criterion 4 names `tests/docs-links.test.ts`. Same refusal as V4. "Proof: the `test` check" is enough.
- V10. Criterion 3 bans giving "a test run" to another agent. forks/plan.md `## Taken` says only "never delegates edits". Cite a source or drop it.

## Not a disagreement

The open question on wording tests is answerable now: no file in `tests/` contains "wave".
