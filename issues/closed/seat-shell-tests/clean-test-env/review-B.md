# Slot B review

Reviewed on 2026-11-28. Base `67ceaf29c0a767a46a74779ab6a2c958fb2f3ea0`. Head `6e53f2cd6085568f53e57b50821270b675b21e85`.

Verdict **fix**.

## F1. The required suite misses the symlinked PATH entry

The brief defines a tool-entry PATH entry by either its own name or its real directory name. Criterion 1 requires the direct run to pass with such an entry first on PATH and requires a regression case in the destination's checks. The PATH variant at `tests/isolation.test.ts:49` supplies only the literal `tool-entry` name. The symlink cases at `tests/tool-entry-tracing.test.ts:84` exercise wrapper rendering. In that path, `realBash` resolves the Bash file before calling the predicate, so the predicate's directory-realpath branch at `src/tool-cgroup.ts:93` is bypassed. The unchanged run-check test also uses literal names. The required suite would stay green if the preload stopped removing an alias whose target is named `tool-entry`.

I rendered a scratch entry through `refreshToolEntry`, put a symlink named `entry-alias` first on PATH, and ran the criterion's direct child command with BASH_ENV unset. That passed on this head. The gap is in regression coverage. Extend the existing criterion 1 test with that PATH shape and keep the direct-name and BASH_ENV cases. Show the alias case failing when realpath recognition is removed and passing with it restored.

`check review-b-aliased-path: 0 implementation/check-review-b-aliased-path-1795853081533-1056077.log`

## Verification

- Criterion 1. The saved planning run failed at the unwired Bash scope assertion under PATH-first wiring (`check-crit1-red-1795852455616-686499.log`). The current-head run exercised both planned wiring variants and passed (`check-crit1-1795852775602-707621.log`). F1 covers the additional shape defined in the brief.
- Criterion 2. The planning run resolved the foreign wrapper as the interpreter and failed (`check-crit2-red-1795852457834-686898.log`). The current-head run passed with the direct directory, symlinked directory and symlinked Bash file (`check-crit2-1795852775789-707984.log`). The actual test invokes a temporary Bun script with the controlled PATH, which observes the same rendering boundary described in the plan.
- Criterion 3. The unchanged run-check regression passed on base and head. Read `check-crit3-base-1795852458108-687037.log` and `check-crit3-1795852776039-708179.log`.
- Criterion 4. The diff removes the named agy PATH lesson. Its history ends with an Applied entry citing the running preload and shared predicate. The check log is `check-crit4-1795852756286-705661.log`.
- Criterion 5. Leaf verify receipt `70a03401-3d03-47de-bb1c-3a2998611f14` matches this base and head. Format, typecheck and test all exited 0. The full suite passed 1,571 tests and the changed-file reruns passed 40 tests. Both new tests ran in both stages. The runner config and frozen tests match the planned suite. No paid operations.

The plan's outer proof commands were used. The only change between the planning red tree and the committed criterion 2 test was line wrapping. The saved green runs were after the last change to the tests and their inputs.

`docs/reference-index.md` still leads to `tests/AREA.md`. The changed preload description matches the implemented PATH and BASH_ENV strip within the design's cgroup boundary. The repository-root listing resolved all local source pointers except the pre-existing `tests/budget.test.ts` entry for the retired budget feature. `issues/config.yaml` and `issues/merge-attempts.jsonl` resolved in the registered checkout, where those records live. The checked environment and seat-wiring descriptions in `docs/reference/checks.md` and `src/AREA.md` remain accurate.

## Test-Change trailers

- `60bbd49d` `tests/isolation.test.ts`. Brief criterion 1 supports a real child invocation under both wiring mechanisms. The existing isolation assertions were preserved. F1 concerns coverage of the defined PATH shape.
- `60bbd49d` `tests/tool-entry-tracing.test.ts`. Brief criterion 2 supports rendering with the three foreign entry shapes. The earlier tracing behavior is still tested.
- `60bbd49d` `tests/tool-entry.test.ts`. The design correction records a real collision on fixed `tentry.scope` during overlapping runs. The unique name preserves all placement expectations.
- `ee3aaa1e` `tests/isolation.ts`. The design names the preload as the shared strip point. The change implements that scope.
- `ee3aaa1e` `tests/AREA.md`. The design calls for the preload documentation update and the changed sentence describes that behavior.

`src/test-files.ts` covers all five paths through the `tests` segment.

## 2026-11-28 check.repair

F1 resolved in `54387e430cb8d2ad8d660e460509451348a9eec1`. The existing criterion 1 Bun test now runs its original child command with `entry-alias` first on PATH. The alias points to the scratch-rendered `tool-entry` directory. The original literal-name and BASH_ENV cases still run with the same assertions.

- Deliberately disabling real-directory recognition made only the new variant fail. The unwired reference shell was placed in a `tools/t-*` cgroup. `check crit1-alias-red: 1 implementation/check-crit1-alias-red-1795853481667-1080751.log`
- With recognition restored, `akrogon run-check --name crit1 -- bun test tests/isolation.test.ts` on the repair commit returned 2 pass, 0 fail. `check crit1: 0 implementation/check-crit1-1795853488177-1082763.log`

The repair commit changes only the criterion 1 test. The criterion 2 rendering test, criterion 3 run-check test and criterion 4 lesson proof retain their earlier evidence because their inputs are unchanged.

`akrogon verify` returned green in 125 seconds on the repair commit. Receipt `64c2e0ae-0b9f-4fed-bd6f-65188900ca17` records format, typecheck and test at exit 0. The updated criterion 1 test passed in the full suite and each of its five reruns. The full suite passed 1,571 tests and the changed-file reruns passed 40.

- `verify format: 0 implementation/check-format-1795853499371-1083634.log`
- `verify typecheck: 0 implementation/check-typecheck-1795853502209-1083634.log`
- `verify test: 0 implementation/check-test-1795853621264-1083634.log`
