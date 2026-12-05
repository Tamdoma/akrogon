# Implementation report: attempt-cause

Base: fb7aa77aa60a765779b3d16f5791ff4e2454263f (origin/main after refresh)
Head: 9001c1f227e584de42028235b95715daf82d7187 (same tree 775d771ba0a45e6f4a7d3d569c085ece72f03b67 as e628a7f7; the verify receipt applies to the rewritten head)

## Refresh

Fetch + rebase at implement start: base 4c5b2c5b -> fb7aa77a (origin/main moved during the pass),
head rebased 1377f376+chain -> 70bc9411+chain, no conflicts, no content change in the leaf diff.
Implement-end refresh: origin/main unchanged at fb7aa77a, no second rebase needed.

## Changed files and reasons

- `src/attempts.ts`: `attemptCauseSchema` (the one cause list), `cause`/`run`/`base_run`/`base_verdict`
  optional on `attemptRecordSchema` so pre-change rows parse; `RedWrite`/`AppendWrite` discriminate the
  write at the type level: red rows require a cause, the two verify causes require `run`, every other
  outcome carries none of the fields. `appendAttempt` takes the write as one discriminated object
  parameter (D5).
- `src/land.ts`: each red call site names its cause. Code 1 rows are `verify_red` with `run` the verify
  pass's own returned id; on a taken-8 known-red comparison the row also carries `base_run` and
  `base_verdict` from `verdict.baseRun` when present. Code 2 rows are `verify_error` with `run` the
  pass's own id and `merge_exit.run` takes the same id, so `redRunId` (which threw when no completed
  merge run exists on the tree) is deleted (D1). Gate rows `gate`, restack rows their `conflict`/`dirty`
  reason, `keepPlace` `push_refused` keeping outcome red, `commandFailed` `push_error`.
- `src/next.ts`: the reconcile nothing-landed row `land_lost`, the legacy applied-without-top conflict
  row `conflict`, `mergeTurnExit` rows their reason.
- `src/phase.ts`: the two merged rows moved to the object write parameter (unchanged rows).
- `docs/reference/files.md` `## Repo records`: the `merge-attempts.jsonl` row describes `cause`, `run`,
  `base_run`, `base_verdict` and the unknown reading of pre-change rows (brief lock).
- `tests/batch-dispatch.test.ts` line 184: one `appendAttempt` fixture call adapted to the write
  parameter; `Test-Change:` trailer on commit 0dd6d906.
- `tests/merge-red-exit.test.ts`: one corrected wrong expectation in the planned legacy test (see below);
  prettier line wraps.

## Test correction

The planned new test `a legacy applied batch with no top exits in the turn with cause conflict` expected
the fake systemd-run launch log to hold no `land aa` line. The first merge turn itself records exactly
one such launch (the fake never executes the payload, so the batch survives for the test to rewrite),
contradicting the empty expectation at any green implementation. Corrected to expect exactly that one
launch, which still proves the legacy conflict exit launches nothing new. Commit a2bdf3ae, own commit,
`Test-Change:` trailer citing the real run output in check-criteria-impl-1796503786652-3847535.log.

## Proofs

Criterion 1 (each red exit names its cause). The plan's 13-test suite, green on the rebased head:
`akrogon run-check --name criteria-postrebase -- bun test ...merge-red-exit.test.ts merge-attempts.test.ts
timing-report.test.ts` -> exit 0, 13 pass 0 fail, log
`implementation/check-criteria-postrebase-1796504245262-400212.log` (wall seconds). Covers: verify_red
with the pass that ran against a second pass on the same tree, verify_error with an unfinished pass id
and no completed merge run on the tree plus `merge_exit.run` and the repair prompt's `run=`, the
known-red comparison row (verify_red, head id as run, comparison id as base_run and base_verdict), gate,
restack conflict, merge-turn conflict, dirty, push_refused with outcome red, conflict-after-push-refusal,
push_error, the legacy applied-without-top conflict, and the reconcile land_lost row with no run.

Criterion 2 (type proof). Deliberate break at implement: a red row without cause and a verify-cause row
without run appended to `repairExit`, `akrogon run-check --name typeproof-red -- sh -c 'bun run typecheck'`
-> exit 2, errors on exactly the two broken calls (`Property 'cause' is missing`, `Property 'run' is
missing`), log `implementation/check-typeproof-red-1796503993008-4062103.log`. Break reverted in full
before committing; `bun run typecheck` green on the reverted tree.

Criterion 3 (legacy rows parse; cohort unchanged). The new mixed-ledger test never went red at planning,
so it was proven by one deliberate break of the real code it must catch: dropping causeless rows from the
ejection count in `src/timing-report.ts`. `akrogon run-check --name cohort-break-red -- bun test
./tests/timing-report.test.ts` -> exit 1: exactly the new test red, all 16 kept tests green, log
`implementation/check-cohort-break-red-1796504042410-4122234.log`. Break reverted in full; the test is
green on the committed head inside the criterion-1 suite above.

## Commit-message rewrite

The batch-dispatch trailer in the feature commit was hard-wrapped and never parsed (git trailers need
indented continuations or one-line values). The commit message was rewritten in place with the same
text as a single-line trailer by a non-interactive rebase; trees unchanged, all `Test-Change:` values
now parse across the range.

## Verify runs

- `akrogon verify` on 61c1c4b9: format 0, typecheck 0, test 1. The one red was my own diff (em dashes in
  the files.md row hit by tests/docs-em-dash.test.ts), fixed in e628a7f7. Logs: check-test-1796504412122-442543.log.
- `akrogon verify` on e628a7f7 (committed head): setup 0, format 0, typecheck 0, test 0,
  `verify leaf e628a7f7378395beda22e39fc7451ced4fc4ab9b: green`. Test wall time roughly 5 minutes
  (full suite, reruns of the leaf-changed test files included). Logs:
  check-test-1796504769127-977363.log, check-format-1796504444278-977363.log, check-typecheck-1796504449679-977363.log.

No red check or test remains open; the single red encountered had its cause in the leaf's diff and was
repaired in the leaf, so no retry/known-red judgment or base filing applies.

## Known limitations

- `verify_error` rows never carry `base_run`/`base_verdict` in practice: a thrown pass has no comparison.
- The taken-8 verdict-code-2 corner (head completed red, the comparison pass threw) rows as `verify_red`
  with the head pass id, matching the brief's reading that code 2 of the head pass is the verify_error case.
- No live or paid surface touched: proofs run on the land and reconcile fixtures with real git, as the design states.
