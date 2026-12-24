# Brief: attacker-seat

## What

A third seat, slot C, joins a leaf's first review. While slot B reviews as today, C reads the same head and tries to make the change hurt a normal user. B then checks C's findings on the code and repairs one merged list. C is optional: it runs only when a config names a recipe for it, and its harness, model and effort are set there like those of A and B.

## Why

The reviewer reads the faulty lines and does not try the case that breaks them. A second reader on another model with a short attack brief finds other faults. On ten real leaves, against two runs of today's setup, faults worth a repair in the landed code went from 37 and 36 to 24, and faults a later watcher had found from 21 and 19 to 10. The repairs brought in more new faults, 11 against 6 and 7, about one per five repaired as before. The operator decided to ship with that known. The median time from review to merge stayed level (`issues/chart/faults-before-merge/forks/live-test.md`, fifth live run).

## Done-criteria

1. With a slot C recipe configured, a lifecycle leaf that enters its first `check.review` gets B and C started in the same pass on the same head, neither waiting for the other's report, C with its own recipe, name and label. Without the recipe the leaf runs with B alone, as today.
2. The leaf leaves that review only when both have reported. A `fix` verdict of either sends it to `check.repair` by B, otherwise it goes to `merge`. A seat that has reported is not prompted again.
3. A slot C that cannot finish never fails or holds the leaf. Where a seat of today would fail the leaf (three silent turns, three losses, a second harness error, its own `failed` call), and where C's task was not delivered or its start failed, C is dropped instead. The drop and its reason are recorded, the leaf stays in the same review visit, and it goes on with B's verdict, also when B reported first and with no further command needed. A C that still shows as working is the watch's case, like B today.
4. Only the first review has C: a `check.review` visit before any `check.fix`, a recovery from `failed` into it included. Reviews after `check.fix` and every review of a direct leaf stay with B alone, and `akrogon seat <slug> C` refuses unless the leaf waits for C's report at that moment.
5. C's own instructions tell it to write down how the leaf could hurt a normal user, to attack exactly that by reading and by probes on copies outside the worktree, to report only defects it confirmed, and to change and commit nothing. They name no model.
6. B and C use one rule for what is a Fix: an unmet done-criterion, or a product defect that ordinary use or one thing going wrong in daily work turns into lost work, a wrong result, a leaked secret, money spent by mistake or a stuck run. Every other product defect is written down and not repaired. In `check.repair` B's instructions tell it to check each Fix of C on the code before acting on it and to record in `review-B.md` which it took and, in one line with the reason, which it did not confirm. That record alone counts afterwards.
7. Status, the watch's observe line, log and timing show C beside A and B, and the observe line shows which seats still owe a report. C's terminal is ended wherever B's is.
8. A change or removal of slot C's recipe while a review runs changes nothing for that leaf, a restart of C included.
9. The docs, skills and pictures that say who reviews, how many seats a leaf has or which slots the config takes are true with and without a slot C.
