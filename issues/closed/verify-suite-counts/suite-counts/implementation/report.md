# Report: suite-counts

## Base and head

- Refreshes: opening refresh was a no-op (branch already on the then-current main, base `6461ba43`, head `e25ab7ed`); a mid-pass refresh after the implementation commit rebased onto the new main, prior base `6461ba43` new base `fb7aa77a`, prior head `5ed5022f` new head `a65ecb3f` (clean replay, no conflicts).
- Final base `fb7aa77a`, committed head `f2af0c827250c989c5b2b496e8fec248beef3d20`.

## What changed and why

Inline run (`implement: inline`), no workers. The plan holds gap decisions and no steps, so the implementation was decided once in code keeping every gap decision.

- `src/verify.ts` — run, `slow`, `slow.first`, command, `rerun`, `durations` item and `scripts` item objects now read with `z.looseObject` (key-preserving, write stays fully typed; criterion 3); the run schema gains optional `test_files`/`test_lines`, the command and rerun schemas gain optional `ms`, `tests_run`, `scripts`, `script_count`; new `scanSuiteFacts` scans one leg's output for `Ran N tests` lines (chain prefix dropped, singular and plural forms) and `<chain> | Done in <t>` lines (ms and s units, chains that strictly token-prefix another chain dropped as wrappers, trimmed tokens rejoined with ` | `, duplicates kept, 20 slowest, count over all post-drop lines), absent fields when no line matches, never a zero (D1, D2, D3); `commandRow` records one leg's facts beside that leg's log on merge-scope rows only (D10), top leg for the rerun and inside `rerun` for the first leg.
- `src/tree-counts.ts` (new, beside `src/test-files.ts` per the leaf architecture) — `treeTestCounts` reads `git ls-tree -r -z` for names and one `git cat-file --batch` stream for blob contents of discovered test files only (D7); discovery is bun's rule on the basename (`.test`/`_test`/`.spec`/`_spec` before js, jsx, ts, tsx, mjs, cjs, mts, cts), paths under `issues/` and under `fixtureSegments` excluded (D9); an empty file counts 0 lines, otherwise newline count plus one when the last line lacks a newline (D8). `runOnce` counts once per merge-scope row, base runs included, before the initial receipt write; leaf-scope rows record nothing.
- `src/test-files.ts` — `fixtureSegments` exported; `namedTestFile` and `testFile` unchanged.
- `src/run-check.ts` — `checkedRun` returns `duration_ms`, the command's own run time measured from spawn, without admission wait (the same value already written to the `check_end` timing row).
- `src/timing-report.ts` — `akrogon timing --suite` prints one line per completed, setup-0, merge-scope run without `compares` that carries `test_files`, in the window by run start, ascending (D6): `<date> <leaf> files <n> lines <n> tests <n> wall <dur> slowest <ms>ms <chain>` or `slowest -` (D4), tests run summed over each command's first leg (rerun leg when present), slowest across first legs; one trailing `<n> runs without suite counts` covers in-window eligible rows lacking `test_files`, printed even at 0 (D4, D5).
- `src/akrogon.ts` — timing grammar accepts `--suite --since` with optional `--until`, refuses `--until` on every other form and `--suite` without `--since`; date parse order is grammar, then zod date parsing, then the `--until` ordering refusal, each exiting 1 with `TIMING_USAGE` (D11).
- `src/usage.ts` — `VERB_OPTIONS.timing` gains `suite` and `until`; `TIMING_USAGE` gains `| --suite --since <YYYY-MM-DD> [--until <YYYY-MM-DD>]`.
- `tests/command-reference.test.ts` — `contracts.timing` gains the `--suite` form (plan's docs-affected line; Test-Change trailer on the commit).
- `docs/reference/files.md` — the `verify-runs.jsonl` row documents the new run and leg fields, the key-preserving loose read and whole-ledger write-back, and the one-time rollback break to releases before this one, new keys only.
- `docs/reference/commands.md` — the timing row gains the `--suite` form and its effect.
- `src/AREA.md` — line 16 names the `--suite` report; the verify line now names the tree counts, leg facts and key-preserving loose read, replacing the stale "strict object" phrase (38 lines, sections unchanged).

## Implementation notes

None: no implementation-only constraint beyond plan.md arose; no locked decision was touched. `z.iso.date()` for `--since`/`--until` and the `since < until` lexicographic ordering are the design's named date rule. During work one naive assumption was corrected before any commit: bun's parallel-runner print has no `Done in` line for the `--parallel` script itself (probed on bun 1.4.5), which matches the tests' expectations without extra dropping.

## Criteria evidence

All proof ran on the committed head; the full suite ran inside `akrogon verify` on `f2af0c82`.

1. Criterion 1 (tree counts, per-leg facts, wrapper drop): `suite counts: a merge verify records tree counts and per-leg runner facts with wrapper chains dropped` — green, inside `check criteria-final` (head `a65ecb3f`) and inside the verify `test` log `check-test-1796504597236-727070.log` (head `f2af0c82`).
2. Criterion 2 (rescued row first-leg facts): `a merge rerun row keeps per-leg durations and timeouts with top-level timeouts a subset of failures` — green in the same two runs.
3. Criterion 3 (unknown keys survive the rewrite, old rows parse): `suite counts: a verify pass preserves unknown keys at every nested level of a ledger row` — green in the same two runs.
4. Criterion 4 (never a gate): `suite counts: a merge verify on a tree with doubled test files passes with the same exit` — green in the same two runs.
5. Criterion 5 (`--suite` lines and refusals): `suite counts: --suite prints eligible runs in the window and the trailing count, and refuses bad dates` — green in the same two runs.

## Commands run

- `akrogon run-check --name criteria-green -- bun test --timeout=120000 ./tests/verify.test.ts ./tests/timing-report.test.ts --test-name-pattern 'suite counts|per-leg durations|leaf rows carry no durations'` — exit 1 on the pre-commit working tree; the two tree-count tests failed because the ls-tree NUL split and the `cat-file --batch` header parse were wrong (fixed before the first commit): `implementation/check-criteria-green-1796503703186-3815936.log`.
- `akrogon run-check --name criteria-green2 -- bun test --timeout=120000 ./tests/verify.test.ts ./tests/timing-report.test.ts --test-name-pattern 'suite counts|per-leg durations|leaf rows carry no durations'` — exit 0, all 6 target tests green: `implementation/check-criteria-green2-1796503798615-3861221.log`.
- `akrogon run-check --name criteria-final -- bun test --timeout=120000 ./tests/verify.test.ts ./tests/timing-report.test.ts ./tests/command-reference.test.ts ./tests/cli-help.test.ts ./tests/state-home.test.ts ./tests/docs-links.test.ts --test-name-pattern 'suite counts|per-leg durations|leaf rows carry no durations'` — exit 0 on head `a65ecb3f` after the mid-pass rebase: `implementation/check-criteria-final-1796504048852-4123854.log`.
- `bun run typecheck` — exit 0.
- `bunx prettier --check src tests skills/chart-issues/scripts` — clean after `prettier --write` on the edited files.
- First `akrogon verify` — red: `tests/docs-em-dash.test.ts` failed on two em dashes I had written into the files.md row; caused by this leaf's diff, so no retry or known-red judgment applies. Repaired by rewriting the parentheticals without dashes (`docs(verify-suite-counts): drop em dashes from the verify-runs row`), committed as `f2af0c82`.
- Second `akrogon verify` — exit 0 on `f2af0c82`, run `4dd308b8-40d7-46bd-8dc1-3cb2bfc40c6f` joined as the pass service; setup, format, typecheck and test all green: `implementation/check-setup-1796504120993-50133.log`, `check-format-1796504128886-50133.log`, `check-typecheck-1796504356858-727070.log`, `check-test-1796504597236-727070.log` (the suite-counts tests green inside). Receipt: `verify leaf f2af0c827250c989c5b2b496e8fec248beef3d20: green`.

## Wall times (commands sized minutes)

- First `akrogon verify` (red at test): about 4.5 minutes (21:35–21:39 UTC).
- Second `akrogon verify` (green): about 8 minutes (21:39–21:47 UTC, including a wait behind another leaf's `test` full run); the `test` check itself 241 s.

No slow-run in-branch fixes beyond the em-dash repair above; no reused stages; no blocked checks.

## Known limitations

- Bun versions other than 1.4.5 are unproven (the design's stated limitation); the `Ran`/`Done in` scans pin the observed 1.4.5 output forms, and unreadable output yields absent fields, never a zero.
- `Ran` lines echoed by a script's own output count double (the plan's accepted heuristic, D2).
- `Done in` lines with units other than ms or s are not produced by bun 1.4.5 and would be skipped as unread output.
- No criterion is unverified; all five proofs are green on the committed head.

## Lessons

None found. No lesson applied.
