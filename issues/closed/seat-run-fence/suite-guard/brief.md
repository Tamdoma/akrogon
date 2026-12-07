# Brief: suite-guard

## What

akrogon's own test preload, tests/isolation.ts, refuses a whole `bun test` run started by `akrogon run-check`. At its top, before the temp sweep, when `AKROGON_CHECK_CALLER` is `run-check` and the run is whole, it exits non-zero before any test body runs, with a message saying to run the whole suite through `akrogon verify` or to name test files in the `./path` form. Any other value of `AKROGON_CHECK_CALLER`, or none, passes.

A run is narrow only when at least one token after the `test` subcommand starts with `./` or `/`, names an existing regular file whose name matches akrogon's test-file name patterns (the `basenames` list in src/test-files.ts: `*.test.*`, `*.spec.*`, `*.e2e.*`, `*_test.*`), and no such `./` or `/` token names a directory. Everything else is whole, including a bare name filter and a flag value such as `120000` or `./tests/isolation.ts`. The guard does not parse flags, so a space-separated flag value that is itself an existing test-named `./` path (`--coverage-dir ./a.test.ts`) reads as narrow; that is the decision's stated gap. (D) Tokens are read from `/proc/self/cmdline`, or from the parent's when the process is a `--test-worker`. The name patterns are imported from src/test-files.ts, not copied.

The suite's own child run in tests/isolation.test.ts (the test "a direct bun test of the tool-entry suite behaves like a clean shell under either seat wiring") writes its file argument as `./tests/tool-entry.test.ts`, so it is narrow when its parent runs under `akrogon run-check`. Its assertions stay as they are. (B,C,D)

tests/AREA.md's preload line says the preload also refuses a whole run under `run-check`.

The commands that show each criterion, all run through `akrogon run-check` unless the criterion says otherwise:
- Criterion 1: `bun test`, `/usr/bin/bun test`, `sh -c 'exec bun test --parallel=4'`, `bun test scoreboard`, `bun test --timeout 120000`, `bun test --preload ./tests/isolation.ts`.
- Criterion 2: `bun test ./tests/scoreboard.test.ts`; a two-file run naming two `./tests/<name>.test.ts` files; `bun test ./tests/isolation.test.ts`; and `bun test ./tests/e2e/notices.e2e.ts -t '<a name matching no test>'`, whose output holds Bun's "matched 0 tests" line and no refusal message (Bun's own exit code is not the proof). notices.e2e.ts is used because it has no import-time side effects: watch-consults, watch-live and watch-stop take the host e2e session lock on import, and brake.e2e.ts needs `AKROGON_SESSION_MINUTES` on import. (B,C,D)
- Criterion 3: `env -u AKROGON_CHECK_CALLER bun test -t '<one test name>'`, which runs one test body; and the leaf's own `akrogon verify`.
- Criterion 4: the `checks.test` second-half argv with one `./tests/<file>.test.ts` and `--rerun-each=5`.

Precondition: the installed akrogon release (`readlink -f $(command -v akrogon)`) contains run-fence's landed commit, so `akrogon run-check` exports `AKROGON_CHECK_CALLER`. When it does not, the seat stops the pass `failed` with that reason.

## Why

Seats keep running akrogon's whole suite through `akrogon run-check`: suite-waits ran 26 whole-suite run-checks of 101-564 s each, some three at once, outside the `full` line (issues/timings.jsonl), and another run held about 13 of 32 cores for 25+ minutes. The rule text in implement-issue ("the full check set runs only through `akrogon verify`") did not stop it. Every spelling of a `bun test` in this repo loads the bunfig preload, so the preload is the one code point every spelling passes through (Tamdoma/akrogon#193, akrogon half; Tamdoma/akrogon#191). It consumes the `AKROGON_CHECK_CALLER` value run-fence exports (`blocked-by: [run-fence]`).

## Done-criteria

1. Under `akrogon run-check`, a whole `bun test` exits non-zero before any test body runs, with a message naming `akrogon verify`, however it is spelled: bare, by absolute binary path, wrapped in `sh -c`, with a bare name filter, with a space-separated flag value, or with a flag whose value names a non-test file. (D)
2. Under `akrogon run-check`, a run naming one or more existing test files by `./` path runs its tests, the suite's own child run of the tool-entry file still runs when the file that starts it runs under `akrogon run-check`, and a one-file e2e run by `./` path is not refused by the preload, with no e2e test body run (signpost 7a). (B,C,D)
3. With `AKROGON_CHECK_CALLER` unset or `verify-leaf`, a whole run is not refused: an unset run filtered by `-t` to one test runs that body, and the leaf's own `akrogon verify` runs the whole suite. (B)
4. The second half of `checks.test` (changed test files passed by `./` path with `--rerun-each=5`) still runs its tests under `akrogon run-check`.
5. tests/AREA.md's preload line states that the preload refuses a whole run under `akrogon run-check`. The reviewing seat reads it.
