# Merged: leaf-review-1 (labels i2, o5, t3; key slots/keys/leaf-review-1.b64)

One line per finding with its outcome. Read back from disk 2026-12-14 in brief.md, design.md and readiness.yaml (scratchpad draft).

- i2 F1, t3 2 (first collect must be waiting before input or timeout; one door-created consultant; observe the old call reaching pending): fixed, design Tests criterion 1 rows.
- i2 F2 (collected with zero returns could pass): fixed, criterion 1 asserts the return path and no drop.
- i2 F3, o5 F8, t3 4.1 (rows named that do not exist): fixed, criterion 2 names real rows.
- t3 4.2 (supplied-seat collect, stream-only-while-unsettled and error wording have no test): fixed by narrowing criterion 2 to code facts plus named kept rows; no new rows (keep rule).
- t3 4.3 (readiness names --children-of): fixed, readiness proof states the unfiltered form.
- t3 4 (repo-wide test check claim): fixed, criterion 2 names the file's rows.
- i2 F4 (startup scan statement): fixed, design Input: startup path unchanged; missed input reaches A after exit.
- i2 F5 (empty text): fixed, design Input.
- i2 F6, o5 F4, t3 8 (delete range holds shared code): moot, raw-wait tests kept (o5 F5); no range deletion.
- o5 F1, t3 1 (wait subprocess meaning across revisions): fixed, observer is collect's hc child, descendant of pid-<n>.
- o5 F2 (red window): fixed, about 10 s after pending exit; long first deadline for the input row.
- o5 F3, t3 3 (2 s bound): fixed, outcome separates the revisions; no wall-clock bound.
- o5 F5 (raw-wait tests prove watch-issues' wait): fixed by decision, tests kept; fork wake.md correction.
- o5 F6, t3 6 (text clause dropped): fixed, criterion 4 names the text clause and every sentence to drop.
- o5 F7, t3 9 (stale text outside sites; tests/AREA.md): fixed, Owned adds the tests/AREA.md entry; every wait comment owned.
- o5 F9, t3 5 (who writes the question record; send stays; no red-before; cursor race): fixed, design Tests question row.
- t3 7 (contract is for the call, not only collect): fixed, criterion 4 says the call.
