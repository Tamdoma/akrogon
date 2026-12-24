# Design: docs-check

## Binding decisions, verbatim

### The operator's words, 2026-12-17

> We need to fix this on a systemic level, so consult with the consultants and see how these can be updated through the process more reliably without overcomplicating the process or adding too many new tokens. Look at the weaknesses of the system and how they are stopping the docs from being updated (area files, doc references and documentation). Semi autopilot mode.

> Simplicity, clarity, elegance, adherance to the akrogon factor.y

### How are stale docs found and fixed? (issues/chart/docs-stay-true/forks/search.md)

A's pick, 2026-12-17, under Semi-autopilot. Decided by the operator's words "more reliably without overcomplicating the process or adding too many new tokens" and by the replay.

1. The docs check is a step of its own in the build. One read-only helper gets only the worktree, the diff and the task. The builder does it itself in `check.fix` and when no helper returns a usable answer. Reason: a fresh reader with one job named 18 of 21 known wrong statements, 11 with the old wording, while the build and review of those leaves left all 21.
2. The reviewer searches with its own terms and checks every statement the diff adds or changes. It names the terms in one line.
3. A false statement about the changed thing is corrected, whoever wrote it and whoever owns the page. Other old errors on the same page are not this leaf's work.
4. plan.md loses its list of affected docs. Its place takes the read-first paths, which the skill already asks for and plan.md's own list forbids today. The sentence "Find candidate docs in that index, its linked AREA files and README" in plan-issue `## Shared context` goes too. The brief and design still name docs that are part of the outcome.
5. Text for implement-issue `## Shared context`, in place of the sentence that starts "Implement updates every doc the plan names":

> Before its last `akrogon verify` A has the docs checked as a step of its own, by one read-only helper on A's own model given only the leaf worktree, the base-to-head diff and this task, or by A itself in `check.fix` and when no helper returns a usable answer. Search the tracked text and pictures that people or seats follow, never fixtures, recordings or history, for each thing the diff removes, renames or makes behave differently, and for a sibling's name when it adds one to a set, narrowing common words by subject. Return, with the code, skill or output that decides it, every false statement the diff adds or changes, every false statement about a changed thing, and every entry that a page listing or describing that thing now lacks. A opens each and corrects it, inside or outside the leaf's owned files, except on a page the design leaves to another named leaf or step, which the report names. An `AREA.md` keeps its four sections (Commands, Key files, Non-obvious patterns, See also) and says where to look, one short line per real entry point, with no inventory and nothing on how it behaves. Its Non-obvious patterns name only what sends a reader to the wrong place.

6. Text for check-issue `## check.review`, in place of the paragraph that starts "For each `AREA.md` in the reviewed diff" and the one that starts "Start from the changed behavior". The words "affected docs and" go from the sentence before them:

> B picks its own terms from the diff and searches the tracked text and pictures that people or seats follow, never fixtures, recordings or history, for each thing the diff removes, renames or makes behave differently, and for a sibling's name when it adds one to a set. B checks each factual statement the diff adds or changes there, picture labels included, against the code, skill or output that decides it. A false statement among those or about a changed thing, or an entry that a page listing or describing that thing now lacks, is a Fix inside or outside the leaf's owned files, except on a page the design leaves to another named leaf or step: its source is what decides it, its gap this rule, its consequence what the reader would wrongly do. Write one line naming the terms searched.

7. In implement-issue `## check.fix` the words "update affected docs/index lines and" go, since 5 covers it before the last verify.
8. No script, gate, phase, seat, periodic pass, forced map or change in another repo. The rules reach every repo through the installed skills.
9. The limits that stand today stay: on re-check the reviewer blocks only on what the repair wrote or made false (skills/check-issue/repair.md `## Re-check`), and standalone work outside a leaf gets no docs step.

Rejected: a command that lists hits (it cannot tell a retired key from a live phase of the same name), a gate (it blocks valid work), a periodic docs pass (late, and one was needed on 2026-12-15), a plan list (the review opened exactly the listed pictures and missed the fifth).

### What is an AREA.md for? (forks/maps.md)

A's pick, 2026-12-17, under Semi-autopilot. Decided by simplicity and fewer tokens.

1. An AREA.md is a map. The rule, in implement-issue and init-akrogon:

> An `AREA.md` keeps its four sections (Commands, Key files, Non-obvious patterns, See also) and says where to look, one short line per real entry point, with no inventory and nothing on how it behaves. Its Non-obvious patterns name only what sends a reader to the wrong place.

2. The 40-line limit goes. It was met by joining lines: src/AREA.md holds 33 KB in 40 lines, one of them over 5,300 characters, and leaves out run-check.ts and status.ts.
3. akrogon's three AREA files and docs/reference-index.md are rewritten once to that rule. A removed statement about behavior is first found in its reference page or in the code. What is written nowhere else and still matters moves to the page that owns it. The rules for writing tests that stand only in tests/AREA.md (wait on an event and never on a fixed sleep, unique host-wide names, `test.serial` for shared state, clean up what a test starts) move to a short section of docs/reference/checks.md, and the map points there.
4. Counts leave the index and the maps.
5. Other repos keep their maps as they are. No repo is forced to have one.

Rejected: a byte limit (it measures form again), no AREA files (framework has 30,000 tracked files and uses them), trimming only as touched (33 KB stays in front of every planner until then).

### Split (forks/leaves.md)

A's pick, 2026-12-17, under Semi-autopilot: one issue `docs-stay-true`, two leaves side by side. `docs-check` changes the skills and the pages that describe them, for every repo. `short-maps` rewrites akrogon's own maps. Neither needs the other. Both touch skills/AREA.md, which is an ordinary rebase.

The open lesson at learnings/LESSONS.md line 17 stays. A leaf may not retire a lesson that a rule text answers (skills/lesson-rule.md). The operator's next `/learn-issues` can transfer it.

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. How it applies here: 

- The product is instructions. What they make a reader find was shown at charting on past changes, with the text of 5. The leaf keeps that text, so it repeats no run. No test on wording, no new test file.
- Whether a statement is false is the model's choice, judged by slot B on the named source.

## Held disagreements

- Not a decision, the decision stands. Against 1: make the helper optional, because the replay did not compare a helper with a separate pass by the builder. Raised in chart docs-stay-true, batch search-final-check-1, label m3. Dropped by A on 2026-12-17: the replay tested exactly a fresh reader with one job, a run cost 13 to 95 seconds, and the builder finishes it itself when the helper cannot.
- Not a decision, the decision stands. Against 2: no line naming the searched terms. Same label. Dropped by A on 2026-12-17: one line replaces the old "no documented behavior changed" and shows a later reader that the search took place.
- Not a decision, the decision stands. Against 3: only statements this leaf made false. Chart docs-stay-true, batch map-rebuttal, label x3. Dropped by A on 2026-12-17: the older bar left such statements as Nits, G14 for 18 days, and the changed thing bounds the work.

## Leaf architecture

Owned files: skills/plan-issue/SKILL.md, skills/implement-issue/SKILL.md, skills/check-issue/SKILL.md, skills/init-akrogon/SKILL.md `## Tests and grounding`, and the places that describe the old rules. Known places, a minimum:

| Place | What it says today |
|---|---|
| docs/guide/02-set-up-a-repo.md, the "Area files" item and the alt text of the map picture | at most 40 lines |
| the same page, the "Reviewing" item | the reviewer checks that every path in a changed AREA.md exists |
| docs/pictures/grounding-map.svg, labels and description | both of the above |
| docs/guide/09-lifecycle.md, what plan.md holds, and what the reviewer reads | affected docs |
| docs/reference/skills.md, the plan-issue result | affected docs |
| docs/guide/02-set-up-a-repo.md, the "Building" item | the builder updates any AREA.md or doc its change makes stale |
| docs/guide/09-lifecycle.md, the build section | what happens before `akrogon verify`, with no docs step |
| skills/AREA.md, the plan-issue line | affected docs |

- The leaf's seats run the installed, older skill text. Criterion 6 asks for the new step on this diff anyway. A's read-only helper is part of A's own session, as implement-issue allows today, and needs no grant.
- skills/check-issue/repair.md applies Shared context and `## check.review` by its first line. It needs no text of its own. Its Re-check limit stands.
- `implement` and `check.fix` are also the Direct route's phases, where no planner ran before. The text does not lean on a plan.
- Read-only helpers are already allowed to A in implement-issue. A seat's harness may have none.
- docs/pictures/grounding-map.svg: label, description and the alt text change together. The shared mark group stays byte-identical, tests/docs-pictures.test.ts checks it.

Exclusions:

- src/AREA.md, tests/AREA.md and docs/reference-index.md belong to short-maps. skills/AREA.md too, except its plan-issue line. A finding of criterion 6 on those pages goes into the report.
- docs/reference/skills.md, guides 04 to 06, docs/README.md, limits.md and words.md are also being edited by the door for `revisit-issues`. That is an ordinary rebase.
- learnings/LESSONS.md line 17 stays, see Split. No edit in another repo. No docs step for standalone work outside a leaf.
- No script, gate, test, phase or config key.
