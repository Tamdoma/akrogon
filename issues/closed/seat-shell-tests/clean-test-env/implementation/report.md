# Implementation report: clean-test-env

Slot A, implement, 2026-11-28. Serial-solo run (every wave holds one unit per plan D9), no workers, no paid operations.

Base: `67ceaf29c0a767a46a74779ab6a2c958fb2f3ea0`. Committed head: `6e53f2cd6085568f53e57b50821270b675b21e85`. Branch refresh: `git fetch origin` + rebase ran before the first unit and after the last commit — already current, nothing moved.

## Commits

1. `60bbd49d` test: criterion proofs red on base, unique placement unit name (planning commit — tests before product code).
2. `ee3aaa1e` fix: the product change — name-based `isToolEntryDir` with no home argument, `realBash` skipping by the candidate's real folder, the preload strip of tool-entry PATH entries and `BASH_ENV`, the `run-check` call site, the `tests/AREA.md` preload line.
3. `6e53f2cd` learnings: retire the agy tool-entry PATH lesson — line removed from `learnings/LESSONS.md`, `Applied 2026-11-28 by tests/isolation.ts:85 …` appended to the history file naming the preload strip and `src/tool-cgroup.ts:91`.

## Changed files and reasons

- `src/tool-cgroup.ts` — D1/D2: `isToolEntryDir(dir)` true when `basename(resolve(dir))` or the real path's basename is `tool-entry`; `realBash()` skips a candidate whose `dirname(realpathSync(candidate))` is one, covering direct, symlinked-folder and symlinked-bash-file shapes; the old PATH pre-filter dropped as subsumed; `refreshToolEntry` call updated.
- `src/run-check.ts` — `constructedEnv` filter calls the new signature; behavior unchanged for its existing entries (criterion 3 green).
- `tests/isolation.ts` — D3: the preload filters PATH with the same predicate keeping empty entries, and unsets `BASH_ENV`, both through the existing setEnv/unsetenv libc pair.
- `tests/AREA.md` — the preload line gains the strip sentence.
- `tests/isolation.test.ts`, `tests/tool-entry-tracing.test.ts`, `tests/tool-entry.test.ts` — planner's test commit (unchanged during implement).
- `learnings/LESSONS.md`, `learnings/history/2026-11-27-agy-tool-entry-path-verify.md` — retirement per criterion 4.

## Proof results (all on head `6e53f2cd` unless noted)

- Criterion 1 — green: `akrogon run-check --name crit1 -- bun test tests/isolation.test.ts` → exit 0, 2 pass 0 fail, `check crit1: 0 .../implementation/check-crit1-1795852775602-707621.log`. Both wiring variants (scratch tool-entry first on PATH; BASH_ENV naming the scratch bash-env) pass the child `bun test tests/tool-entry.test.ts -t "exactly once"` as from a clean shell. Red on base recorded at planning (`check crit1-red: 1 .../implementation/check-crit1-red-1795852455616-686499.log`). Wall time: seconds.
- Criterion 2 — green: `akrogon run-check --name crit2 -- bun test tests/tool-entry-tracing.test.ts` → exit 0, `check crit2: 0 .../implementation/check-crit2-1795852775789-707984.log`. All three foreign-home shapes render a wrapper whose interpreter and exec target resolve outside any tool-entry folder and execute `wrapper-ok`. Red on base at planning (`check crit2-red: 1 .../implementation/check-crit2-red-1795852457834-686898.log`). Wall time: seconds.
- Criterion 3 — green, unchanged: `akrogon run-check --name crit3 -- bun test tests/run-check.test.ts -t "drops the seat tool-entry"` → exit 0, `check crit3: 0 .../implementation/check-crit3-1795852776039-708179.log`. Wall time: seconds.
- Criterion 4 — green: `akrogon run-check --name crit4 -- sh -c 'test -z "$(grep -F ...)" && grep -c "^Applied ..." …'` → `crit4-ok`, `check crit4: 0 .../implementation/check-crit4-1795852756286-705661.log`. Wall time: seconds.
- Criterion 5 — green: `akrogon verify` on the committed head: format 0, typecheck 0, test 0 (`verify leaf 6e53f2cd6085568f53e57b50821270b675b21e85: green`; logs `check-format-1795852785666-708583.log`, `check-typecheck-1795852788335-708583.log`, `check-test-1795852904230-708583.log`). Wall time: ~2 minutes for the verify run overall.
- Targeted module proof during U1: `akrogon run-check --name u1-tool-entry -- bun test tests/tool-entry.test.ts` → 4 pass 0 fail, `check u1-tool-entry: 0 .../implementation/check-u1-tool-entry-1795852663595-698859.log`.

## Notes for review

- One direct debug run of `bun test tests/isolation.test.ts` from this seat's shell (not under run-check) fails at `tests/tool-entry.test.ts`'s outside-the-scope assertion because the debug shell sits inside this live seat's kernel `tools/t-*` cgroup. This is the design's stated exclusion ("A direct run inside a live seat's tools/t-* cgroup, which the kernel cgroup decides and no env strip changes, is off route"), not a leaf defect: the same command is green under `akrogon run-check`, which boxes the payload in its own unit, and criterion 1's boundary is the child run inside the checked environment.
- D1's recorded caveat stands: the predicate's realpath arm is dead for the realBash call shape (dirname-of-realpath already has basename `tool-entry` exactly in the foreign case) and live only for symlinked PATH-entry folders in the preload/run-check filter; implemented per the locked literal interface.
- The `verify` run exercised the leaf's own scenario end-to-end: this seat is pi with `BASH_ENV=/home/ivan/.akrogon/tool-entry/bash-env` live, and the suite inside verify is green — the exact seat wiring that failed akrogon#165 no longer leaks.

## Known limitations / unverified criteria

None. No operator action needed. No proof-command corrections made.
