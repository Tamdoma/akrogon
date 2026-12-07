# suite-guard implementation report

Base: c9403fd63c660c41ca28e44c276abe723f4660b9 (origin/main at implement; run-fence landed).
Committed head: 63576bc9c1749e706cd5327434a361b7d8272bee.
Refresh at pass start: no-op — the branch already sat on origin/main c9403fd6, so no rebase moved anything and no prior/new head pair exists.
Inline mode, serial seat work only: every wave of the gap-decision plan is A's own; no workers, no sub-briefs. Read-only probing of bun's argv shape was done by direct shell probes, no agents.

## Changed files and reasons

- `src/test-files.ts` — `basenames` becomes an exported const so the preload imports the test-file name patterns instead of copying them (plan D1).
- `tests/isolation.ts` — at the top, before the temp sweep: the whole-run refusal. When `AKROGON_CHECK_CALLER` is exactly `run-check` and the tokens after the `test` subcommand (read from `/proc/self/cmdline`, or the parent's when the process is a `--test-worker`) hold no `./`-or-`/` token naming an existing regular file whose basename matches `basenames`, or such a token names a directory, the worker writes the refusal naming `akrogon verify` and the `./path` form to stderr and exits 1. Any other caller value, or unset, passes. Unreadable `/proc` entries yield no tokens, which the rule reads as whole — failure leans toward refusal, never toward passing a whole run.
- `tests/isolation.test.ts` — the tool-entry child argv writes `./tests/tool-entry.test.ts` instead of the bare `tests/tool-entry.test.ts`, so the child run is narrow when its parent runs under run-check (design split.md correction). Assertions untouched.
- `tests/AREA.md` — the preload line now states the preload refuses a whole `bun test` run under `akrogon run-check` (criterion 5). File is exactly 40 lines with the four required sections.
- `plan.md` in the leaf folder — one dated `## Implementation notes` section (proc-read race tolerance, exit-1/stderr shape, Bun's crash accounting under `--parallel`).

No test body, expectation, fixture or recorded output was added, changed or deleted. No new test file: the plan's proof forms are recorded runs at the real boundary for criteria 1–4 and a reading for criterion 5, and no proof form reached a kept test.

## Precondition

The installed release is c9403fd63c660c41ca28e44c276abe723f4660b9 (`readlink -f $(command -v akrogon)` → `/home/ivan/.akrogon/releases/c9403fd63c660c41ca28e44c276abe723f4660b9/src/akrogon.ts`) and its `src/run-check.ts:526` writes `AKROGON_CHECK_CALLER`; planning's `caller-probe` log (`check-caller-probe-1796659181423-4057298.log`) printed `caller=<run-check>`. Precondition holds.

## Probe evidence for the token rule (bun 1.4.5, same host)

A disposable project showed `/proc/self/cmdline` keeps the real user argv while bun rewrites `process.argv` (`["bun","test"]` in `/proc` vs `["/usr/bin/bun","<file>"]` in `process.argv` for a plain run). With `--parallel=4` across 6 files, each preload ran in a `--test-worker` whose own cmdline holds `--test-worker --isolate --timeout=5000 --max-concurrency=20 --preload ...` and no user selectors, while the parent held `["bun","test","--parallel=4"]`. This matches the design's charting probe and is why a worker reads its parent's cmdline.

## Commands run and results

Setup (needed once, `node_modules` absent in the fresh worktree): `flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c 'bun install --frozen-lockfile --backend=copyfile'` — green in seconds, 9 installs across 10 packages.

### Harness green check of the guard logic, on 63576bc9

`akrogon run-check --name criteria-green -- sh /tmp/suite-guard-red.sh` → exit 0, log `implementation/check-criteria-green-1796660370230-4114064.log`. All six whole spellings printed `refused:` lines and the script ended `green: every whole spelling refused naming akrogon verify`. (The same script bare, without `AKROGON_CHECK_CALLER`, still shows `RED: 6 of 6` — the pass-through behavior for unset callers in the harness; the red-before evidence stays in planning's `check-criteria-red-1796659186759-4057525.log`.) The script is the plan's `/tmp/suite-guard-red.sh` disposable-project harness (a shim importing the leaf's real `tests/isolation.ts` plus one marker test), never committed; removed per the plan at pass end.

### Criterion 1 — whole spellings refused in the leaf worktree, on 63576bc9

Each run exited non-zero (1) before any test body, with the refusal naming `akrogon verify` and the `./path` form; each log holds zero `(pass`/`(fail` body lines:

- `akrogon run-check --name c1-bare -- bun test` → exit 1, `check-c1-bare-1796660423590-4116441.log`: refusal printed once under the first discovered file header, 0 pass/fail bodies.
- `akrogon run-check --name c1-abs -- /usr/bin/bun test` → exit 1, `check-c1-abs-1796660452583-4117675.log`: 1 refusal, 0 bodies.
- `akrogon run-check --name c1-shc -- sh -c 'exec bun test --parallel=4'` → exit 1, `check-c1-shc-1796660453258-4117676.log`: 114 file headers each print the refusal and count as `worker crashed: exit code 1` — Bun's parallel accounting for a preload exit, per the design — 0 `(pass`/`(fail` bodies, `0 pass` at the end.
- `akrogon run-check --name c1-filter -- bun test scoreboard` → exit 1, `check-c1-filter-1796660481240-4121346.log`: 1 refusal, 0 bodies. The bare `scoreboard` filter is whole by design.
- `akrogon run-check --name c1-timeout -- bun test --timeout 120000` → exit 1, `check-c1-timeout-1796660481240-4121347.log`: 1 refusal, 0 bodies. The space-separated flag value `120000` counts as whole.
- `akrogon run-check --name c1-preload -- bun test --preload ./tests/isolation.ts` → exit 1, `check-c1-preload-1796660481241-4121348.log`: 1 refusal, 0 bodies. `./tests/isolation.ts` is a non-test `./` path, so the run is whole.

Refusal text in every log: `Refusing a whole bun test run under akrogon run-check: run the whole suite through akrogon verify, or name test files as ./path (for example bun test ./tests/scoreboard.test.ts).`

### Criterion 2 — narrow runs pass under run-check, on 63576bc9

- `akrogon run-check --name c2-scoreboard -- bun test ./tests/scoreboard.test.ts` → exit 0, `check-c2-scoreboard-1796660495394-4122275.log`: 3 pass, 0 fail, no refusal.
- `akrogon run-check --name c2-twofile -- bun test ./tests/test-files.test.ts ./tests/fixture-prefix.test.ts` → exit 0, `check-c2-twofile-1796660499768-4122758.log`: 3 pass across 2 files, 0 fail, no refusal.
- `akrogon run-check --name c2-isolation -- bun test ./tests/isolation.test.ts` → exit 0, `check-c2-isolation-1796660507475-4123270.log`: 2 pass, 0 fail — the tool-entry child test runs its `./tests/tool-entry.test.ts` child under the inherited `run-check` caller (the child exits 0 in all three wiring shapes) and the suite-env assertions pass.
- `akrogon run-check --name c2-e2e-nobody -- bun test ./tests/e2e/notices.e2e.ts -t 'suite-guard-no-such-test'` → exit 1 (Bun's own exit for zero matches, not the proof), `check-c2-e2e-nobody-1796660499752-4122759.log`: `error: regex "suite-guard-no-such-test" matched 0 tests. Searched 1 file (skipping 1 test)` and no refusal line — the preload passed the run and no e2e test body ran.

### Criterion 3 — unset and verify-leaf callers pass

- Unset half, on 63576bc9: `akrogon run-check --name c3-unset -- env -u AKROGON_CHECK_CALLER bun test -t 'test-file rule matches every basename pattern and rejects unrelated names'` → exit 0, `check-c3-unset-1796660545015-4125026.log`: `(pass) test-file rule matches every basename pattern and rejects unrelated names` in tests/test-files.test.ts, `1 pass`, `1682 filtered out`, no refusal. One whole run with the caller unset runs its filtered body.
- Verify-leaf half: the leaf's own `akrogon verify` below ran the whole first half of `checks.test` green. The verify ledger row for run `6aed7c9c-8fc9-4d6f-a8f9-e21503a84815` stores the unwrapped command `bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate && ...` executed through `checkedRun` with caller `verify-leaf` (src/verify.ts passes `verify-${record.scope}`, never the `akrogon run-check` wrapper), and the test log holds zero `Refusing a whole` lines.

### Criterion 4 — checks.test second-half argv shape, on 63576bc9

`akrogon run-check --name c4-rerun -- bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate --rerun-each=5 ./tests/test-files.test.ts` → exit 0, `check-c4-rerun-1796660561203-4125880.log`: 10 pass (the file's 2 tests × `--rerun-each=5`), 0 fail, no refusal. The rerun-file half of `checks.test` also ran inside the leaf verify (the leaf's diff touches `tests/*.test.ts` files, so the second half had real input) and passed.

### Criterion 5 — doc line

tests/AREA.md's `tests/isolation.ts` preload line ends: "it also refuses a whole `bun test` run under `akrogon run-check` before any test body runs, since the full check set runs only through `akrogon verify`." For the reviewing seat to read; no wording assertion.

## akrogon verify (the receipt for check.review)

`akrogon verify` in the leaf worktree on committed head 63576bc9 → `verify leaf 63576bc9c1749e706cd5327434a361b7d8272bee: green`. Legs: setup 0 (`check-setup-1796660621632-4133009.log`), format 0 (`check-format-1796660625164-4133009.log`), typecheck 0 (`check-typecheck-1796660628173-4133009.log`), test 0 (`check-test-1796660761461-4133009.log`). Wall time: about 155 seconds total for the verify command, of which the test leg ran about 135 seconds. No in-branch fixes, no reused stages, no blocked checks.

## Checks outside verify

All configured `checks` (format, test, typecheck) ran inside the verify above, green. `merge_checks` is empty for this repo; none run.

## Red-check judgment

No red test or check occurred in this pass: every run exited as designed on the first attempt, so no retry or known-red step applied.

## Lessons

No reusable lesson surfaced; nothing applied, stopped or transferred.

## Known limitations and unverified criteria

- Stated gaps from the design stand unguarded by intention: a bare seat `bun test` with no caller value, the package.json service route, a glob naming every file, and a space-separated path-valued flag pointing at a test-named file (`--coverage-dir ./a.test.ts`) reading as narrow.
- Criterion 3's verify-leaf half is evidenced by this leaf's own verify receipt and ledger row as described; there is no separate run of a whole suite with the caller hand-set to `verify-leaf`, which the plan does not require.
- No paid sessions, no grants, no credentials involved (signpost 7a; `env_names` empty).

## Temp files

`/tmp/suite-guard-red.sh` and the `/tmp/c1-*.out` capture copies are scratch under `$TMPDIR`, removed at pass end; all evidence lives in the kept logs above.
