# Suite counts and script time (#188)

## Question

1. Where does each count come from, what is a "script" for wall time, what is kept on a rescued row, and where does `akrogon timing` show it?

### Carries

- seed-decision-188.md `## Taken` (lock), record-compat.md.
- INTAKE #188 `## Background: proposed, not decided`: count test-named files apart from fixtures; "say that boundary rather than hardcode the framework's wrapper"; the count stays data.

## Findings

- Lines exist only in the tree; files from the tree; cases only from bun's `Ran N tests across M files` lines, which count executions (`--rerun-each=5` prints a second line) (A,B,C,D).
- `namedTestFile` (src/test-files.ts) matches 4,916 framework files including yaml, html, svg, png; it also serves the `requireTestChangeCitations` merge gate in src/phase.ts, so it must not change (B,C).
- `bun run --parallel/--sequential` prints `<chain> | Done in <t>` for every green script, test or not; wrapper chains repeat a child's time; a failing script prints no `Done in` (B,C,D). Framework log 2026-12-05: 82 `Ran` lines, 198 `Done in` lines, 184 leaf scripts after wrappers (B,C).
- A rescued row's top leg ran at most 3 tests; each leg's numbers belong beside that leg's log (B,D).
- verify-runs.jsonl is never trimmed (prune-records brief) and is read whole on verify and land (B,C).
- Timing usage text is pinned by tests (B).

## Charting proofs

- P1 2026-12-05, A of door t126, bun 1.4.5: in a scratch folder with one passing test in each of a.test.ts, b_test.js, c.spec.tsx, d_spec.jsx, e.test.mjs, f.test.cjs, g.test.mts, h.test.yaml, i.spec.json, `bun test` printed `Ran 7 tests across 7 files. [3.00ms]` (yaml and json not discovered). Cleanup: scratch folder removed. Limits: bun 1.4.5 only; `.cts` not tried; proves discovery by suffix and the `Ran` line format, not `Done in` lines.
- P2 recorded run: framework log issues/open/lean-tests/test-cuts/satellite-render-test-audit/implementation/check-verify-1796454253573-3835749.log (bun 1.4.5, 2026-12-05): 82 `<script> | Ran N tests across M files. [T]` lines, 198 `<chain> | Done in <t>` lines with units ms and s, nested wrapper chains, a failing script printing `Exited with code 1` and no `Done in` (B, C maps). Limits: one bun version, one consumer.
- P3 2026-12-05, A of door t126, bun 1.4.5: scratch folder with a.test.cts and b.test.ts, `bun test` printed `Ran 2 tests across 2 files.` Cleanup: removed. Limits: bun 1.4.5 only.

## Taken
A's pick under semi-autopilot, 2026-12-05: 1a 2a 3a. Merge-scope verify command rows record, per leg (top and `rerun`, each beside its own log): test files and test lines counted from the tested commit with bun's documented test-file name rule (`*.test.*`, `*_test.*`, `*.spec.*`, `*_spec.*`) in a new function, `namedTestFile` unchanged; cases as the sum of bun `Ran N tests across M files` lines, labelled tests run, absent when no such line; the command's own wall time measured by akrogon; script times from `<chain> | Done in <t>` lines with wrapper chains dropped, the 20 slowest kept (the existing `durations` bound) plus the leaf-script count; failing scripts print no time and are absent. A separate summary scan; `scanBunOutput` unchanged. Never a gate: a doubled count changes no exit code. Shown by a new `akrogon timing --suite --since <date>`, one line per merge-scope run. Reason: function over form and the lock's words. Rejected: 1b runner-only (no lines), 2b every script (about 6 KB per row in an untrimmed ledger read whole), 3b slug-only (no trend). Dissent: B basename-only test rule, C named-test-file plus code extensions; A takes bun's documented rule as the one-right-answer source.

Correction (A, 2026-12-05, after the focused check by B C7–C10, C, D F3): tree counts (`test_files`, `test_lines`) sit once on the verify run, counted at the run's tree with bun's discovery rule as observed (P1 below): names ending `.test`, `_test`, `.spec` or `_spec` before a js, jsx, ts, tsx, mjs, cjs, mts or cts extension, outside `src/test-files.ts` fixture segments. Runner facts sit per command leg (top and `rerun`): `ms` (akrogon's own clock for that leg), `tests_run` (sum of `Ran` lines), `scripts` (the 20 slowest `<chain> | Done in <t>` entries, keyed by the printed chain, chains that prefix another chain dropped) and `script_count`. `akrogon timing --suite --since <YYYY-MM-DD> [--until <YYYY-MM-DD>]` prints one line per merge-scope run that is completed, setup 0, without `compares` and carrying the new fields, in the window by run start: date, leaf, test files, test lines, tests run summed over commands' first legs (`rerun` when present, else top), run wall time (end minus start), and the slowest scripts across commands' first legs; rows without the fields are counted in one trailing line, not printed. Reused or blocked command rows add nothing. Dates parse with the existing `--flow` date rule (UTC day; --until inclusive), no new shared parser.

Correction (A, 2026-12-05, after the leaf review by B V5–V10, C, D F2–F3): unknown keys keep their values at run, `slow`, command, `rerun` and `durations` item levels (key order may change). Tree counts exclude `issues/` (the sparse verify worktree hides it); a file's lines are its newline count plus one when the last line has no newline. `.cts` discovery observed (P3). Per-leg `ms` is the command's own run time without admission wait, returned by `checkedRun` in src/run-check.ts. `script_count` counts scripts with a `Done in` line after wrapper chains are dropped; each such line is its own entry. Every merge-scope row records the fields, base runs included; `timing --suite` excludes base runs and prints the single slowest script per run, or `-`. Dates: `--since <YYYY-MM-DD>` keeps rows at or after that UTC midnight, `--until <YYYY-MM-DD>` keeps rows before the next UTC midnight, `--until` before `--since` refused, `--until` refused on other timing forms; each leaf writes these bounds itself (no shared parser). Never a gate: a merge-scope verify on a fixture commit that doubles its test files passes.

Correction (A, 2026-12-05, after the corrected-draft check by C and D F3): `scripts` is an array of `{name, ms}` entries, duplicate names allowed, no uniqueness rule; the loose read covers every nested object of the verify row, including `slow.first` and `scripts` items. `timing --suite` prints the single slowest script per run, or `-`.
