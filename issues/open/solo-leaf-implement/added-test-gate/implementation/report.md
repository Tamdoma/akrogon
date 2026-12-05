# Report: added-test-gate

Mode: inline, serial-solo (one unit U1). Base `origin/main` 080fa0ff (no refresh needed: fetch showed the same tip). Head `df46a54c`.

## Commits

- `ff87e09b` test commit (planning): flipped added-file case, ledger case, fixture trailers (D5). Trailers name all three test files.
- `df46a54c` product, skills, docs.

## Changed files

- `src/test-files.ts` — D1: `namedTestFile` (test segments or test basenames, not fixture/golden/snapshot paths); `testFile` result unchanged.
- `src/phase.ts` — D2-D4: `requireTestChangeCitations` asks a trailer for changed/deleted `testFile` paths and added `namedTestFile` paths; rename targets of a test file excused (`renameTargets`); `ledgerCuts` reads `<glob> ledger:<path>` lines, refuses a ledger missing at the merge base or touched by the range; `trailerCitedPaths` drops ledger lines.
- `skills/plan-issue/SKILL.md`, `skills/check-issue/SKILL.md` (two sentences), `skills/implement-issue/SKILL.md`, `skills/implement-issue/brief-template.md` — criterion 4 trailer sentences.
- `docs/reference/checks.md`, `docs/reference/state-and-phases.md`, `docs/guide/09-lifecycle.md`, `src/AREA.md` — plan checklist docs.

## Proofs (all on `df46a54c` unless noted)

| Criterion | Command | Result |
|---|---|---|
| 1, 2 | `bun test --timeout=120000 tests/phase.test.ts -t "an added test file needs a trailer"` | `check c1c2-proof: 0 .../implementation/check-c1c2-proof-1796483906791-1430964.log` (1 pass) |
| 3 | `bun test --timeout=120000 tests/phase.test.ts -t "a cut-ledger glob excuses"` | `check c3-proof: 0 .../implementation/check-c3-proof-1796483907259-1431406.log` (1 pass) |
| 2 (kept gates) | `bun test --timeout=120000 tests/phase.test.ts tests/test-files.test.ts tests/batch-dispatch.test.ts tests/merge-attempts.test.ts` | `check c2-kept: 0 .../implementation/check-c2-kept-1796483917828-1431781.log` (118 pass) |
| 4 | B's reading of the four skill sentences against `src/phase.ts` | for review-B.md |

Deliberate breaks on the final code (working tree only, restored):
- Added-file branch set to `false`: `check final-break-added: 1 .../implementation/check-final-break-added-1796483924434-1468797.log`.
- Ledger excuse removed: `check final-break-ledger: 1 .../implementation/check-final-break-ledger-1796483924737-1469084.log`.
- Condition breaks and planning reds are in `plan.md` beside each criterion.

`akrogon verify` (leaf, `df46a54c`): green, 2m28s wall. setup 0, format 0, typecheck 0, test 0 (`.../implementation/check-test-1796484075172-1470242.log`). This covers the D5 full-suite confirmation.

## Limitations

- R1: in-flight leaves whose planning commits added test files without trailers will be refused at their next move after this lands; the refusal lists ready `Test-Change` lines and an empty commit repairs it.
- R2: test-step rewrites the same plan-issue and check-issue paragraphs; the later lander rebases.
- Criterion 4 is unverified until B's reading.

## check.fix — 2026-12-05

Prior reviewed base/head: `080fa0ff` / `df46a54c`. Handed-off base/head (after B's check.repair): `080fa0ff` / `67e59bea`. Refresh: `origin/main` still `080fa0ff`, no rebase. New head `3d194d4e`.

Repaired items (B's `Handed to A` list): A-F1, A-F2, B-F1, B-F2.

| Commit | What |
|---|---|
| `8ed5b9f1` | Reproduction steps in `tests/phase.test.ts` (trailer cites the four findings and brief criterion 3): tree, empty and `./` ledger variants in the cut-ledger loop, a ledger-cut file moved instead of deleted, and a ledger line on the frozen no-touch path. |
| `ed797970` | A-F2: read the ledger with `git cat-file blob`, so a tree or empty path is "not a file at the base". |
| `c04c5e7c` | B-F1: compare the ledger content at the merge base and at the head (git resolves the path both times) instead of matching the spelling against diff paths. |
| `cb628b70` | A-F1: a rename target is excused only when its test-file source is not cut by a ledger. |
| `9cefd463` | B-F2: the frozen guard's empty-commit citation set drops ledger lines. |
| `3d194d4e` | `docs/reference/checks.md`: a ledger never excuses a moved file's new path. |

Red before, green after (each on the stated head):
- `8ed5b9f1` (head before fixes): cut-ledger test red at the loop assertion `:2141` (`check fix-repro-ledger-head: 1 .../check-fix-repro-ledger-head-1796484634671-2547396.log`, first new variant `cuts`); frozen test red at the ledger step `:2770` (`check fix-repro-frozen-head: 1 .../check-fix-repro-frozen-head-1796484661837-2658328.log`).
- After `ed797970`: still red at `:2141`, now at the `./` variant (`check fix-a-f2: 1 .../check-fix-a-f2-1796484674376-2680446.log`); direct probe shows empty and `cuts` ledgers refused ("not a file at the base").
- After `c04c5e7c`: loop passes, red at the move step `:2152` (`check fix-b-f1: 1 .../check-fix-b-f1-1796484701031-2726603.log`).
- After `cb628b70`: `check fix-a-f1: 0 .../check-fix-a-f1-1796484719564-2762195.log` (cut-ledger and added-file tests, 2 pass).
- After `9cefd463`: `check fix-b-f2: 0 .../check-fix-b-f2-1796484731079-2816671.log`.

Proofs on `3d194d4e`:
- `check c1c2-proof-r1: 0 .../check-c1c2-proof-r1-1796484744003-2876568.log` (1 pass).
- `check c3-proof-r1: 0 .../check-c3-proof-r1-1796484744964-2881090.log` (1 pass).
- `check c2-kept-r1: 0 .../check-c2-kept-r1-1796484756128-2888173.log` (118 pass).

`akrogon verify` on `3d194d4e`:
- First run red (4m49s wall): `verify test: 1 .../check-test-1796485045369-2955914.log`, 1574 pass, 1 fail: `tests/watch-timer.test.ts` "boundaries missed while the head due finishes coalesce to the latest" [90770ms]. No cause in the leaf diff (the diff touches no watch or timer code, and that test file does not use the phase gate).
- Retry of the same `test` command through run-check: `check test-retry: 0 .../check-test-retry-1796485201680-3572765.log` (1575 pass, changed-file reruns 580 pass, 2m20s wall). Marked **inconsistent**.
- Second verify (2m45s wall): green. setup 0, format 0, typecheck 0, `verify test: 0 .../check-test-1796485369385-131444.log`.

## check.fix, second pass — 2026-12-05

Prior reviewed base/head: `080fa0ff` / `3d194d4e`. Refresh moved the branch: base `080fa0ff` → `12846688` (origin/main, 7 main commits: b-only-review and docs), head `3d194d4e` → `5897b8b0`. Clean rebase, no conflicts. New head `54cd9703`.

Repaired: B-F4 (B's second `Handed to A`).

| Commit | What |
|---|---|
| `c98dc332` | Adds `cut-whitespace` to the cut-ledger loop: appends a newline to the base ledger. Trailer cites B-F4 and brief criterion 3. |
| `54cd9703` | `ledgerCuts` compares `git rev-parse <base>:<ledger> <to>:<ledger>` object ids instead of trimmed `cat-file` output. |

- Red on rebased head `5897b8b0` with the new case: `check b-f4-red: 1 .../check-b-f4-red-1796485697961-1369832.log` (loop refusal assertion `:2147`; the other loop variants were green on this code).
- Green after the fix: `check b-f4-green: 0 .../check-b-f4-green-1796485714346-1371080.log`. The existing `cut-changed` and `cut-alias` cases still run and pass in the same loop.

Proofs on `54cd9703`:
- `check c1c2-proof-r2: 0 .../check-c1c2-proof-r2-1796485715251-1371766.log` (1 pass).
- `check c3-proof-r2: 0 .../check-c3-proof-r2-1796485716084-1372114.log` (1 pass).
- `check c2-kept-r2: 0 .../check-c2-kept-r2-1796485725573-1372731.log` (118 pass).
- `akrogon verify` leaf on `54cd9703`: green (2m18s wall). setup 0, format 0, typecheck 0, `verify test: 0 .../check-test-1796485863940-1403550.log`.
