# Merged map: slow-merge-removal

Batch `map`, returns slots/map-i8.md, slots/map-y8.md, slots/map-z5.md (key slots/keys/map.b64). Tags are provenance only.

## Territory (carried)

- `src/verify.ts`: `verifyRunSchema.slow` (loose object); `slowChecked`, `slowEligible`, `median`, `minutes` (no other callers), `SlowDecision`, `episodeWindow`, `acceptedBody`, `decideSlow`; in the run's `finally`: the notice-folder resolve for `scope === 'merge'` (main-red needs only the `compares` half), the late-completion row reorder (ef116ec0, added for the slow window), the `decideSlow` call, `merge-slow` and `merge-slow-accepted` writes and the accepted-close retry, `slowPrint` and its output; the slow half of `foldShown` (its main-red half stays). Shared helpers `noticeCovers`, `noticeTarget`, `recordNotice` stay for main-red. [i8, y8, z5]
- `src/status.ts`: `scan.slow` (reads the last stamped row, skipping newer unstamped ones), JSON `JsonRepo.slow` with its `null` default, the `Slow merge:` text line; one `readVerifyRuns` per repo per status call goes with it. [i8, y8, z5]
- Tests: `tests/slow-merge.test.ts` (23 tests, the only status-line test); `tests/status-json.test.ts` strict repo schema, seeded slow rows and the amber comment; `tests/run-units.test.ts` dead `receipt.slow` assertion; `tests/verify.test.ts` unknown-key test seeds a nested `slow`; `tests/fixtures/status-envelope.json` 14 `slow` keys, no reader found; `tests/AREA.md`. [i8, y8, z5]
- Docs: `docs/reference/checks.md` comparison paragraph and the deadline clause "counts in no slow-merge number"; `docs/reference/commands.md` status row sentence; `docs/reference/files.md` receipt clause and loose-reader list; `src/AREA.md`. No skill names the feature. [y8, z5]
- Records: 269 of 1,020 akrogon `verify-runs.jsonl` rows carry `slow`, an episode is open (587c666c, keyring-launch-rule); herdr-setup 17, Himne 8, lingua-relay 4 rows; no `merge-slow*` notice file waits now. [y8, z5]
- Not the feature: `src/timing-report.ts` `slowest`, `src/seat.ts` slow scope entry, `issues/chart/akrogon-slow-phases/`, per-leg `ms`, `akrogon timing --suite`. [i8, y8, z5]
- No reader outside akrogon parses `slow` (varhop-sync, herdr-update-check read the envelope but not this field; the former Tasks mod was removed in 8c26bfb7). [i8, y8, z5]

## Points by question

### K1 Old `slow` values in ledgers
- Leave as inert history: the loose reader keeps them through rewrites, nothing reads them, other repos untouched (6a). [i8, y8, z5]
- Strip on rewrite: code that exists only to delete data, runs in other repos. [z5, rejected by all]
- A's leaning: leave.

### K2 The late-completion row reorder
- Delete with the feature; no other reader depends on merge-head row position (`greenRun` by tree, land and rescue by run id, suite by start, flaky by end). [y8, z5] z5: confirm against `timing-report.ts --suite`, `scoreboard.ts`, `reconcile.ts`. y8: overlapping equivalent green runs can return a different reuse id; no replacement sort. [y8]
- A's leaning: delete, with the plan confirming those readers.

### K3 Envelope schema number
- Keep `schema: 1`, omit the key. [y8, z5] i8 option b (keep `slow: null` a release) has no reader to serve.
- A's leaning: keep 1, omit.

### K4 Tests that mention `slow` but test something that stays
- Drop the dead `run-units` assertion; replace the nested `slow` in the unknown-key test with another nested unknown key so its "every nested level" claim still holds. [y8, z5]
- A's leaning: as stated.

### K5 `tests/fixtures/status-envelope.json`
- Remove its `slow` keys. [y8, z5] Deleting the orphan file widens scope. [z5]
- A's leaning: remove the keys only.

### K6 Notice-folder resolve and main-red
- Main-red needs only the `compares` half; merge heads also fold consumed main-red files to shown; restricting the lookup to comparisons leaves main-red pending longer. [y8, z5] A merge head without a reachable hc session stops printing `notice: <reason>`; check `tests/session-routing.test.ts`. [z5]
- A's leaning: keep the merge-head main-red fold as today; remove only the slow parts. The plan reads session-routing.

### K7 Lost coverage
- Read each of the 23 slow-merge tests and keep any that guards a staying behaviour (`requireGreenReceipt`, `recordLock`, loose reader). [z5]
- A's leaning: carried as a plan duty.

### K8 Proof
- Old open stamp in the ledger: plain and JSON status show nothing; a fresh merge verify writes no stamp, sends no notice, prints no line, verdict unchanged; main-red delivery unchanged. [y8, z5]
- The operator saw the line from the installed release; it disappears only after the change is deployed. [z5]

## Not carried

- A permanent sweeper for old notice files [y8 option]: ground, no backlog observed, cross-session deletion risk.
- A "no retired surface" guard test [z5 P1]: ground, signpost 2a (no new code for a removed feature).
- Annotating the old chart [z5 K6b]: ground, history stays as record; this chart links it.

## Where positions differ

- none material.

## Rebuttal: batch map-rebuttal, 2026-12-12

Returns slots/map-rebuttal-l7.md, slots/map-rebuttal-m0.md (key slots/keys/map-rebuttal.b64).

- l7 K4: keep the nested `slow` in `tests/verify.test.ts` as legacy input; substituting duplicates `futureRun` and loses the check that a real retired stamp survives a rewrite. Outcome: carried, A's leaning changed.
- l7 K8: the proof needs an earlier accepted row with `accepted_notice: 'error'` too, since the accepted-close retry is a separate path. Outcome: carried.
- l7 K6: `noticeTarget` fails silently; no `notice:` line changes on an ordinary merge head. Outcome: carried as a correction.
- m0 K6: the merge-head fold changes no decision (the main-red `notice` has one reader, `newRedUnits`, which runs only for `compares` runs and folds first); keeping the merge-scope resolve is a leftover against 2a. Narrow case: head with hc reachable then base with hc unreachable tries one more notice that ends `error`; no duplicate reaches the operator. Outcome: carried, A's leaning changed: resolve only when `compares` is set.
- l7 docs: `docs/reference/files.md` stopped-leg rule repeats "counts in no slow-merge number". Outcome: carried.
- l7 consumers: herdr-update-check reads `hc server status --json`, not the akrogon envelope. Outcome: carried as a correction.
- l7 K5: 12 `slow` keys in the fixture (11 null, 1 object). Outcome: carried as a correction.

## Final-shape check, 2026-12-12

Returns slots/removal-shape-final-check-1-s8.md, slots/removal-shape-final-check-1-u4.md (key slots/keys/removal-shape-final-check-1.b64). Shape: slots/removal-shape-final-shape-1.md.

- s8 F1: under 4a, a pending main-red row a merge head would have folded stays pending when the next comparison cannot resolve the session, and that comparison records a spurious notice error; so 4a does change main-red behaviour. Outcome: carried; A's pick moves to 4b (keep merge-head resolution for the main-red fold, unchanged from today).
- s8 F2: without the splice, two matching green heads finishing in reverse order can change the reuse id `greenRun` returns; verdicts are unchanged. Outcome: carried; the plan's confirmation covers verdicts, and the id difference is accepted.
- s8 F3, u4 X1: the proof grep must include `tests`; expected hits: the legacy-input seed in `tests/verify.test.ts` only. Outcome: carried.
- u4 X2: `readVerifyRuns, type VerifyRun` import in `src/status.ts` becomes unused. Outcome: carried.
- u4 X3: the fold before `newRedUnits` is `foldShown`. Outcome: carried as a wording correction (moot under 4b).
