# Brief: short-review-rules

## What

`skills/check-issue/SKILL.md` (38 KB) holds the rules of three jobs. Move the two jobs a first review never does, `check.repair` and the re-check after `check.fix`, word for word into `skills/check-issue/repair.md`, read only for those jobs. Open `## check.review` with one paragraph: start from the brief, the design and the diff, read the plan and report after, hunt bugs, and look twice at an existing test the diff edits.

## Why

First reviews let real bugs merge. In blind replays of 19 frozen builds, the review without the repair rules and with that paragraph caught 13.3 of 17 known problems on average, against 11.5 today, with the same number of small complaints (4) and no wrong one. A second reviewer, longer thinking, another model and a wider blocking rule did worse or blocked on more small things (`issues/chart/review-from-contract/forks/review-start.md`).

## Done-criteria

1. `SKILL.md` no longer holds the `check.repair` section or the re-check paragraph. `repair.md` holds both, and no rule is dropped or reworded, except a pointer that the move would break. Proof: a recorded comparison of every paragraph of the base `SKILL.md` with the two files.
2. A seat prompted for `check.repair`, for a re-check, or routing a `fix` verdict is sent to `repair.md` by `SKILL.md`. Proof: reading.
3. `## check.review` opens with the paragraph, and no other line of `SKILL.md` tells the reviewer to read the plan or report before the diff. Proof: reading.
4. The retired merge-hold message names the file that holds the red-run endings, and the lesson-removal command in the moved text still runs from its new file. Proof: the existing cases in `tests/hold-retired.test.ts` and `tests/lessons.test.ts`.
