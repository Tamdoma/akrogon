# Brief: attempt-cause

## What

Every red row akrogon appends to `issues/merge-attempts.jsonl` carries a `cause`: `verify_red` (verify code 1), `verify_error` (verify code 2, the pass threw), `gate`, `conflict`, `dirty`, `push_refused`, `push_error` or `land_lost`. `verify_red` and `verify_error` rows also carry `run`, the id `verify` returned for that pass (which may name an unfinished row for `verify_error`), and `base_verdict` when the exit holds one. When `verify` returns a `baseRun` (a known-red comparison), the head finished red: the cause is `verify_red`, `run` is the head id and `base_run` holds the comparison pass id. `appendAttempt`'s type refuses a red row without a cause and requires `run` exactly for the two verify causes. The cause list lives once in src/attempts.ts; each call site picks the cause from what it knows. Older rows without a cause still parse and read as unknown. On verify code 2 the leaf state's `merge_exit.run` also takes `verify`'s returned id, and `landAttempt` no longer calls `redRunId` there; other `merge_exit` values stay as today. docs/reference/files.md `## Repo records` describes the new fields.

## Why

Tamdoma/akrogon#186: land.ts knows why an attempt went red and drops it, so a merge red rate cannot be split by cause; the reason lives only in `merge_exit`, which the next move clears. The fix-loop-scoreboard leaf (issue fix-loop-report) prints the split from this field.

## Done-criteria

1. Each red exit appends one row with its cause: a red verify names `verify_red` and the id of the pass that ran, never another pass on the same tree (shown with two passes on one tree); a pass that ends with code 2 names `verify_error` and its own id, also when no completed merge run exists on the tree, and the leaf moves to `check.repair` with that id in `merge_exit.run`; a known-red comparison names `verify_red` with the head id and `base_run`; a gate refusal names `gate`, a rebase conflict `conflict`, a dirty tree `dirty`, a second push refusal `push_refused` with outcome still `red`, a push error `push_error`, a dead land run reconciled with nothing landed `land_lost`, and a merge-turn conflict or dirty exit its cause (own tests on the existing land and reconcile fixtures).
2. A red row without a cause, or a verify-cause row without `run`, does not compile under the repo's typecheck, shown once at implement with a deliberate break whose run is kept in the implementation report.
3. A ledger holding rows written before this change (no cause, one without `start`) and new rows parses through `readAttempts` and `akrogon timing --cohort` prints the same verdict and members as before for the old rows (own test).
