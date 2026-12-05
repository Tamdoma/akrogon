# Implementation report: rescue-seeds

Base: `4f07e261194a4d6415a1fa4af47ea5a5321f57df` (origin/main at the final refresh). Committed head: `1f6cba13`.

Implemented inline (config `implement: inline`), no workers.

## Refreshes

- Pass start: fetched origin, rebased the test commit `7993c65e` onto `fb7aa77a` cleanly (prior base `4c5b2c5b`, prior head `ae19e100`; new base `fb7aa77a`, new head `7993c65e`). AKROGON_BASE refreshed to `fb7aa77a`.
- Implement end: fetched origin; main had advanced with `verify-suite-counts` and `attempt-cause`. Rebase onto `4f07e261` conflicted in `tests/verify.test.ts` (both sides appended tests at file end), `src/usage.ts`, `docs/reference/commands.md`, `src/AREA.md`, `tests/command-reference.test.ts` (each side extending `timing`/`flaky` rows and bullets). Resolved keeping both true sides: HEAD's suite-counts/attempts content verbatim plus the leaf's rescue content, rebuilt the verify.test.ts tail deterministically (HEAD file plus the rescue import line and the rescue block extracted from `c20aff8c`). New base `4f07e261`, head after resolution `92254f8a`. No expectation, fixture or recorded output was changed by the resolution.

## Changed files and reasons

- `src/rescue-seeds.ts` (new): the filer child module (`bun src/rescue-seeds.ts <repo root> <run id>`). Re-reads its verify row under the verify record lock and exits when no named test was rescued (rescue = `flips` rule: in `rerun.failures`, absent from final `failures`; `nameless` skipped). Under the repo's seeds lock (exported `seedLock`/`parseListing` from `src/pull.ts`) it lists the destination's open issues once through `retryCommand` and creates one issue per unfiled test once through `run`, each with per-call deadlines of `min(60000, edge − now)` where the edge is spawn time plus `AKROGON_RESCUE_DEADLINE_MS` (default 300 s). Body follows seed-issue's report sections with `Origin repo:` (or `not on GitHub`); title collapsed and cut to 200; marker with `<`/`>` as `<`/`>`. `issues_repo` reader: absent file falls back to origin, invalid (bad YAML, duplicate key, non-string, non owner/repo) prints an error and files nothing, no GitHub destination prints one skip line.
- `src/verify.ts`: `verifyPassCommand` spawns the filer after `reportRun` when the finished merge-scope row rescues named tests, waits under the same total bound, replays the child's output and prints the kill or non-zero exit; `passForwarded` gains `AKROGON_RESCUE_DEADLINE_MS` (plan D2).
- `src/pull.ts`: exports `seedLock` and `parseListing` (locked design).
- `src/flaky.ts`: exports `nameless`; `flakyLines` takes an optional `since` (`YYYY-MM-DD`), dropping flips whose green end is before that UTC midnight between `flips` and grouping (counts included).
- `src/akrogon.ts`: `flaky --since` validated before `migrateStateHome` (plan D4), bad/missing value, positionals or a parseArgs TypeError printing `FLAKY_USAGE` to stderr with exit 1.
- `src/usage.ts`: `flaky` option spec gains `since`, new `FLAKY_USAGE`.
- `tests/fake-gh-issues.ts`, `tests/verify.test.ts`, `tests/flaky.test.ts`, `tests/command-reference.test.ts`: test corrections detailed below.
- Docs per plan: `skills/seed-issue/SKILL.md` (one sentence in `## Lifecycle filing`), `docs/reference/commands.md` (flaky row), `docs/reference/files.md` (window filter and the rescue filer paragraph), `src/AREA.md`, `tests/AREA.md`.

## Test corrections (A's exceptions, `Test-Change:` trailers in commit `0e54e4f5`)

1. `tests/fake-gh-issues.ts`: added the missing exec bit and typed `Bun.Subprocess` streams. Real output: the unexecutable stand-in was skipped by PATH resolution, so the real `gh` answered 404 for `repos/acme/project/issues` (recorded in the first failing criteria run log `check-criteria-run-1796505896237-2613933.log`); TypeScript rejected the untyped subprocess streams.
2. `tests/verify.test.ts`: the lock acquisition awaited EOF on the flock child's stdout, which never comes because `cat` keeps the pipe open — the test hung 120 s (`check-criteria-hang-1796506224836-2634663.log`); fixed to read the first chunk as `src/state.ts` and the stand-in do. The `list` expectation dropped from 2 to 1: the design's correction 4 locks that an invalid `akrogon.yaml` prints an error and files nothing, so no list call runs there, and the skip case has no destination at all. The deadline test carries a 30 s per-test timeout: two passes each wait the 1.5 s rescue deadline plus pass overhead, past bun's 5 s default.
3. `tests/flaky.test.ts`: alpha's in-window count corrected 2 → 1 per brief criterion 6 "drops flips whose green end is before the date": pair 2's green end `2026-10-15T23:00:00.000Z` is before the `2026-10-16` UTC midnight exactly as the second test's `23:59:59` one, so it is out-of-window. The stale fixture comment corrected with it.
4. `tests/command-reference.test.ts`: `contracts.flaky` gains `[--since <YYYY-MM-DD>]` in step with `docs/reference/commands.md` as the plan's docs list states, no existing expectation changed.

Also fixed during the same pass (commit `886ba60b`...`1f6cba13`): prettier formatting (`6d4cce84`), the timing row's missing trailing pipe in `docs/reference/commands.md` and em dashes in `docs/reference/files.md` (`1f6cba13`) — both blocking-test failures in the first verify run.

## Commands run and results

- `check criteria-red` (pre-pass, recorded at planning): all 8 planned tests red for the intended causes.
- `akrogon run-check --name criteria-run -- bun test ./tests/verify.test.ts ./tests/flaky.test.ts --test-name-pattern 'rescue|flaky --since'`:
  - `check-criteria-run-1796505896237-2613933.log` exit 1 on the uncommitted implementation: exec-bit and type defects found (cited above).
  - `check-criteria-run-1796506050365-2628209.log` exit 1: 5/8 pass; remaining failures were the three corrected expectations.
  - `check-criteria-run-1796506833222-2690242.log` exit 0 on `92254f8a` (8/8, wall seconds).
  - `check-criteria-run-1796507303900-3610654.log` exit 0 on final head `1f6cba13` (8/8, wall seconds) — final proof for all six criteria (the single command covers criteria 1–6 as planned).
- `akrogon run-check --name dirty-retry -- bun test ./tests/first-allocation.test.ts -t 'dirty refusal'`: `check-dirty-retry-1796507064379-3052162.log` exit 0 — the dirty-refusal test passes standalone and with `--rerun-each=5` (`check-dirty-parallel-1796507081670-3053512.log` exit 0).
- `akrogon verify` in the leaf worktree:
  - First run on `92254f8a`: format red (prettier), test blocked by format. Repaired.
  - Second run on `6d4cce84`: format 0, typecheck 0, test 1 — `the commands reference` (my broken docs row), `docs-em-dash` (my paragraph), and `criterion 2: a dirty refusal lists the first 20 files` (no cause in the leaf's diff: `src/next.ts` and its allocation logic untouched).
  - Third run on `1f6cba13`: format 0, typecheck 0, **test 0, `verify leaf 1f6cba13: green`** — `check-test-1796507284549-3077758.log`.

### Inconsistent check (red-check rule)

`criterion 2: a dirty refusal lists the first 20 files with the total count` (tests/first-allocation.test.ts) was red once inside the second verify's full suite and green on the retry and in the third verify run on the final head: recorded `inconsistent`. The leaf diff holds no plausible cause (the failure lives in `src/next.ts` dirty-listing output, untouched by this leaf); the green retry log is `check-dirty-retry-1796507064379-3052162.log`, the red log `check-test-1796506991869-2696019.log`. Not filed as a base red: a green retry is never filed.

## Wall time

- `akrogon verify` full-suite runs: ~2 minutes each (test stage 118 s in the red run), three runs total.
- Criterion proof runs: seconds each.

## Known limitations and unverified criteria

- The live GitHub behaviors the design leaves unproven stay unproven: a create accepted inside the verify unit itself, and GitHub's open list showing an issue seconds after its create. The leaf promises one seed per test only against what GitHub lists while the filer holds the lock. All six criteria are proven by the stand-in-driven tests above; no live filing was attempted.
- `retryCommand` carries one deadline across its two attempts, so a slow first list attempt can starve the retry; the parent kill at the total bound is the hard backstop (gap decision D2's slack covers the production shape).

## Implementation notes

No `## Implementation notes` were needed in plan.md: no implementation-only constraint beyond the gap decisions came up, and no locked decision was read or refined.

## check.fix repairs, 2026-12-05

Review-B verdict was fix with four findings. B repaired F4's missing cases (commit `30951ac2`) and handed F1, F2, F3 and F4's diagnostic-proof portion to A. A's repairs in commits `3342cd70` (accepting proofs) and the fix commit:

- F1: the filer wait keyed the timeout report on `child.killed`, which the installed `node_modules/bun-types/bun.d.ts` documents as "whether the process has exited", so every completed filer printed the kill line. The kill branch now keys on `signalCode !== null`; nonzero exit reports separately.
- F2: the duplicate scan matched the unquoted textual spelling `issues_repo` only, while the YAML parser silently keeps the last key of any spelling. Keys are now read by parsed YAML identity (`yamlKey` in `src/rescue-seeds.ts`), so a quoted duplicate `"issues_repo"` refuses filing.
- F3: per-test filing failures, the invalid-file error, nonzero filer exit and the timeout kill report now write to stderr per the design's corrections; successes and skip lines stay on stdout.

### Test corrections in the repair (cited in commit trailers)

1. The create-failure case asserts zero filings through the absence of `verify rescue: filed` lines: `createsOf` counts create attempts in the stand-in log even when gh exits nonzero, so it cannot prove zero successful issues.
2. New accepting-proof assertions were added inside the kept rescue tests (no case removed): success must not print `killed past` or `filer exited`, hang and held-lock cases must print the kill on stderr, the failing-gh test's listing failure and the new create-failure case must print diagnostics on stderr, and the quoted-duplicate `issues_repo` must print the akrogon.yaml error with zero creates.

### Proof records

- Red before the product fix: `check-repair-red-1796508163083-3699383.log` exit 1, showing exactly the three product defects: the false kill report on a completed filing, diagnostics absent from stderr, and the quoted duplicate filing into `acme/second` with no refusal error.
- Green after the fix: `check-repair-green2-1796508462272-3725503.log` exit 0, all 9 tests (the supplemented command including `tests/state-home.test.ts`).
- Full `akrogon verify` on head `c775495d06a79d63fed5edfd7fbf3b621fa59734`: green, `check-test-1796508695712-3732977.log` exit 0.
- The one intermediate failure (`check-repair-green-1796508398673-3716571.log`) was my own wrong test assertion (the createsOf attempt-counting mistake above), corrected in the same pass before the product commit.
