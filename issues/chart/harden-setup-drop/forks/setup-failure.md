# What drops slot D around its worktree setup

## Question

### Q1 · Which failure counts as a failed setup?
Research: `better-than-training` · src/next.ts `dispatchLeaf`, `allocate`, `ensureWorktree`, src/phase.ts `dropSeatD`, read 2026-12-24 at cf1a567c, and scratch runs of the real command · the catch around `allocate` treats a failed hc read and a refused `.env` step as a failed setup, ends a working D and resets its commits and files · showed that the wrong step is the reading of the error, and that an operator's edit of `.gitignore` is enough to trigger it.
- O1. Only the setup step itself. In a `harden` visit it throws its own error class with the same message, and `dispatchLeaf` drops D for that class alone. Reason: the wrong reading cannot happen. Cost: one small class.
- O2. Rethrow whenever a D is recorded. Cost: a setup that keeps failing on a later pass never drops D, so the leaf stays in `harden` until the time limit, and a first pass still misreads errors.
- O3. Take the second seat read out of `allocate`. Cost: the Git and `.env` errors still drop D.

### Q2 · What happens after another error on the pass that starts D?
Research: `better-than-training` · src/next.ts `dispatchLeaf` (start note, busy path), read 2026-12-24, and a scratch run · with a plain rethrow the start note stays and the next pass drops D as an interrupted start. The busy path already takes the note back · made the note part of the question.
- O1. Take the start note back as the busy path does, through one shared helper, and rethrow. The next pass starts D. Cost: none beyond the helper.
- O2. Keep the note. Cost: one passing error costs the issue its only hardening visit.
- O3. Write the note after `allocate` in place of before it. It needs no taking back. Cost: a pass killed inside setup leaves its files with no note, so the drop would not clean them and the landing would stop on a dirty worktree. It also changes the reviewed order of the harden step.

### Q3 · What about an error after setup has run and before D is recorded?
Research: `better-than-training` · src/next.ts `ensureWorktree` after the setup step and the end of `allocate`, src/state.ts `saveState`, read 2026-12-24 · only two writes of the leaf's `state.yaml` and a repeat of a folder creation follow. Taking the note back is a write of the same file · narrowed the case to a write that fails and then works at once.
- O1. No extra handling. If the state file cannot be written, the note cannot be taken back either, so the next pass drops D and cleans the worktree. Cost: the stated limit below.
- O2. Track whether setup ran and keep the note then. Cost: one more state to carry for a case with no known trigger.

### Q4 · How many leaves?
Research: `better-than-training` · the trial diff, about 20 lines in src/next.ts · one outcome.
- O1. One standalone leaf in akrogon. Cost: none seen.

## Findings

Map batch: issues/chart/stalled-next-pass/slots/merged/map.md, points P6 to P9 and `## Rebuttal outcomes`, rebuttal in slots/map-rebuttal-B.md there. Seat B raised P8, the files that setup can leave behind, and the two controls for Q1 (idle D with a failing setup, `.env` step while D works). Both controls ran.

- Seat B asked to settle the case of Q3 explicitly: settled as O1 on the verified ground in Q3. Limit: a state write that fails and then works at once, in a repo whose setup leaves files Git does not ignore, ends in a drop that leaves those files. Such a setup would also stop every other seat's report on a dirty worktree.
- Leaf review 1 (slots/merged/leaf-review-1.md) corrected the binding lines on the exit code, the later start and the error outside `harden`.
- A failed read inside `startSeat`, after `allocate`, still drops D as a failed start. That is the harden contract (a failed start drops D), and no work exists yet.

## Charting proofs

All 2026-12-24, local user, temporary repos with a real hc core and stand-in agents, scratch copies of akrogon at cf1a567c (`-base`) and with `direct/trial-next.diff` (`-trial`). Command: `SCENARIO=<name> FAIL_AT=<n> bun test tests/zz-harden.test.ts`, fixture kept as `direct/harden-failures.ts.txt`, logs `direct/<name>-<n>-<base|trial>.log`. The fixture removes its repo. No paid runs. The four `repro-*.log` files the map cites were replaced by the `work-read-*` logs.

- `work-read` 2, the seat read inside `allocate` fails while D works with a commit and an untracked file. Base: exit 0, terminal, commit and file gone, leaf in `merge`, reason `seat D worktree setup failed`. Trial: exit 1 with the error printed, all kept, next pass clean, one prompt.
- `work-read` 1 and 3: no harm on base or trial.
- `work-env`, the registered checkout stops ignoring `.env` while D works. Base: same loss. Trial: exit 1 with the refusal printed, all kept.
- `start-read` 2, the same read fails on the pass that starts D. Base: dropped, D never starts. Trial: exit 1, the next pass starts D once.
- `start-setup` and `idle-setup`, the setup command writes a file and exits 42, on the starting pass and with an idle D that has committed. Base and trial alike: one drop with the setup reason, the file gone, branch at the entry head, leaf in `merge`.
- `work-setup`, setup newly due while D works: waits, on both.
- `entry-read` 3, `entry-env` and `entry-setup`, the leaf enters `harden` through the real merge turn and the failure hits the start in the same command. Base: dropped in all three. Trial: the first two print the error, exit 0 as every follow-up dispatch does, and the next pass starts D with one prompt. The setup failure drops D once.
- `chain-read` 2, `next --all` with an open merged prerequisite, so the leaf is dispatched twice in one command. Trial: the first dispatch prints the error, and a later one starts D, one prompt in all.
- `seat-setup`, `akrogon seat aa A` on a planning leaf with a failing setup: the same single error record on base and trial.
- Existing suites on the trial (setup-dispatch, setup-busy, first-allocation, merge-red-exit with the three harden cases of before 16167945, reconcile, batch-dispatch, review-seats): 144 pass, 0 fail.
- Limits: which passing errors hc raises in normal use was not observed. The `work-*`, `start-*` and `idle-*` cases write the harden state themselves. The case of Q3 was read, not run.

## Taken

A's picks (full autopilot), 2026-12-24:
- Q1: O1. Signpost 2a, remove the wrong step itself. Rejected O2 (the leaf hangs on a setup that keeps failing) and O3 (reaches one of the errors).
- Q2: O1. Signposts 1a and 2a. Rejected O2 (loses the visit) and O3 (a killed setup would leave a dirty worktree that stops the landing).
- Q3: O1. Evidence: the same file is written, and signpost 1a (fewest moving parts). Rejected O2.
- Q4: O1. Standing value simplicity.

Binding for the leaf:
- Only a failure of the setup step drops D with the reason `seat D worktree setup failed: <message>`.
- Any other error of `allocate` is printed and handled as in every other phase: a pass that dispatches the leaf itself exits nonzero, and a follow-up dispatch after a landing step keeps the exit code of its command, as today. A recorded D, its commits and its files stay.
- On the pass that starts D, such an error takes the start note back, so a later dispatch starts D.
- Outside a `harden` visit the setup step throws the same error as today.
- A failed start, a lost terminal, silent turns and the time limit keep dropping D as today.
