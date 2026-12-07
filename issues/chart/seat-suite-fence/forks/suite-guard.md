# akrogon's own whole-suite guard (Fog item)

## Question

1. Is akrogon's own refusal built, where, and under which caller value?
2. What counts as a whole run?
3. Its own leaf or folded into the code leaf?
4. Also guard a seat's bare `bun test` through `AKROGON_SEAT_CGROUP`?

### Carries

- CHART.md Fog (A told the operator it folds this in unless the operator objects). Signpost 3a. Operator o1 (no akrogon suite trim chart): akrogon's suite stays in `checks`.
- check-caller.md Taken: `AKROGON_CHECK_CALLER`.

## Findings

- Harm: suite-waits ran 26 whole-suite run-checks under names other than `test`, 101-564 s each, some three at once, outside the `full` line (issues/timings.jsonl, B). swf-bseq-1 about 13 of 32 cores for 25+ min (CHART.md Fog). The text rule exists (implement-issue/SKILL.md:25). Existing code point: the bunfig.toml preload tests/isolation.ts, run before every `bun test` that loads this repo's bunfig (A,B,C,D; D R5 on the scope of "any spelling").
- Refuse only under `run-check`. Unset (operator hand run, the old release running this branch's preload) passes (C pitfall 1).
- Whole-run rule: Bun reads a bare positional as a name filter and the guard has no flag table, so use run-check's existing rule (src/run-check.ts:231-265): narrow only when a token starts with `./` or `/` and names an existing regular file, and no such token names a directory (B R5, C R4).
- Gap: `bun test ./tests/*.test.ts` names every file and passes. A count limit has no named source (B R6).
- Under `--parallel=4` the refusal prints per worker and takes about 1.1 s. Done-criteria name no timing or single-line stderr (C R4).
- Split: D R3, the consumer shares no file with the producer. The design rule for a `blocked-by` output the producer can merge with its own proof makes the producer a prerequisite leaf. Split, the guard is proven through the landed export (B R7).
- `AKROGON_SEAT_CGROUP`: B R9 and C say it is present in a bare seat `bun test` and absent under run-check and verify. D: not proof of provenance. No harm from a bare seat `bun test` is recorded.
- package.json:6's systemd-run service carries no caller value, so the guard passes it whether or not it starts from run-check (D R2). Outside coverage.

## Charting proofs

- Bun preload argv and early exit. Command: in a scratch folder with bunfig.toml `[test] root="tests" preload=["./tests/pre.ts"]`, a preload printing `/proc/self/cmdline` and, for `--test-worker`, `/proc/<ppid>/cmdline`, and two one-test files: `bun test --parallel=2`, `bun test --parallel=2 ./tests/a.test.ts`, `bun test --parallel=2 ./tests/a.test.ts ./tests/b.test.ts`, `sh -c 'exec bun test --parallel=2'`, `PROBE_REFUSE=1 bun test --parallel=2` (preload `process.exit(1)`). Identity: operator user, no secrets. Version: bun 1.4.5. Date: 2026-12-06. Result: one-file run is single-process with the real args in self cmdline; multi-file and whole runs use `--test-worker` children without selectors and the parent cmdline holds the real args, wrapped too; the refusing preload exits 1 in 45 ms with 0 test bodies. Cleanup: scratch folder in the session scratchpad, removed after the pass. Limits: does not prove akrogon's 113-file `--parallel=4 --no-isolate` timing (C: about 1.1 s, rc 1, 0 bodies), that run-check passes the caller value (L1's own criterion), or the package.json service route. C and D ran the same probe independently (slots/map-C.md, map-D.md).
- Bun selection behavior (2026-12-07, bun 1.4.5, disposable project in the session scratchpad with one test file holding a marker test and one other test, removed after): `bun test -t 'standalone marker'` ran the marker once, exit 0; `bun test --rerun-each=5 ./tests/a.test.ts -t 'standalone marker'` ran it five times, exit 0. D ran the same with this repo's preload. Limits: Bun's own behavior, not the guard.
- One-file e2e load with no body (2026-12-07, main 3e8c96fb): `TMPDIR=<scratch> bun test ./tests/e2e/notices.e2e.ts -t '__no_match_probe__'` printed `regex "__no_match_probe__" matched 0 tests. Searched 1 file (skipping 1 test)`, exit 1 (Bun's no-match exit). notices.e2e.ts has no import-time side effects; watch-consults, watch-live and watch-stop run `await holdSession()` on import and brake.e2e.ts parses `AKROGON_SESSION_MINUTES` on import (C, D). Limits: no guard yet; shows the signal criterion 2 reads.
- `/usr/bin/bun` exists (2026-12-07, `ls -l /usr/bin/bun`: root-owned executable; `command -v bun` gives /usr/sbin/bun, a link into /usr/bin) (B).

## Taken

A's pick (semi-autopilot, 2026-12-06), signpost 3a and the evidence above:

1. Build it. At the top of tests/isolation.ts, before the temp sweep: when `AKROGON_CHECK_CALLER` is `run-check` and the run is whole, exit non-zero with a message naming `akrogon verify` and the `./path` form. Any other value or unset passes.
2. Whole means no token that starts with `./` or `/` and names an existing regular file, or any such token naming a directory. Tokens are read from `/proc/self/cmdline`, or the parent's when the process is a `--test-worker`. A bare filter and a space-separated flag value count as whole.
3. Its own leaf `suite-guard`, owning tests/isolation.ts (and tests/AREA.md if it describes the preload), `blocked-by: [run-fence]`.
4. No `AKROGON_SEAT_CGROUP` condition. Stated gaps: a bare seat `bun test`, the package.json service and a glob naming every file pass.

Reason: real harm, an existing text rule that did not stop it, and an existing code point every spelling passes through (3a). The split proves the guard through the landed export and keeps the producer free of Bun argv handling (D R3, B R7).

Rejected: fold into the code leaf (proof cannot go through the installed export, B R7). Text only (3a's bar is met). A count limit for globs (no named source). `AKROGON_SEAT_CGROUP` condition (no recorded harm from bare seat runs, 3a; D: not provenance).

Standing dissent: B and C, add the `AKROGON_SEAT_CGROUP` condition.

Binding avoidance mechanisms for suite-guard: done-criteria (a) under `run-check`, `bun test`, `sh -c 'exec bun test --parallel=4'`, `bun test scoreboard` and `bun test --timeout 120000` exit non-zero before any test body, naming `akrogon verify`; (b) under `run-check`, `bun test ./tests/scoreboard.test.ts` and a two-file `./` run run their tests; (c) with the value unset or `verify-leaf`, a whole run runs (the leaf's own `akrogon verify` receipt shows the last); (d) the second half of `checks.test` (changed files by `./` path, `--rerun-each=5`) still runs. No criterion names a duration or stderr line count.

Correction 2026-12-06 by A after the final-shape check (slots/final-check-B.md F4-F7, final-check-C.md 3-4, final-check-D.md F1, F3):
- Pick 2 reads only the tokens after the `test` subcommand. A token counts as narrow only when it starts with `./` or `/`, names an existing regular file, and the file name follows Bun's test file naming (`*.test.*`, `*_test.*`, `*.spec.*`, `*_spec.*`), the outside standard for what `bun test` runs. Non-test paths such as `--preload ./tests/isolation.ts` or `./bunfig.toml` do not count.
- Criterion (a) adds `/usr/bin/bun test` and `bun test --preload ./tests/isolation.ts`, both refused.
- Criterion (c) is shown by a cheap whole run: `env -u AKROGON_CHECK_CALLER bun test -t '<one test name>'` inside run-check runs one test body. The leaf's own `akrogon verify` receipt shows `verify-leaf`.
- Criterion (d) is shown by a recorded run-check of `checks.test`'s rerun argv with one `./tests/<file>.test.ts`, since the leaf changes no test file and its verify feeds that half nothing.
- Proof form: recorded runs at the real boundary. A kept test, if the planner's proof order picks one, is a new file this leaf owns.
- Brief precondition: the installed release (`readlink -f $(command -v akrogon)`) contains run-fence's landed commit. When it does not, the seat stops `failed` with that reason.
- tests/AREA.md:12 describes the preload, and area-stale-ref's leaf edits tests/AREA.md. suite-guard is written only after area-stale-ref's leaf lands (6a).

Correction 2026-12-06 by A after the re-check (slots/final-recheck-B.md C1, final-recheck-C.md 1, final-recheck-D.md F1-F2), replacing the file-name rule in the correction above:
- A narrow token's file name matches akrogon's own test-file name list, the `basenames` patterns in src/test-files.ts:13 (`*.test.*`, `*.spec.*`, `*.e2e.*`, `*_test.*`). This is an akrogon restriction, not Bun's: Bun runs any explicit file (D F2), and the refusal message says to name a test file. Open for the plan: export that list from src/test-files.ts and import it in the preload rather than keep a second copy (src/test-files.ts joins suite-guard's files).
- Criterion (b) adds `bun test ./tests/e2e/brake.e2e.ts`-style one-file e2e runs, which pass the guard (lifecycle-rules runs e2e tiers through run-check).
- Stated gap: a path-valued flag written with a space and pointing at a test-named file (`--coverage-dir ./a.test.ts`) reads as narrow. The guard has no flag table, and run-check's own rule has the same gap (src/run-check.ts:231-238).
