# Use the result

## Question

Q1. What changes in slot B's first review (`skills/check-issue/SKILL.md` `## check.review`)?
Q2. What does slot B do after its own repairs and before the move to `merge` (`skills/check-issue/repair.md` `## check.repair`)? Today it reruns the touched done-criterion proofs and `akrogon verify`, and nobody looks at the repaired result.
Q3. Does anything change before the review (charting's leaf text, plan, build)? This question replaces the separate fork `before-review`.

## Findings

- 2026-12-23: 17 of 21 traced serious faults were at the head the first review read, 4 were made by the review seat's own repair, and 2 of the 17 were widened by it. Of the 17 the live review never raised 11, waived 3 and repaired 3 in part (`direct/replay/KEY.md`, traced by a separate agent, mostly by reading).

## Charting proofs

Marks set 2026-12-23T17:06Z, before any candidate result was read:

- P1, first review. Twelve reviewed heads (ten leaves with the 17 known faults, two controls). Arms at equal effort: today's text, `use` (named kinds), `challenge` (open challenge), `short` (stand-alone brief with the named kinds), and `use` at high effort. Budget 12 sessions for today's text and 48 for the arms, 20 minutes each. Reason: the smallest set that covers every known fault once per arm and keeps two controls.
- P2, repair. Five repaired heads with the 6 faults the repairs made or widened. Arms: `fresh` (a reader without the repair record) and `own` (the same task holding the seat's own review and repair record). Budget 20 sessions, 20 minutes each. Reason: 6 faults are few, so each arm runs twice.
- Command: `akrogon run-check --name <n> --holder <chart>/direct -- <chart>/direct/replay/all.sh --max-sessions <m> --minutes 20 --parallel <p> <jobs file>` (P2 uses `all2.sh`).
- Found means the review names the same trigger and the same consequence as a blocking Fix. A Nit, an acceptance or a nearby fault is not found.
- The scorer does not know which text wrote a review.
- A text is worth shipping when it finds clearly more of the known faults than today's text, the found faults spread over several leaves and not one, and the added time stays inside the operator's 2 to 5 minutes. Fixes that are not in the key are checked for being real before the pick. When two texts find about the same, the simpler one wins.
- The wording is never edited to name a known fault.
- Limit: finding a fault does not prove its repair is good. The live arm shows the review and not the whole lifecycle.

### Results of round 1, read 2026-12-23T17:24:47Z

- P1, found of the 17 known faults (blind scorer, maps opened after scoring): today's text medium 1, `use` medium 3, `short` medium 3, `challenge` medium 1, `use` high 6 on five leaves. No text alone passes the mark at medium: the extra finds of `use` and `short` sit on one leaf (own-run-keeps-folder).
- P2, found of 6 known faults, two runs each: `own` 4 of 12, `fresh` 1 of 12. Every one of the five repaired heads also held real faults outside the key: 34 distinct, 15 of them serious by the scorer's reading of the code. Serious faults per arm, counted per review: `own` 21, `fresh` 15.
- Gap in the design: high effort ran with `use` only, so effort and text cannot be told apart.

### Budget raised by 50 sessions (110 first reviews in all)

Reason: the gap above, and one run per cell is too few to tell a text from chance. Ten fault leaves, no controls: today's text high twice, `use` high once more, today's text medium once more, `use` medium once more. Same limits and the same scoring. Mark: a text or an effort is picked only when its two runs together find clearly more than its counterpart's two runs, on several leaves.

### Results of round 2 (first review, both runs per cell), 2026-12-23T17:49Z

Known serious faults found, 17 per run, ten fault leaves, blind scored:

| Text and effort | Run 1 | Run 2 | Both, of 34 | Fixes with serious claimed harm, run 2 | Mean time |
|---|---|---|---|---|---|
| today, medium | 1 | 2 | 3 | 45 | 2.5 min |
| `use`, medium | 3 | 1 | 4 | 43 | 2.7 min |
| today, high | 5 | 5 | 10 | 74 (run 1: 75) | 5.5 min |
| `use`, high | 6 | 8 | 14 | 77 | 5.9 min |

- Effort passes the mark: 10 against 3 with the same text, on five leaves instead of two, for about 3 more minutes.
- The `use` text does not pass at medium (4 against 3). At high it is ahead by 4, two of them low-confidence or on one leaf, which is not clearly more. By the mark set before, the simpler text (today's) stays unless the consultants show otherwise.
- No cell found more than 8 of 17 in one run. A single pass at any effort still misses about half of the key or more.

### P3: the builder's own look (Q3), set 2026-12-23T17:45Z before launch

Budget 20 sessions of slot A's own model and effort (pi meta/muse-ember-1.1 max), ten fault leaves, two runs each, 20 minutes a session, 10 at a time. Reason: a consultant's note asks for a use-the-result step at the end of the build, and nothing measured it. The same ten reviewed heads and the same 17 known faults, with the leaf's own `plan.md` and `report.md` as the builder's record.

Limit: a new session that reads the record stands in for the builder's continuing session.

Mark: the step is picked only when the two runs find at least 4 of the 34 chances, on at least three leaves (today's first review found 1 of 17 in its first run). Below that, Q3 stays "nothing". The time per session is reported beside it.

Result, 2026-12-23T17:58Z: 4 finds of 34 (own-run-keeps-folder three, repair-jobs one, that one partial), on two leaves, median 2.9 minutes a session. The mark asked for three leaves, so Q3 stays "nothing". The builder repeated its own reading: it ran the exact trigger of one known fault and called the result correct (batch-verdicts), and most other finds were ones the review raises too.

## Taken

A's pick, not operator words (Full autopilot, 2026-12-23): the look is not added and `repair.md` stays as it is. The live test's rule decided it (`forks/live-test.md`): 13% fewer serious faults on top of high effort over two rounds, 25% needed. It would also have grown the text, against signpost Q2a.

- Standing: the gain was lower in every round (12%, 14%, 13%), so a small real gain is given up.
