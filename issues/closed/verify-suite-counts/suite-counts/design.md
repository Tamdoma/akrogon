# Design: suite-counts

## Binding decisions, verbatim

### Seed decision #188 (issues/chart/fix-loop-records/forks/seed-decision-188.md)

## Operator decision (Ivan Juras, 2026-12-04)

- Verify rows record per-script wall time and counts of test files, cases and test lines, shown in `akrogon timing`; the counts are recorded, never a gate (operator reply "1a" to the framework regrowth fork, seed K3, and reply "3a" to the seed-shape fork: "counts on verify rows (files, cases, test lines, recorded never gated)").

seed decision from Tamdoma/akrogon#188, taken at import on 2026-12-05, not asked, decided by ivanjuras

### Record compatibility (issues/chart/fix-loop-records/forks/record-compat.md)

A's pick under semi-autopilot, 2026-12-05: 1a. The release that adds verify-row fields also makes `readVerifyRuns` read unknown keys without refusing (non-strict read), while every write stays fully typed. A rollback to a release with the loose reader stays safe; a rollback to today's release breaks once, stated in docs/reference/files.md `## Repo records`. Reason: removing over adding; removes the cliff class. Rejected: 1b strict and documented (repeats every field), 1c separate ledger (contradicts seed-decision-188). Dissent: none (B no lean).

Correction (A, 2026-12-05, after the focused check by B C1–C3, C, D F1): the reader keeps unknown keys, never strips them: every object level of the verify row (`verifyRunSchema`, `slow`, `commandRowSchema`, its `rerun`, `durations` items) reads with a key-preserving loose schema, and `runOnce`'s whole-ledger rewrite writes unknown keys back unchanged. Done when: a pass completed by this release over a ledger row holding an unknown key at the run, command and rerun level leaves those keys byte-equal. The docs line says new keys only: a new enum value or changed type still fails an older reader.

### Suite counts and script time (issues/chart/fix-loop-records/forks/suite-counts.md)

A's pick under semi-autopilot, 2026-12-05: 1a 2a 3a. Merge-scope verify command rows record, per leg (top and `rerun`, each beside its own log): test files and test lines counted from the tested commit with bun's documented test-file name rule (`*.test.*`, `*_test.*`, `*.spec.*`, `*_spec.*`) in a new function, `namedTestFile` unchanged; cases as the sum of bun `Ran N tests across M files` lines, labelled tests run, absent when no such line; the command's own wall time measured by akrogon; script times from `<chain> | Done in <t>` lines with wrapper chains dropped, the 20 slowest kept (the existing `durations` bound) plus the leaf-script count; failing scripts print no time and are absent. A separate summary scan; `scanBunOutput` unchanged. Never a gate: a doubled count changes no exit code. Shown by a new `akrogon timing --suite --since <date>`, one line per merge-scope run. Reason: function over form and the lock's words. Rejected: 1b runner-only (no lines), 2b every script (about 6 KB per row in an untrimmed ledger read whole), 3b slug-only (no trend). Dissent: B basename-only test rule, C named-test-file plus code extensions; A takes bun's documented rule as the one-right-answer source.

Correction (A, 2026-12-05, after the focused check by B C7–C10, C, D F3): tree counts (`test_files`, `test_lines`) sit once on the verify run, counted at the run's tree with bun's discovery rule as observed (P1 below): names ending `.test`, `_test`, `.spec` or `_spec` before a js, jsx, ts, tsx, mjs, cjs, mts or cts extension, outside `src/test-files.ts` fixture segments. Runner facts sit per command leg (top and `rerun`): `ms` (akrogon's own clock for that leg), `tests_run` (sum of `Ran` lines), `scripts` (the 20 slowest `<chain> | Done in <t>` entries, keyed by the printed chain, chains that prefix another chain dropped) and `script_count`. `akrogon timing --suite --since <YYYY-MM-DD> [--until <YYYY-MM-DD>]` prints one line per merge-scope run that is completed, setup 0, without `compares` and carrying the new fields, in the window by run start: date, leaf, test files, test lines, tests run summed over commands' first legs (`rerun` when present, else top), run wall time (end minus start), and the slowest scripts across commands' first legs; rows without the fields are counted in one trailing line, not printed. Reused or blocked command rows add nothing. Dates parse with the existing `--flow` date rule (UTC day; --until inclusive), no new shared parser.

Correction (A, 2026-12-05, after the leaf review by B V5–V10, C, D F2–F3): unknown keys keep their values at run, `slow`, command, `rerun` and `durations` item levels (key order may change). Tree counts exclude `issues/` (the sparse verify worktree hides it); a file's lines are its newline count plus one when the last line has no newline. `.cts` discovery observed (P3). Per-leg `ms` is the command's own run time without admission wait, returned by `checkedRun` in src/run-check.ts. `script_count` counts scripts with a `Done in` line after wrapper chains are dropped; each such line is its own entry. Every merge-scope row records the fields, base runs included; `timing --suite` excludes base runs and prints the single slowest script per run, or `-`. Dates: `--since <YYYY-MM-DD>` keeps rows at or after that UTC midnight, `--until <YYYY-MM-DD>` keeps rows before the next UTC midnight, `--until` before `--since` refused, `--until` refused on other timing forms; each leaf writes these bounds itself (no shared parser). Never a gate: a merge-scope verify on a fixture commit that doubles its test files passes.

Correction (A, 2026-12-05, after the corrected-draft check by C and D F3): `scripts` is an array of `{name, ms}` entries, duplicate names allowed, no uniqueness rule; the loose read covers every nested object of the verify row, including `slow.first` and `scripts` items. `timing --suite` prints the single slowest script per run, or `-`.

Not in this leaf: attempt-cause, rescue-seeds, fix-loop-report, seed decisions #185 and #189. The rescue-seeds fork's shared ISO date-or-datetime parser was withdrawn (forks/rescue-seeds.md correction after the leaf review).

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md.

Mechanical behavior proven by own tests at the CLI boundary on fixture repos with real bun and git. The counts are data: no criterion gates on a count; criterion 4 proves that. Parsing summary lines is a separate pass from `scanBunOutput`, which stays unchanged (its comment pins it to the old name extraction). Unread output yields an absent field. Unproven and stated: bun versions other than 1.4.5 (charting proofs P1 to P3 in forks/suite-counts.md).

## Leaf architecture

- Owned: src/verify.ts (`verifyRunSchema`, `commandRowSchema` and nested objects read with key-preserving loose schemas, typed writes; `commandRow` and `runOnce` recording the fields; a new summary scan), src/run-check.ts (`checkedRun` returns its `duration_ms`), a new tree-count function beside src/test-files.ts (which may export its fixture segments; `namedTestFile` and `testFile` unchanged), src/timing-report.ts (`--suite` form), src/akrogon.ts and src/usage.ts (`VERB_OPTIONS.timing` and the usage line, pinned by tests/cli-help.test.ts, tests/state-home.test.ts and tests/timing-report.test.ts), tests/command-reference.test.ts `contracts.timing`, docs/reference/files.md `## Repo records` (fields, the one-time rollback break to releases before this one, new keys only; the verify row text stays pinned by tests/docs-links.test.ts) and docs/reference/commands.md.
- Tree counts read the run's tree through git (the verify worktree is sparse). Open for the plan: the git command and its cost on the framework (54,676 tracked files).
- Dates: `z.iso.date()` as the existing `--flow` form parses, with the bounds the brief states written in this leaf; `--cohort` and `--flow` keep their grammar.
- The 20-entry bound reuses `durationsFor`'s existing bound.
- Leaf-scope verify rows are unchanged.
- Exclusions: seed 179 (duplicate attempt rows) is its own seed and stays out; `fix_rounds` is not changed (it steers routing); `namedTestFile` and `testFile` in src/test-files.ts are not changed (they serve the `requireTestChangeCitations` merge gate).
