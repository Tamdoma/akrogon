# Merged: leaf-review-1 (pair-repair-cleanup)

Batch `leaf-review-1`, labels c3, v9 (key slots/keys/leaf-review-1.b64). Both reviewers fresh. Each finding checked by A against the whole task and the code at 85aff612, 2026-12-12.

- c3 F1, brief criterion 1 "record the check": fixed. `transition` prints `ok` and returns before any write under `--check`; the criterion now says the checked commands print `ok`, change no state and append no row.
- c3 F2 and v9 F5, criterion 3 "that leaf" against a test moving another slug: fixed. Criterion 3 says "that same leaf"; the design tells the builder to seed rows with the slug of the leaf the test moves.
- c3 F3 and v9 F1, `tests/AREA.md` scoreboard sentence unowned: fixed. Added to the design's Docs surfaces, with the `src/scoreboard.ts` comment above `leafRounds`.
- v9 F2, criterion 5 proves only the flag: fixed. Criterion 5 now names the count's own strings and is proven by a recorded search read by the reviewing seat.
- v9 F3, which test proves criterion 2 and the help listing: fixed. The design names the cut of the refusal test to two shapes with state and log bytes unchanged, a recorded `akrogon phase --help` run, and why `tests/cli-help.test.ts` needs no edit.
- v9 F4, repair.md finish-paragraph clauses that only scoped the flag: fixed. The design says "`failed` keeps only `--reason`, and direct-leaf lines are unchanged" go with the count.
- v9 F6, `commitMove` consumers, second charting proof, the omit command text and the direct-leaf test title: fixed. All four added to design.md and readiness.yaml.
