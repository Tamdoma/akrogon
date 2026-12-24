# Merged map: docs-stay-true, 2026-12-17

Batch map. Labels m9, t3, x0.

## Causes

- C1. Nobody searches for the old words. Pages are found from the index, from memory and from the plan's list, which is written before the diff exists. Copies on the same page, in pictures and in AREA files stay. (m9, t3, x0)
- C2. A new thing is not added to the lists and tables that hold its siblings. (m9, t3, x0)
- C3. New doc text is not checked against code. Review goes from code to docs only. "No documented behavior changed" was written for a leaf that only added pictures, one of them wrong. (m9, x0; t3 had it as wrong at birth with no remedy)
- C4. A false sentence that was seen became a Nit and stayed, G14 for 18 days. (m9, t3, x0)
- C5. AREA.md holds behavior, so most changes can make it false. The 40-line rule made lines longer: src/AREA.md went from 1 KB to 33 KB. (m9, t3, x0)
- C6. The search rule was once a lesson and was lost when it was moved into the review text. (m9)
- C7. Commits outside a leaf had no docs step: 50 of 326 since 2026-11-21, 3 of 115 since 2026-12-06. (m9)

## Positions

P1. Where the search lives. Text in the build rule, and an independent one in review. (m9, t3, x0) Rejected by all: a script, a gate, a docs seat, a periodic pass. Meaning needs a reader, a gate blocks valid work, a pass is late.
P2. The plan's doc list. Delete it (m9): in one-implement-mode the review opened exactly the listed pictures and missed the fifth. Make it sharper, path plus what changes (x0): a table that needs a new row is seen at planning, and Direct has no plan. Keep short (t3).
P3. New doc lines are checked against the code behind them. (m9, x0)
P4. When a false sentence blocks. Any false line among the hits or the changed lines, whoever wrote it (m9). Only what this leaf made false or wrote, old drift is not its work (x0). What the diff makes false (t3).
P5. AREA.md says where to look, never how something behaves. (m9, t3, x0) The line cap goes (m9) or stays (x0).
P6. One separate leaf trims akrogon's three AREA files and the index. (m9, t3, x0) Counts leave the index. (m9, x0)
P7. The index is fine. Grounding stays optional, no map is forced on a repo. (m9, x0)
P8. Repair gets the same check through one short reference (x0). Direct work uses the build rule, so it must not lean on a plan list (x0).
P9. No cleanup of consumer repos here. Nine false lines were found in framework and patientnow-automation. Report them to their repos. (m9) No consumer writes (x0).
P10. Proof: a blind replay. A fresh reader gets a past leaf's tree and diff, and the new text, without the answer. History is the old text's result. (m9, x0; t3 by search only)
P11. The path listing for AREA.md goes, since the search covers a renamed or deleted path (m9). It stays (x0).

## A's leaning

- P1 in implement-issue and check-issue, as replacement text. P2 delete. P3 yes. P4: a false line among the search hits or in the changed doc lines is corrected, whoever wrote it. A hit carries the changed name, so it is the leaf's subject. Nothing beyond the hits is audited.
- P5 with the cap removed, because the cap caused C5. Four headings stay. P6 yes, own leaf. P7 yes. P8: the search rule stands in Shared context of implement-issue, repair points to it only if its text does not already reach it.
- P9: one report per repo. P10: run it at charting on a few leaves before the wording is fixed. P11: drop the listing.

Proposed text.

implement-issue, replacing "Implement updates every doc the plan names plus any doc the diff makes stale ...":

> Before review A searches every tracked doc, picture and `AREA.md` outside `issues/` for each name, path, step, setting or rule the diff removes or changes, and for a sibling's name when the diff adds one to a set, then corrects every false line it finds. `report.md` lists the terms. An `AREA.md` says where to look, one line per file or group, never how it behaves.

check-issue, replacing the AREA.md listing paragraph and the "Start from the changed behavior" paragraph:

> B picks its own terms from the diff, runs the same search, and opens the code behind every doc, picture and `AREA.md` line the diff adds or changes. A false line found either way is a Fix: its source is the code it contradicts, its consequence the reader who follows it. Write one line naming the terms searched.

plan-issue: the "Find candidate docs" sentence and the plan.md doc list go.

## Not carried

- x0: name the affected parent table in the plan. Duplicate of the sibling search, which runs on the real diff.
- m9: a guard for commits outside a leaf is already not proposed. C7 gets no change: 3 in 12 days.
- x0: trim AREA files only as touched. Cost: 33 KB stays in front of every planner until then, and x0 itself prefers one pass now.
- t3: a pass over consumer repos, dropped by its own writer.

## After rebuttals, 2026-12-17 (batch map-rebuttal, labels a4 and x3)

- a4 D1, the text misses a thing that keeps its name and behaves differently. Carried. 28 of 83 corrections hold a "missing" part.
- a4 D2, history and fixtures must stay out of the search. Carried.
- a4 D3 and x3 P4, a line is too big a unit. Carried: statement about the changed thing. x3's part, only what this leaf made false, is dropped: in the replay R34 and R35 became Nits under a bar that leaves room for it, and a statement about the changed thing is the leaf's subject. The bound is the changed thing.
- a4 D4, the Fix sentence must name the gap. Carried.
- a4 D5, the Non-obvious patterns heading. Carried in part: the heading stays for consumer files, its content is bounded. x3 P5, aim for 40 lines: dropped, the line cap produced 5 KB lines (map C5).
- a4 D6, two leftover references. Carried.
- a4 D7 against x3 P8: repair.md opens by applying Shared context and check.review. No new reference.
- x3 P1, distinctive terms and narrowing. Covered by a4 D3, a hit counts only when it is about the changed thing. Dropping the term line: kept in review only.
- x3 P2, additions and missing entries. Carried through "now lacks". Its plan line dropped: Direct has no plan and the listed pictures anchored the review (map P2).
- x3 P3, check facts, not lines. Carried.
- x3 P6, tests that read the AREA files. Carried into the maps leaf.
- x3 P11, pointers. Carried: a changed pointer is a factual statement. Renamed targets are removed names.
- x3 P9, nine lines are not verified defects. Carried: each is verified before a report.
- x3 P10 and a4 D8, replay design. Carried, see the replay below.

## Replay, 2026-12-17

Paid, 12 runs of claude-sonnet-5-5 medium, each a fresh reader with one past tree, its diff and one rule text, no history, at most 560 s. Logs direct/check-replay-*. Counts are of statements from the 83 corrections that were already wrong at that change, named as a Fix.

| Change | Known | Old text | New text |
|---|---|---|---|
| close-drops-evidence | G31 G34 R34 R35 | 2 | 4 |
| prune-records | R2 R3 R20 R26 R28 | 3 | 5 |
| build-pictures | G21 G26 G27 G33 R12 | 1 | 3 |
| direct-leaf, held back | R7 R9 R13 R21 A6 | 4 | 4 |
| one-implement-mode, held back | G3 G32 | 1 | 2 |
| sweep-read-once, nothing known | 0 | no finding | no finding |

- New 18 of 21, old 11 of 21. The real build and review of these leaves left all 21 in place.
- So the old text also finds more than half when a reader does nothing else. The missing thing is a step of its own, then the wording.
- Six other Fixes of the new text were read against the code and were true.
- 13 to 95 seconds and 1,700 to 14,200 output tokens per run.
- Limits: one run per cell, one model, not a real seat, the known list was scored by the door.
