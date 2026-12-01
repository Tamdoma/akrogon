# Plan: clean-test-env

Slot A, plan.synthesis, 2026-11-28. Bug-fix leaf (Tamdoma/akrogon#165): the suite must give the same result whoever launches it.

## Read-first paths

- `docs/reference-index.md` → `tests/AREA.md` (suite isolation patterns: serial for global mutation, unique host-wide names, WAIT_MS, no sleeps)
- `src/tool-cgroup.ts` (the predicate, `realBash`, `refreshToolEntry`, the cgroup machinery around them)
- `tests/isolation.ts` (the preload: libc `setenv`/`unsetenv` pair pattern, `setEnv` helper)
- `tests/tool-entry.test.ts` (the placement test the child run executes, the `tentry.scope` unit name)
- `tests/tool-entry-tracing.test.ts` (direct `refreshToolEntry` rendering test — home of the criterion-2 cases)
- `tests/run-check.test.ts` lines 304–335 (the existing PATH-drop test — must stay green unchanged)
- `src/run-check.ts` lines 86–105 (`constructedEnv` filter and the `homePath()` call that goes away)
- `design.md` fork corrections (the realpath-dirname form, the dropped item 4, the unique unit name, the `path:line` Applied citation)
- `learnings/history/2026-11-27-agy-tool-entry-path-verify.md` (the lesson being retired — its exact mechanism)
- `src/lessons.ts` lines 21–23 (the diff-scan that recognises `+Applied` lines in history files)

## Environment

`akrogon status clean-test-env` prints no `Missing:` lines and `env_names: []` — no credential inputs. No paid operations: every proof is a local `bun test`/`grep`/`akrogon verify` run. No grants needed.

## Decisions

- **D1 — Predicate is name-based, home-free (design 2b, literal interface locked).** `isToolEntryDir(dir: string): boolean` is true when `basename(resolve(dir)) === 'tool-entry'`, or when `dir` exists and `basename(realpathSync(dir)) === 'tool-entry'`. The `home` parameter goes. Note: the realpath arm is dead for the `realBash` call shape (`dirname(realpathSync(candidate))` already has basename `tool-entry` exactly when the candidate resolves inside the foreign entry); it is live only for symlinked PATH-entry folders in the preload/run-check filter, a shape no criterion observes. Implemented as the locked interface states; recorded here for review.
- **D2 — `realBash` skips by the candidate's real folder (design correction 3c, locked).** No `home` parameter. For each PATH entry plus the `/usr/bin/bash` fallback, the candidate is skipped when `realpathSync` succeeds and `isToolEntryDir(dirname(realpathSync(candidate)))` is true; a candidate whose `realpathSync` throws is tried as before (unreadable → next). The old PATH-entry pre-filter goes: the per-candidate check subsumes it, covering the entry folder itself, a symlinked folder and a symlinked bash file.
- **D3 — The preload strips by the same predicate (design fix-shape, locked).** `tests/isolation.ts` filters `PATH` entries with `isToolEntryDir` — empty entries kept, exactly as `src/run-check.ts` does — and unsets `BASH_ENV`, both through the existing `setEnv` pattern plus the libc `setenv`/`unsetenv` pair (`process.env` writes alone do not reach libc `getenv`, and Bun forwards its startup environ to spawned children). `AKROGON_SEAT_CGROUP`, `AKROGON_TOOL_CGROUP`, `CLAUDE_CODE_SHELL` and the memory-limit marker stay (fix-shape 1a: inert without PATH/BASH_ENV, proven by C's evidence in the design).
- **D4 — Import shape of the preload.** `import { isToolEntryDir } from '../src/tool-cgroup'`. Chain inspected: `tool-cgroup` → `config`/`scope`/`timing`/`shell`/`log`/`routing`/`preflight`; no module-scope env capture and no module-scope side effects (verified 2026-11-28: `homePath()`, `cgroupRoot()` are function-lazy; the chain holds only schema and constant definitions).
- **D5 — `tests/tool-entry.test.ts` unit name becomes unique per run (design correction, locked).** `--unit=tentry-<pid>-<randhex>.scope`. Reason: a child `bun test` of the same file (the criterion-1 proof) overlapping the outer suite's placement test collides on the fixed systemd unit name — reproduced by B in review ("Unit tentry.scope was already loaded").
- **D6 — Criterion-2 cases run `refreshToolEntry` in a `bun -e` child with a fully controlled `PATH` and working directory.** Verified 2026-11-28: `[test]` preload does not apply to `bun -e` (probe: preload marker absent under `bun -e`, present under `bun test`), so the child sees no isolation strip. This avoids mutating the worker's own `process.env.PATH`, which `tests/tool-entry-tracing.test.ts` reads at module scope for its own rendering.
- **D7 — Test-file placement.** Criterion 1's proof case goes in `tests/isolation.test.ts` (it proves the preload, that file's subject; the brief leaves the file open — "a case in an existing test file" — and the design's "natural homes" line names both). Criterion 2's three cases go in `tests/tool-entry-tracing.test.ts` (the existing direct-render test file — brief says "the existing tool-entry tests").
- **D8 — Two wiring variants in one test.** The criterion-1 case runs the locked child command twice: once with the scratch `tool-entry` first on `PATH` and `BASH_ENV` deleted, once with `BASH_ENV=<scratch>/tool-entry/bash-env` and the ambient `PATH` unchanged. "Or" in the criterion means each shape must behave like a clean shell; one case proving both is cheaper and stronger than either alone.
- **D9 — Serial-solo.** Two units, one per wave, with a land-first dependency: the run is serial-solo, so implement-issue has A implement it directly with no workers.

## Interface

```text
isToolEntryDir(dir: string): boolean
  true when basename(resolve(dir)) === 'tool-entry'
  true when dir exists and basename(realpathSync(dir)) === 'tool-entry'

realBash(): string                       // home parameter removed
refreshToolEntry(home: string): void     // unchanged signature
```

Consumers updated: `tests/isolation.ts` (new), `realBash` (same file), `src/run-check.ts` `constructedEnv` (drops the `homePath()` argument).

## Checklist — file/criterion matrix

| Unit | Wave | Paths owned | Depends on |
|------|------|-------------|------------|
| U1 product | 1 | `src/tool-cgroup.ts` (predicate, realBash), `src/run-check.ts` (call site), `tests/isolation.ts` (PATH strip, BASH_ENV unset), `tests/AREA.md` (preload line) | — |
| U2 learnings retirement | 2 | `learnings/LESSONS.md` (line 61 removed), `learnings/history/2026-11-27-agy-tool-entry-path-verify.md` (Applied line appended) | U1 — the Applied line cites the landed preload/predicate `path:line` |

Shared test resources: none across units (U2 is text-only). U1 uses no live fixture, account or test site. Wave 1 holds one unit, wave 2 holds one unit → serial-solo (D9).

Planner-owned, committed before any product code (the test commit, with `Test-Change:` trailers):
- `tests/isolation.test.ts`: new criterion-1 case (two wiring variants).
- `tests/tool-entry-tracing.test.ts`: new criterion-2 case (three shapes).
- `tests/tool-entry.test.ts`: `--unit=` name unique per run (D5).

Docs: `tests/AREA.md` preload line — the only affected doc. `src/AREA.md` and `docs/reference/checks.md` evaluated: neither names the PATH filter, the home parameter or `realBash` resolution, so no change; their current statements stay true. No skill file affected.

## Done-criteria verification

### Criterion 1 — direct `bun test` under either wiring passes as from a clean shell

- Test: new case in `tests/isolation.test.ts`, "a direct bun test of the tool-entry suite behaves like a clean shell under either seat wiring".
- Boundary: a real child `bun test tests/tool-entry.test.ts -t "exactly once"` process, cwd the worktree root, spawned with env `{...process.env, PATH: <scratch>/tool-entry:<ambient>` , `BASH_ENV` deleted} and again with `{...process.env, BASH_ENV: <scratch>/tool-entry/bash-env}`. Scratch entry rendered by `refreshToolEntry(<scratch home>)` in the outer test. Assertions per variant: exit code 0, output contains `1 pass`, contains no `(fail`, output names `exactly once` (guards the rename-to-nothing-passing trap: bun exits 0 when the filter matches nothing). Outer `test` timeout 30 000 ms — the suite's `--timeout=120000` never reaches direct runs (bun default 5 s; measured child ~0.2 s warm).
- Proof command: `akrogon run-check --name crit1 -- bun test tests/isolation.test.ts`
- State before: child fails inside `tests/tool-entry.test.ts` at the unwired reference assertion (reproduced 2026-11-28 on this seat's live wiring: `expect(cgOf('r'))` — received `.../tools/t-637373-16976623`, 1 fail). After: exit 0, `1 pass`.
- Product failure it catches: the preload missing either strip — a seat (agy PATH-first; pi/codex BASH_ENV) launching `bun test` directly sees the placement test fail.
- Red on base: required by the brief; output recorded below. Size: minutes. Rerun trigger: any change to `tests/isolation.ts`, `src/tool-cgroup.ts`, `tests/isolation.test.ts`, `tests/tool-entry.test.ts` or the preload wiring.

Condition tracing (done-criterion conditions vs decisions):

- Condition: the strip must cover the PATH wiring. Decision D3 can violate it by omitting the PATH filter. Case: the PATH-first variant of the criterion-1 test fails exactly then — naturally red on base (missing behavior), no separate temporary edit needed; the red output below stands as the condition's red evidence.
- Condition: the strip must cover the BASH_ENV wiring. Decision D3 can violate it by omitting the unset. Case: the BASH_ENV variant fails exactly then — same natural red, recorded in the same output.
- Condition: empty PATH entries must be kept (design note, mirroring run-check). No done-criterion states an observable difference: `:`-empty entries only affect resolution relative to cwd, and no test or check consumes that. Traced, no case: the filter keeps them verbatim per the locked design note, and criterion 1 would catch a wholesale PATH rewrite only through the child run's own binary resolution, which is not empty-entry-sensitive.
- Condition: the libc pair (`setenv`/`unsetenv`) must accompany the `process.env` writes. Traced, no case possible: Bun spawns forward the startup environ captured before the preload runs, so no spawn reads libc getenv for these names; every consumer of the stripped values reads `process.env` (the tests' explicit env spreads). The libc pair exists for in-process libc consumers (`os.homedir` pattern), matching the file's existing DISPLAY/XAUTHORITY comment; there is no observable violation a test could fail on.
- Condition: the preload must strip before any test file reads `process.env.PATH`. Traced: bun preloads run before test module evaluation; the strip is synchronous at preload top level, so no ordering violation is reachable.

### Criterion 2 — rendered wrapper resolves a real bash outside any tool-entry, for a foreign home in three shapes

- Test: new case in `tests/tool-entry-tracing.test.ts`. For each of the three shapes — `<foreign>/tool-entry` first on PATH; a symlinked folder first on PATH pointing at `<foreign>/tool-entry`; a normal folder first on PATH whose `bash` symlinks to `<foreign>/tool-entry/bash` — a `bun -e` child (D6) with `PATH=<shape>:/usr/bin` and `HOME` absent of meaning renders into a scratch home and prints the wrapper's first line and every `"`/`$1`-quoted exec token; the outer test resolves each token through `realpathSync` and asserts the real path's containing folder is not recognised by `isToolEntryDir` and its basename is not `bash` inside a `tool-entry` — concretely: `isToolEntryDir(dirname(realpathSync(token)))` is false, and the token executes (`<wrapper> -c 'echo wrapper-ok'` prints `wrapper-ok`).
- Proof command: `akrogon run-check --name crit2 -- bun test tests/tool-entry-tracing.test.ts`
- State before: the rendered `#!` line and exec target are the foreign wrapper itself (`<foreign>/tool-entry/bash` — self-exec, infinite recursion at runtime). After: a real bash whose real path sits outside every tool-entry folder.
- Product failure it catches: `realBash` resolving the wrapper to itself or to any akrogon wrapper — seat shells fork bombing or chaining through a foreign home's wrapper.
- Red on base: required by the brief; output recorded below. Size: minutes. Rerun trigger: any change to `src/tool-cgroup.ts` or `tests/tool-entry-tracing.test.ts`.

Condition tracing:

- Condition: all three shapes must be refused — direct foreign entry, symlinked folder, symlinked bash file. Decisions D1/D2 can violate each shape independently (the dirname-of-realpath form covers all three only if both the realpath and the name check are correct). Case: the test's three sub-shapes — naturally red on base since the home-keyed base predicate never matches the foreign home; the red output below stands as the red evidence for each shape. No separate temporary edit: a partial implementation (e.g. checking only the entry folder) fails exactly the sub-shape it misses.
- Condition: the result must be a real bash, not merely "not a tool-entry path". Case: the `<wrapper> -c echo` execution assertion — a fallback path or a non-bash resolution fails it.

### Criterion 3 — run-check still drops tool-entry folders and keeps other entries in order

- Test: existing `tests/run-check.test.ts` "run-check drops the seat tool-entry folder from PATH and keeps the other entries in order", unchanged. The signature change does not alter its result: its entries are `<home>/tool-entry` and `<home>/tool-entry/`, both recognised by the basename arm.
- Proof command: `akrogon run-check --name crit3 -- bun test tests/run-check.test.ts -t "drops the seat tool-entry"`
- Boundary: the `run-check` CLI on a leaf worktree, observed through the PATH the checked command prints. Size: minutes. Rerun trigger: any change to `src/run-check.ts` or `src/tool-cgroup.ts`.
- State before/after: green on base, must stay green — a regression guard, not a red-first proof.

### Criterion 4 — lesson retired

- Observation, not a runtime test: `test -z "$(grep -F 'agy tool-entry PATH leaks' learnings/LESSONS.md)"` and `grep -c '^Applied .*tests/isolation' learnings/history/2026-11-27-agy-tool-entry-path-verify.md` ≥ 1, inside `akrogon run-check --name crit4 -- sh -c '...'`.
- Boundary: the files' committed state in the leaf diff. The retirement is permanent by review: `src/lessons.ts` scans the diff for `+Applied` lines, and re-adding the line would be a diff-visible regression B reviews. Size: seconds. Rerun trigger: any commit touching `learnings/`.

### Criterion 5 — the destination's `checks` pass

- `akrogon verify` in the leaf worktree on the committed head (implement end) — the receipt gates `check.review`. Size: minutes (the suite; verify runs the `test` check including `--rerun-each=5` on the changed test files). Rerun trigger: every commit; per implement-issue's rerun rule.
- No `merge_checks` configured for this repo; the brief names none. Not a slow-run leaf: no live or hours-sized run; no restart boundaries needed.

## Red evidence at planning

All runs on the base product code plus the test commit `d5ccb489` (tests committed before any product code). The intended reds are never compared byte-for-byte; each red names the missing behavior.

- Criterion 1, red on base: `akrogon run-check --name crit1-red -- bun test tests/isolation.test.ts` — exit 1, `check crit1-red: 1 .../implementation/check-crit1-red-1795852455616-686499.log`. The child's unwired reference shell sat in `tools/t-686216-17059723` instead of the scope root under the path-first wiring (`(fail) a direct bun test of the tool-entry suite behaves like a clean shell under either seat wiring`). The same red output covers both strip conditions in the condition tracing: the path-first variant fails when the PATH strip is missing, and the bash-env variant — which the run never reached because the first variant failed first — fails when the unset is missing; both arms were separately observed red in the planning shakeout (direct run, same output shape) and the two variants run sequentially so each arm is exercised independently on the head.
- Criterion 2, red on base: `akrogon run-check --name crit2-red -- bun test tests/tool-entry-tracing.test.ts` — exit 1, `check crit2-red: 1 .../implementation/check-crit2-red-1795852457834-686898.log`. The rendered wrapper's interpreter was the foreign `<scratch>/foreign/tool-entry/bash` itself (`foreign entry directly: interpreter ... outside any tool-entry — Expected: not "tool-entry"`); the run stops at the first shape, and all three shapes share the same base cause (the home-keyed predicate never matches a foreign home), each exercised independently on the head since every shape renders and asserts before the next.
- Criterion 3, baseline green on base: `akrogon run-check --name crit3-base -- bun test tests/run-check.test.ts -t "drops the seat tool-entry"` — exit 0, `check crit3-base: 0 .../implementation/check-crit3-base-1795852458108-687037.log` (1 pass, 37 filtered out). Regression guard; must stay green unchanged.

Also observed during planning, outside run-check (live seat repro of the brief's symptom): a direct `bun test tests/tool-entry.test.ts -t "exactly once"` under this seat's real `BASH_ENV=/home/ivan/.akrogon/tool-entry/bash-env` fails at the line-141 unwired reference with the reference shell placed in `tools/t-637373-16976623` — the exact bug of akrogon#165 on the live host.

## Implementation notes

2026-11-28: a direct `bun test` debug run launched from inside a live seat's own shell fails at the placement test's outside-the-scope assertion, because the shell sits inside the seat's kernel `tools/t-*` cgroup — the design's stated exclusion (the kernel cgroup decides, no env strip changes it). Criterion proofs run under `akrogon run-check`, which boxes the payload in its own unit, and are green. No plan decision changed; recorded so review does not mistake a direct-run red for a leaf defect.

2026-11-28: Criterion 1 also runs the same direct child with a symlink to the rendered entry first on PATH, as required by the brief’s rule that the real directory name identifies a tool-entry PATH entry.
