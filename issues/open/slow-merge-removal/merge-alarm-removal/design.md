# Design: merge-alarm-removal

## Binding decisions, verbatim

### removal-shape (issues/chart/slow-merge-removal/forks/removal-shape.md `## Taken`, A's pick under Full autopilot, 2026-12-12)

A's pick under Full autopilot, 2026-12-12: 1a 2a 3a 4b 5a, final shape slots/removal-shape-final-shape-1.md as corrected by slots/merged/map.md `## Final-shape check`. Decided by the operator's Q1a (the whole feature goes), signpost 2a (no dead measuring code) and the standing value that a removal changes nothing it does not remove.

1. The whole merge-slow alarm goes. `src/verify.ts`: the `slow` schema key, `slowChecked`, `slowEligible`, `median`, `minutes`, `SlowDecision`, `episodeWindow`, `acceptedBody`, `decideSlow`, the `merge-slow` and `merge-slow-accepted` writes, the accepted-close retry, `slowPrint` and its output, the slow half of `foldShown`, and the late-completion row reorder (ef116ec0) once the plan confirms no verdict depends on merge-head row order (`timing-report.ts --suite`, `scoreboard.ts`, `reconcile.ts`, flaky, `greenRun`); a different reuse id from `greenRun` when two matching green heads finish in reverse order is accepted. `src/status.ts`: `scan.slow` and its `readVerifyRuns` read, the then-unused `readVerifyRuns, type VerifyRun` import, `JsonRepo.slow` and its `null` default, the `Slow merge:` line. Main-red, `noticeCovers`, `noticeTarget`, `recordNotice`, the main-red half of `foldShown`, the ledger lock, atomic rewrite and verdicts stay unchanged. Rejected nothing: the operator chose the scope.
2. Old `slow` values stay as inert history in every ledger (1a). Rejected 1b: code only to delete data, run in other repos (6a).
3. `akrogon status --json` keeps `schema: 1` and has no `slow` key on any repo object, readable or not (3a). Rejected 3b: every reader changes for a field none reads.
4. The notice folder stays resolved on merge heads as today, so merge heads keep folding consumed main-red rows to `shown` (4b). Rejected 4a: s8 F1 shows a spurious main-red notice error when the next comparison cannot reach the session.
5. Tests: `tests/slow-merge.test.ts` goes after the plan reads its 23 tests and keeps in another file any that guard a staying behaviour (`requireGreenReceipt`, `recordLock`, the loose reader); the dead `receipt.slow` assertion in `tests/run-units.test.ts` goes; the nested `slow` in the `tests/verify.test.ts` unknown-key test stays as legacy input; `tests/status-json.test.ts` drops `slow` from its strict schema and slow setups; the 12 `slow` keys leave `tests/fixtures/status-envelope.json` (5a).
6. Docs describe the current state with no "removed" note: `docs/reference/checks.md` (comparison paragraph, deadline clause), `docs/reference/commands.md` (status row), `docs/reference/files.md` (receipt clause, loose-reader list, stopped-leg clause), `src/AREA.md`, `tests/AREA.md`. Frozen bench copies under `issues/chart/slot-a-bench/` stay.
7. Proof: a ledger holding an open stamp and an earlier accepted close with `accepted_notice: 'error'`: plain and JSON status show no slow line or key; a fresh merge verify writes no stamp, attempts neither notice, prints no slow line, its verdict and receipt are as before, and the old rows' values are unchanged; main-red delivery, retry and dedup tests stay green; a grep of `src`, `docs`, `skills` and `tests` for the feature's names finds only the legacy-input seed in `tests/verify.test.ts`. The line the operator saw disappears once the release carrying the leaf is deployed.

Correction 2026-12-12, A at leaf review (slots/merged/leaf-review-1.md), narrowing the pick, no option changed:
- Item 1 reorder: deleting it changes ledger order only for a late finisher; the in-file readers (`inheritedPatchId` by `end`, `newRedUnits` and `uncoveredMainRedUnits` on any matching row) and `newest` (sorted by `end`) depend on position only when two rows end in the same millisecond. In that tie, two red heads of the same tree, only the second failing a unit an unresolved base run covers, `uncoveredMainRedUnits` can read covered instead of uncovered and `requireGreenReceipt` can answer differently. Accepted as a named residue: it needs two independent runs ending in the same millisecond. If the plan finds any other order dependency, the leaf stops and returns to the chart.
- Item 5 status tests: the `tests/status-json.test.ts` slow seeds stay as legacy input for criterion 1; only the positive `repo.slow` assertion and the strict-schema key go.
- Item 7 proof: the fresh-verify case must be one that would print and send both notices before the removal: an open episode whose opening notice is uncovered, a reachable empty notice folder, a flagged (backdated) run, and an earlier accepted close with `accepted_notice: 'error'`. Old rows keep every nested value; the one allowed change is a consumed main-red row's top-level `notice` going `pending` to `shown` on a merge head. Leftover slow notice files, if any, are shown and deleted by the handler as today; old rows keep `pending`; no sweep.
- Item 7 grep: `grep -rnE 'merge-slow|slow-merge|merge slow|Slow merge|verify slow|slowChecked|slowEligible|decideSlow|episodeWindow|acceptedBody|SlowDecision|slowPrint|accepted_notice|normal_ms|\.slow\b' src docs skills tests`; allowed hits: legacy-input seeds and absence assertions in the criteria tests, and the fixture's chart rows `merge-slow-alarm` and `akrogon-slow-phases`.

### Operator scope (issues/chart/slow-merge-removal/INTAKE.md, door t57w 2026-12-12)

"remove that slow merge notice completely." Q1a: remove the whole feature: the stamp on the verify record, verify's printed line, the herdr notification, the `Slow merge:` status line and the `slow` field in `akrogon status --json`, with its tests and docs.

### Session signposts (issues/chart/codex-transcript/forks/signposts.md `## Taken`, A's picks under Full autopilot, 2026-12-12)

- 2a, the operator's words "do the cleanup of all the redundant leftovers" and the value removing over adding. Avoids dead measuring code kept by habit. (Here: the reorder and the merge-scope helpers go with the feature; no migration, sweeper or guard test is added.)
- 6a, nothing in the charts needs a write elsewhere. Avoids writes on client repos' main. (Other repos' ledgers keep their `slow` rows.)

Signposts 1a, 3a, 4a and 5a steer other charts and do not apply here.

### Standing design

Installed path: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. Here: criteria 1 to 3 are kept tests in `tests/status-json.test.ts` (criterion 1, its existing slow seeds kept as legacy input) and `tests/verify.test.ts` (criteria 2 and 3, using the hc-core notice fixture and the backdating technique from `tests/slow-merge.test.ts`), each guarding against the change that could pass green without it (status reading the old stamp again; a verify that still stamps or notifies; a narrowed notice-folder resolve that stops the merge-head fold, which no existing test covers). Criterion 4 is the recorded grep run in the leaf's record plus the plan's per-test reading of `tests/slow-merge.test.ts`. No new machinery, no "no retired surface" guard test.

## Held disagreements

- Not a decision, the decision stands. Against: deleting the late-completion reorder. Fact: with two rows ending in the same millisecond, `newest` keeps ledger order and `uncoveredMainRedUnits` can flip, changing `requireGreenReceipt`. Raised by chart slow-merge-removal, batch leaf-review-1, label t7. State: kept by A on 2026-12-12 as a named residue (the correction above); the reorder exists for the slow window, and keeping it means keeping slow-named code.

## Leaf architecture

Owned surfaces: `src/verify.ts`, `src/status.ts`, `tests/slow-merge.test.ts` (deleted), `tests/status-json.test.ts`, `tests/run-units.test.ts`, `tests/verify.test.ts`, `tests/session-routing.test.ts` (only if a kept main-red case moves or a slow-merge case moves there), `tests/fixtures/status-envelope.json`, `docs/reference/checks.md`, `docs/reference/commands.md`, `docs/reference/files.md`, `src/AREA.md`, `tests/AREA.md`. Nothing under `issues/`; frozen bench copies under `issues/chart/slot-a-bench/` stay.

Literal interfaces:
- `verifyRunSchema` is `z.looseObject`: removing the `slow` key leaves old rows parsing with `slow` passed through, and each whole-ledger rewrite writes it back unchanged.
- Notice ids: `noticeId(repo, 'merge-slow', <first run>)` and `noticeId(repo, 'merge-slow-accepted', <first run>)`, files `<repo>.merge-slow.<run>.json` and `<repo>.merge-slow-accepted.<run>.json` under the app home's `akrogon-notices/`; none waits on this host now.
- Status JSON: `JsonEnvelope.schema` stays 1; `JsonRepo.slow` goes, with its `null` default for an unreadable repo.

State and consumers:
- `src/verify.ts` run `finally`: the notice folder is resolved when `compares !== undefined || scope === 'merge'`; it stays so (Taken item 4). The late-completion reorder (ef116ec0) goes once the plan confirms verdict readers (`timing-report.ts --suite`, `scoreboard.ts`, `reconcile.ts`, flaky, `greenRun`, and in-file `inheritedPatchId`, `newRedUnits`, `uncoveredMainRedUnits`, `newest`) depend on merge-head row order only in the same-millisecond residue the correction names; any other dependency stops the leaf.
- `foldShown`: its first half serves main-red and stays; its slow half goes.
- `tests/slow-merge.test.ts` (23 tests) imports `requireGreenReceipt` and `recordLock`; Open for the plan: which tests guard a staying behaviour and where they move.
- Readers of `status --json` outside akrogon: none read `slow` (varhop-sync reads the envelope; herdr-update-check reads hc's own status).
- The installed release keeps printing the line until the release carrying this leaf is deployed.

Exclusions with owners:
- `slow` rows in other repos' ledgers (herdr-setup 17, Himne 8, lingua-relay 4): inert, untouched (6a).
- `issues/chart/merge-slow-alarm/` and the closed leaf: history, untouched.
- `src/timing-report.ts` `slowest`, `src/seat.ts`, `akrogon timing --suite`, per-leg `ms`: other features.
