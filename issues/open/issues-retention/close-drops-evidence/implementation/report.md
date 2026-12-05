# Implementation report: close-drops-evidence

## Base and head

- Base: `61a934e7` (`origin/main` after this pass's refresh)
- Committed head: `9a4f53ef` implement(close-drops-evidence): drop em dashes from the sweep doc lines

## Refresh record

- This pass (2026-12-05, second implement pass after a lost first seat) opened with the branch 4 ahead / 35 behind `origin/main`.
- Rebased `080fa0ff`-based head `bdd3be4c` onto `origin/main` `61a934e7` with no conflicts; rebased head `c1b4680d`. Prior base `080fa0ff`, new base `61a934e7`; prior head `bdd3be4c`, new head `c1b4680d` (then `9a4f53ef` after the em-dash fix).
- One repair this pass: the first pass's doc lines carried em dashes, red under `docs-em-dash.test.ts` inside `verify test` (`check-test-1796488308462-991305.log`); the three lines were reworded off em dashes in commit `9a4f53ef` and `verify` reran green. Cause in the leaf's own diff, no known-red judgment needed.

## Changed files and reasons (whole leaf, base..head)

- `src/phase.ts` — `sweepLocalFiles` joins `completeOwner` replacing the `logFiles` unlink loop (D1): owner-relative tracked set from `git ls-files -z`, `.git` holders removed whole, `.lock`/`.closing`/tracked/`.md`/`.yaml` skipped, everything else unlinked without following symlinks.
- `src/pack.ts` — writer removed (`packFolder`, `packFolderLocked`, `logFiles`, `sameBytes`); capture helpers `enclosingCapture`/`captureAncestry` kept (D2).
- `src/pack-command.ts` — deleted whole (D2).
- `src/akrogon.ts`, `src/usage.ts` — `case 'pack'`, `PACK_USAGE` import and definition, `pack` in `VERB_OPTIONS`/`USAGE_LINES` removed (D2).
- `src/status.ts` — `unpackedEntries` reshaped to `closingEntries` `{ path, command: string | null }`; log scans and `hasLog` deleted; `.closing` reporting kept with `akrogon next` hint for open owners and bare path for closed/chart; `--json` field renamed `unpacked` → `closing` (D3).
- `src/AREA.md` — rewritten for the retired writer (D7).
- `tests/AREA.md` — updated in B's check.repair for F1 to name `owner-completion.test.ts` and describe the surviving completion/capture coverage (D7). The implementation pass had omitted this edit.
- `skills/chart-issues/SKILL.md` — the three `akrogon pack` instructions removed from Handoff and Direct route (D6).
- `skills/implement-issue/SKILL.md`, `skills/check-issue/SKILL.md` — `$TMPDIR` sentence extended with the scratch rule: scratch repos and repo copies go under `$TMPDIR`, rebuilt per seat, never `~/.akrogon` or `issues/` (D6).
- `docs/reference/commands.md` — `pack` row dropped, `log` row reworded off "packed" (D7).
- `docs/reference/checks.md` — pack mentions dropped from the lock paragraph and refusal table; `akrogon log` section reworded to the sweep behavior (D7).
- `docs/reference/files.md` — `closed/` and `.lock` rows rewritten (D7).
- `docs/guide/10-merging.md` — completion bullets rewritten to the sweep (D7).
- `docs/README.md` — `akrogon pack` dropped from the tools table (D7).
- `docs/guide/12-when-work-stops.md` — `pack` dropped from the standalone-tools list (D7).
- Tests (planning batch `cfefc6e9`/replayed `df33ffd7`, carried `Test-Change:` trailers): `close-pack.test.ts` → `owner-completion.test.ts` renamed and reworked, `folder-pack.test.ts` deleted, `cli-help`/`status`/`status-json`/`command-reference`/`docs-links`/`run-check-echo-lock` adjusted per plan D8.

## Proof results (all on committed head `9a4f53ef`, run through `akrogon run-check` from the leaf worktree)

| Criterion | Command | Result | Log |
|-----------|---------|--------|-----|
| 1 close keeps only text/tracked/.lock | `bun test ./tests/owner-completion.test.ts -t 'completion keeps only'` | PASS 1/1 | `check-c1-close-sweep-1796488584775-2163318.log` |
| 2 pack unknown command | `bun test ./tests/cli-help.test.ts -t 'pack is an unknown command'` | PASS 1/1 | `check-c2-pack-gone-1796488585016-2163892.log` |
| 3 status human | `bun test ./tests/status.test.ts -t 'closing markers'` | PASS 1/1 | `check-c3-status-human-1796488585209-2164078.log` |
| 3 status JSON | `bun test ./tests/status-json.test.ts -t 'closing entries'` | PASS 1/1 | `check-c3-status-json-1796488585406-2164220.log` |
| 4 archive reader | `bun test ./tests/log-reader.test.ts -t 'evidence.tar.zst'` | PASS 1/1 | `check-c4-log-archive-1796488585689-2164361.log` |
| control: whole owner-completion file | `bun test ./tests/owner-completion.test.ts` | PASS 8/8 | `check-pass-owner-completion-1796488586123-2164557.log` |
| control: durable capture close sequence | `bun test ./tests/durable-capture.test.ts` | PASS 5/5 | `check-pass-durable-1796488589417-2165623.log` |

Criterion 5 (no pack instruction survives): no test by design; diff grep confirms no `akrogon pack` instruction in `src/`, `skills/`, `docs/`, and both skill scratch sentences are in place. The mechanical gates (`command-reference`, `docs-links`, `cli-help`) are green inside the verify receipt below.

Earlier same-command green runs on rebased head `c1b4680d` (pre-em-dash-fix, identical src/tests inputs): `check-c1-close-sweep-1796488116343-887272.log` and siblings, `1796488120513-899332/899337/899333`, `check-pass-owner-completion-1796488124455-906916.log`, `check-pass-durable-1796488127278-906920.log`.

## Verify

- First run on `c1b4680d`: red, `verify test: 1` `check-test-1796488308462-991305.log` — sole failure `docs-em-dash.test.ts` naming the leaf's own three doc lines.
- Repair `9a4f53ef` reworded the three lines; `bun test ./tests/docs-em-dash.test.ts` PASS 4/4 in-worktree.
- Final run: `verify leaf 9a4f53ef823a120c959dde7fbe0535e05da94f98: green` — setup `check-setup-…` (green, first verify attempt), format `check-format-1796488436167-1551339.log` 0, typecheck `check-typecheck-1796488439072-1551339.log` 0, test `check-test-1796488556601-1551339.log` 0.
- The first verify's `test` run waited on `akrogon/bun-test-path-refusal`'s land ("waiting for ... land" is a hold, not a failure) and completed after it.

## Wall time

- `verify test` (whole suite on fresh checkout): ~2 minutes per run (`check-test-1796488308462` red run ~2.5 min including the land wait; `check-test-1796488556601` green run ~2 min). All criterion proofs and controls: seconds each. No paid sessions, no grants, no credentials (readiness empty, plan D10).

## Known limitations and unverified criteria

- Legacy `flaky` rows without stored failures keep showing `(log gone)` — the design's accepted loss, D's dissent recorded in the design.
- Tracked submodules or `.git` broken symlinks inside an owner are swept without special handling; no chart evidence shows either in practice (plan implementation notes).
- Criterion 5 is proven by the reviewing seat reading the diff, per the brief; the diff evidence is stated above.
- First implement pass was lost mid-report (seat lost); this pass finished from the committed diff: refresh, one repair, proof reruns, verify, report. No work was redone.

## B check.repair

- F1 repaired by `db8916ea1eadc1bd006933fffb4b1e023a2f8762`: `tests/AREA.md` now points to the maintained completion suite and describes the surviving capture/close coverage. This supplies the D7 edit omitted during implementation.
- The original implementation head and proof results above remain identified with `9a4f53ef`. Product/test inputs are unchanged by this documentation repair. Updated path evidence and final repair verification are recorded in `review-B.md`.
- Repair verification: `akrogon verify` green on `db8916ea1eadc1bd006933fffb4b1e023a2f8762`, receipt `b0316af8-d442-488c-bff2-b1b2427dcf39`, 123.86 seconds. Setup, format, typecheck and test all exit 0. Logs and F1 before/after evidence are in `review-B.md`.

## Conflict repair base and head

- Incoming exit: `merge-exit=conflict base=7f63eb96ae7435afdd0793b840a4c8961722f1d7`.
- Before: base `61a934e77239a808d3f0a1ccd19c341114c46e7e`, head `db8916ea1eadc1bd006933fffb4b1e023a2f8762`.
- After rebase: base `7f63eb96ae7435afdd0793b840a4c8961722f1d7`, head `916b66ec0d635fdce5799d14d6691ad14297e83a`.
- Resolved documentation overlaps in `src/AREA.md` and `docs/reference/files.md`, preserving main's path-refusal and inline-review updates alongside this leaf's close/pack changes. No tests were changed in conflict resolution. F1's commit replayed as `916b66ec`.
- Retired-lesson helper printed `none`. Range-diff, current criterion 1-4 green reruns, completion/capture green controls and criterion-5 diff judgment are recorded in the latest `review-B.md` entry. Fresh full leaf verification passed on `916b66ec0d635fdce5799d14d6691ad14297e83a`, receipt `f5e968f1-807f-4daf-a2d7-ad5e1304578f`, 124.03 seconds. Setup, format, typecheck and test all exit 0.
