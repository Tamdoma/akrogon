# Implementation report: budget-clause-drop

## Base and head

- Base (`AKROGON_BASE`): `8cb99f5f3d50861662d820ae776a764e727fd635`
- Committed head: `3e8c96fb` — two commits: `becb055f` (`docs(budget-clause-drop): drop the deleted budget test clause from tests/AREA.md`), then the empty trailer-only commit `3e8c96fb` carrying `Test-Change: tests/AREA.md …`, the allowed exception to the no-empty-commit rule (the first `phase` move was refused without it, `tests/AREA.md` matching the test-files path rule under `tests/`). The empty commit changes nothing, so the tree id is unchanged and the green verify receipt for `becb055f`'s tree covers the head (the receipt keys on the tree).
- Branch refresh: fetched `origin` before the first unit and after the edit; `origin/main` stayed at the base, so no rebase moved the branch and nothing is recorded.

Run mode: `implement: inline`, A implemented directly, no workers, no sub-briefs.

## Changed files and reasons

- `tests/AREA.md` (1 insertion, 1 deletion): the brief's edit. In the `## Key files` bullet starting "`tests/run-permit.test.ts` checks runs start at once", deleted the clause "; `tests/budget.test.ts` proves the session-budget reservation — export and ledger row, window, fits-at and never-fits refusals, missing key, bad n, malformed ledger, failed append, lock wait, refusal ordering and nested non-inheritance." and ended the remaining run-units sentence with a period. `tests/budget.test.ts` was deleted in 387d6d6f; the clause described a test that does not exist (Tamdoma/akrogon#169). No other file changed.

## Done-criterion proofs

### Criterion 1 — the run-permit bullet no longer attributes session-budget coverage to the deleted test; run-permit and run-units descriptions intact apart from the closing period

Red-before (recorded at planning, base revision, fixed, never rerun):

- Command: `akrogon run-check --name criteria-red -- sh -c 'grep -nE "tests/budget\.test\.ts|session-budget" tests/AREA.md; test "$?" -eq 1'`
- Run on: `8cb99f5f` (the base tree, at plan.synthesis)
- Result: exit 1 — grep printed line 19 holding the stale clause. `check criteria-red: 1 /home/ivan/Work/infra/akrogon/issues/open/area-stale-ref/budget-clause-drop/implementation/check-criteria-red-1796647223770-666887.log`

Green run on the leaf head:

- Command: `akrogon run-check --name criteria-green -- sh -c 'grep -nE "tests/budget\.test\.ts|session-budget" tests/AREA.md; test "$?" -eq 1'`
- Run on: leaf head `becb055f220625bc60eb8187037bff432d138690` (run `e4047332-5c4f-4142-871f-4f4fe1a61c4c`, in the leaf worktree)
- Result: exit 0 — grep found no match (completed search, empty log), so the `test` passed. `check criteria-green: 0 /home/ivan/Work/infra/akrogon/issues/open/area-stale-ref/budget-clause-drop/implementation/check-criteria-green-1796647496360-840536.log`. The printed `check` line exists, so no capture recovery applied. The proof greps the working tree, which the empty trailer-only commit leaves byte-identical, so the green run covers the final head's tree.
- Wall time: seconds (30 ms per the timings ledger). Wall time for every other command here: seconds, except `test` below.

Scope evidence (the grep cannot see whether more than the clause was deleted), on `becb055f` against the base:

`git diff --numstat 8cb99f5f3d50861662d820ae776a764e727fd635`:

```text
1	1	tests/AREA.md
```

`git diff --word-diff=porcelain` — the only changed spans:

```text
-records; `tests/budget.test.ts` proves the session-budget reservation — export and ledger row, window, fits-at and never-fits refusals, missing key, bad n, malformed ledger, failed append, lock wait, refusal ordering and nested non-inheritance.
+records.
```

One removed span from "records; `tests/budget.test.ts` proves" to "nested non-inheritance." and one added "records.", matching the design's expected end state. The rest of the bullet (run-permit and run-units descriptions) and every other line are unchanged.

## Checks (`akrogon verify` on the committed head `becb055f`)

Final line: `verify leaf becb055f220625bc60eb8187037bff432d138690: green`

- setup: exit 0, seconds — `check-setup-1796647520109-846214.log` (same implementation folder)
- format: exit 0, seconds — `check-format-1796647524021-846214.log` ("All matched files use Prettier code style!")
- typecheck: exit 0, seconds — `check-typecheck-1796647527457-846214.log`
- test: exit 0, wall time 2 minutes 10 seconds (129.5 s) — `check-test-1796647656996-846214.log` (1671 pass, 0 fail, across 114 files)

No red check occurred, so no retry, no known-red judgment and no seed filing. `merge_checks` is empty in config and none was run.

## Implementation notes / decisions

- `plan.md` needed no `## Implementation notes`: the brief locks the edit itself and no implementation-only constraint was missing; no locked decision was touched and no named means was replaced.
- No lesson was retired or found: this leaf removes one stale case (per the design's exclusions, the `learnings/LESSONS.md` lines stay because no mechanism stops), and nothing reusable came up in a one-line doc edit.
- No credentials, no `.env` reads (`env_names` empty), no paid sessions (session signpost 7a), no grants used, no slow run, no test files added or changed (proof form: recorded run; the three kept tests that read `tests/AREA.md` stay green unmodified inside the repo's `test` check, which includes them all passing above).

## Known limitations and unverified criteria

- None. The single done-criterion is proven by the red-before/green-after recorded runs plus the numstat and word-diff scope evidence above.
