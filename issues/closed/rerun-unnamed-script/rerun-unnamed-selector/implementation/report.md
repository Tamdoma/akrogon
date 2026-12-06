# Implementation report: rerun-unnamed-selector

Base: `0e4f8aa968ace4cde410c69848d2157e603e3439` (origin/main, unchanged through the pass, no rebase needed)
Committed head: `2f3fae207eb05bc169128d4581016261bf0bd508`

## Changed files

- `src/flaky.ts` (commit `ac842dd1`): `scanBunOutput` gained `failedUnder`, a map from each failing final name to the chain-final script tokens its `(fail)` lines carried (deduped in first-appearance order) plus whether it also failed on an unchained line, built inside the scan's existing title pass. `names` is byte-identical to before.
- `src/verify.ts` (commit `ac842dd1`): `commandRow` writes the rerun names file through the projection: a failure whose final ` > ` segment is `(unnamed)` is written as `(unnamed) <script>` once per script it failed under, its own title added only when it also failed unchained, selectors before the title, every line once overall. Row `failures`, `rerun.failures`, timeouts, durations and the comparison on unchanged names are untouched.
- `docs/reference/config.md` (commits `ac842dd1`, `2f3fae20`): the `rerun` row gained the selector sentence the plan's Affected docs required; reworded in `2f3fae20` after the whole-suite em-dash gate refused the first wording (no em dash anywhere now).

No test file was edited; the frozen `tests/verify.test.ts` pass was written at planning.

## Commands and proof results

1. Criterion proof (criteria 1-4, single pass `the rerun names file projects chained describe-unnamed failures into script selectors`), on `ac842dd1` before the docs fix (docs do not reach the test):
   `akrogon run-check --name criteria-proof -- bun test ./tests/verify.test.ts --timeout 120000 --test-name-pattern "the rerun names file projects"` — green, 1 pass 0 fail.
   `check criteria-proof: 0 implementation/check-criteria-proof-1796569926775-416346.log`
   Same command was red at planning on the pre-fix tree (`implementation/check-criteria-red-1796569586539-3977932.log`, file held `some describe > (unnamed)`), so the red-to-green record stands for the fixed bug.
2. Targeted flaky suites, on `ac842dd1`:
   `akrogon run-check --name targeted-flaky -- bun test ./tests/flaky.test.ts --timeout 120000` — green, 13 pass. `check targeted-flaky: 0 implementation/check-targeted-flaky-1796569934690-451326.log`
   `akrogon run-check --name targeted-flaky-merge -- bun test ./tests/flaky-merge.test.ts --timeout 120000` — green, 13 pass. `check targeted-flaky-merge: 0 implementation/check-targeted-flaky-merge-1796569937864-458827.log`
   `akrogon run-check --name targeted-typecheck -- bun run typecheck` — green. `check targeted-typecheck: 0 implementation/check-targeted-typecheck-1796569944260-464137.log`
3. `akrogon verify` on `ac842dd1` — red: `README, docs markdown and docs pictures hold no em dashes` failed on the em dash I had written in the config.md row (1639 pass / 1 fail otherwise). Cause in the leaf's diff, repaired by rewording. Log: `implementation/check-test-1796570262819-536630.log`
4. `akrogon verify` on committed head `2f3fae20` — green: format 0, typecheck 0, test 0 (1640 tests across 113 files; the verify wall run was about 8 minutes total, the `test` check about 5.5 minutes).
   `implementation/check-format-1796570310897-2186620.log`, `implementation/check-typecheck-1796570319008-2186620.log`, `implementation/check-test-1796570647760-2186620.log`

## Done-criteria evidence

All four criteria are proven by the one frozen pass (plan proof form 3), whose assertions cover:

1. c1: file holds `(unnamed) test:x`, row's `rerun.failures` holds `some describe > (unnamed)`, row has no top-level `failures` on rescue.
2. c2a: `a > (unnamed)`, bare `(unnamed)` and one named failure under `test:x` write `(unnamed) test:x\nnamed one\n`; c2b: `a > (unnamed)` plus `b > (unnamed)` write one `(unnamed) test:x` line.
3. c3: `shared > (unnamed)` under `test:x` and `test:y` writes both selectors.
4. c4a: unchained-only `mixed > (unnamed)` keeps its title; c4b: chained plus unchained writes `(unnamed) test:x\nmixed > (unnamed)\n`.

## Known limitations

None. Every criterion's proof is green on the implementation; the rerun comparison, gate, cap and the framework script are untouched per design. The `(script) <script>` synthesized names hold no `failedUnder` entry and are never projected (no `(fail)` title line carries them), matching the design's intent that only test titles project.
