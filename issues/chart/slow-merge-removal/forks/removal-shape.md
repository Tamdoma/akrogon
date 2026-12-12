# Removal shape

## Question

The operator asked to remove the slow merge notice completely (Q1a: the whole feature). This round settles what happens to what the feature already wrote, which shared pieces stay, and how the removal is proven.

### 1 · Old `slow` values in ledgers
- **1a** Leave them as inert history (loose reader keeps them through rewrites; other repos untouched).
- **1b** Strip them on the next rewrite. Cost: code that exists only to delete data, run in other repos.

### 2 · The late-completion row reorder (added for the slow window)
- **2a** Delete it with the feature, after the plan confirms no reader depends on merge-head row order.
- **2b** Keep it. Cost: dead code under 2a.

### 3 · `--json` envelope
- **3a** Keep `schema: 1`, omit `slow` everywhere.
- **3b** Bump the schema. Cost: every reader changes for a field none reads.

### 4 · Notice-folder resolve on merge heads
- **4a** Resolve only when `compares` is set; merge heads stop folding main-red rows early (no decision changes).
- **4b** Keep the merge-scope resolve. Cost: one hc call per merge head kept for an early text flip.

### 5 · Tests and fixtures that mention `slow` but test something that stays
- **5a** Drop the dead `run-units` assertion; keep the nested `slow` in the unknown-key test as legacy input; remove the 12 `slow` keys from `tests/fixtures/status-envelope.json`.

### Carries
- Operator Q1a: the whole feature goes. Signposts 2a (no dead measuring code), 6a (no other repo edits).
- Map: slots/merged/map.md with its rebuttal section.

## Findings

Map batch slots/merged/map.md (returns i8, y8, z5; rebuttals l7, m0). The map exchange and its rebuttal covered every point blind; positions converged, so this fork goes straight to a final-shape check.

Charting proofs (free, 2026-12-12): `grep -c '"slow"' issues/verify-runs.jsonl` 269 of 1,020 rows; `verifyRunSchema` is `z.looseObject` (src/verify.ts); `akrogon status` printed the open episode line from the installed release; grep of ~/.config, ~/.local/bin and other infra repos found no reader of the `slow` field.

## Taken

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
