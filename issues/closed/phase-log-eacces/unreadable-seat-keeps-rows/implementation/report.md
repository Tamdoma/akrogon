# Implementation report: unreadable-seat-keeps-rows

Inline mode, serial-solo (plan: no kept test; recorded run is the record for these fixed bugs).

## Changed files

- `src/scope.ts`: added exported `readProc<T>(read: () => T): T | undefined` beside `procRoot()`, with reconcile's codes (ENOENT, EACCES, EPERM, ESRCH).
- `src/reconcile.ts`: deleted the local `readProc`; imports the shared one from `src/scope.ts`.
- `src/transcript.ts`: `proc()` now runs the whole cmdline/environ/fd read through one `readProc` (a refused process returns null, like a gone one) and each single fd `readlinkSync` through its own `readProc` (a refused link is skipped). The try/catch pair is gone; `gone()` still guards the home-folder reads, and `procStart` is unchanged.
- `src/log.ts`: `logMove`'s catch no longer filters on `HcError`. Any transcript lookup error warns `{warning: 'transcript lookup failed', slug, error}` and records `session: null`. The catch still wraps only the lookup, so git-read and append failures still end in `log append failed`. The now-unused `HcError` import is removed.

One commit on the leaf branch: `a14da4b4b2c3ae1b7feadc355ddf6c8cb7a951d9` ("unreadable seat names no transcript and keeps its log row"). No test file changed, so no `Test-Change:` trailer applies. No doc is affected (plan ## Docs).

## Refresh

`git fetch origin` before coding and again after the commit: `origin/main` stayed at `36a30c551513e788d7f55d6b802d8c4fb52bf6a0`, which is also the refreshed `AKROGON_BASE`. Prior base = new base = `36a30c55`; the branch moved only by the implementation commit (prior head `36a30c55`, new head `a14da4b4`). No rebase was needed; no conflict arose.

## Criterion proofs (recorded runs)

Plan script: `criteria-recorded.test.ts` in this leaf folder (throwaway, never committed), with `nondumpable-seat.ts` (prctl PR_SET_DUMPABLE 0 as its first action, then idle/prompt behaviour).

- Red, on the unchanged tree (base `36a30c55`), run at planning and recorded in plan.md ## Red run:
  `akrogon run-check --name criteria-red -- bun .../criteria-recorded.test.ts red` → `check criteria-red: 0 .../implementation/check-criteria-red-1797072369268-2187589.log`. Decisive: C1 move code=1 "log append failed: EACCES", no log row, no visit_start(failed); C2 delivery-next code=1 with the slug's EACCES error, no new prompt row, seat inputs=2; C3 move code=1 "log append failed: EACCES ... .claude/sessions/<pid>.json", no row. Probes read `environ`/`fd` = EACCES, label=none for C1/C2.
- Green, on commit `a14da4b4`:
  `akrogon run-check --name criteria-green -- bun .../criteria-recorded.test.ts green` → `check criteria-green: 0 .../implementation/check-criteria-green-1797072463978-2198331.log`, `RECORDED green failures=0` (minutes-sized run).
  - C1: initial next code=0; move code=0 "moved failed"; state phase=failed; one log row with `session: null`; `visit_start(failed)` present.
  - C2: delivery with no reset pending (`reset` undefined asserted); code=0; prompt rows 1→2, newest `session: null`, `outcome: delivered`; seat received both prompts.
  - C3: readable claude seat, `sessions/<pid>.json` chmod 000 and own read asserted EACCES; move code=0; stderr carries `"warning":"transcript lookup failed"`,`"slug":"c3"`, EACCES; one log row `session: null`; `visit_start(failed)` present.

## Checks

- Cheap first: `akrogon run-check --name impl-typecheck -- bun run typecheck` → 0 (`check-impl-typecheck-1797072448642-2197480.log`). An initial prettier check flagged only `src/transcript.ts`; `bunx prettier --write` on the four touched files fixed it before the commit.
- `akrogon verify` on committed head `a14da4b4` → green: format 0 (`check-format-1797072474583-2200260.log`), typecheck 0 (`check-typecheck-1797072477623-2200260.log`), test 0 (`check-test-1797072610610-2200260.log`). No merge_checks are configured.

## Known limitations

- Codex seats still name no transcript (`session: null`): finding one is Tamdoma/akrogon#205 (design 4a), not this leaf.
- By the design's accepted cost, a reset of an unreadable slot A seat waits the full `RESET_CONFIRM_MS` bound in `resetSession` before continuing; no short-circuit was added.
- Home-folder reads (`gone()` in `claudeTranscript`, `piSession`, `procStart`) still throw on EACCES by design; `logMove` now turns that into a warning plus a null session, and dispatch still reports it.
