# Brief: merge-alarm-removal

## What

Remove the merge-slow alarm (Tamdoma/akrogon#123, chart issues/chart/merge-slow-alarm) from akrogon whole:

- `src/verify.ts`: the wall-time comparison, its `slow` receipt key, the `merge-slow` and `merge-slow-accepted` notices and the accepted-close retry, the printed slow line, the slow half of `foldShown`, and the late-completion row reorder that exists only for the comparison (the leaf stops and returns to the chart if the plan finds a verdict that depends on it beyond the same-millisecond residue named in design.md).
- `src/status.ts`: the `Slow merge:` line, the `slow` key in `--json`, and the ledger read that feeds them.
- The tests and docs that describe it.

Old `slow` values already in ledgers stay as inert history. Main-red notices, merge verdicts and the ledger's lock and rewrite are unchanged.

## Why

The operator, in door t57w on 2026-12-12: "remove that slow merge notice completely." (Q1a: the whole feature.) `akrogon status` then showed "Slow merge: akrogon first seen at keyring-launch-rule 587c666c-6fe7-49fb-975f-4f87a9ef577e, last 14m vs normal 1m".

## Done-criteria

1. With an akrogon ledger holding an open `slow` episode stamp and an earlier accepted close whose `accepted_notice` is `error`: plain `akrogon status` prints no `Slow merge:` line, and `akrogon status --json` has `schema: 1` and no `slow` key on any repo object, including a repo whose board read fails.
2. On a ledger and notice setup that would make today's code print a slow line and attempt both notices (an open episode whose opening notice is uncovered, a reachable empty notice folder, a flagged run, an earlier accepted close with `accepted_notice: 'error'`), a fresh merge-scope `akrogon verify` writes no `slow` key on its new row, attempts neither a `merge-slow` nor a `merge-slow-accepted` notice and prints no slow line; its exit code is the same and its row's key set is today's key set minus `slow` (row position in the file is not part of this); every older row keeps every value, `slow` included, except that a consumed main-red row's top-level `notice` may go from `pending` to `shown`.
3. Main-red notices behave as today: delivery, retry and dedup, and a merge-scope verify with no comparison folds a pending main-red row whose notice file was consumed to `shown`.
4. `grep -rnE 'merge-slow|slow-merge|merge slow|Slow merge|verify slow|slowChecked|slowEligible|decideSlow|episodeWindow|acceptedBody|SlowDecision|slowPrint|accepted_notice|normal_ms|\.slow\b' src docs skills tests` finds only the legacy-input seeds and absence assertions of the tests for criteria 1 to 3 and of `tests/verify.test.ts`'s unknown-key test, and the chart rows `merge-slow-alarm` and `akrogon-slow-phases` in `tests/fixtures/status-envelope.json`; `tests/slow-merge.test.ts` is gone, and every staying behaviour it alone covered is covered elsewhere.
