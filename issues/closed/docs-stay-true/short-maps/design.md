# Design: short-maps

## Binding decisions, verbatim

### The operator's words, 2026-12-17

> We need to fix this on a systemic level, so consult with the consultants and see how these can be updated through the process more reliably without overcomplicating the process or adding too many new tokens. Look at the weaknesses of the system and how they are stopping the docs from being updated (area files, doc references and documentation). Semi autopilot mode.

> Simplicity, clarity, elegance, adherance to the akrogon factor.y

### What is an AREA.md for? (issues/chart/docs-stay-true/forks/maps.md)

A's pick, 2026-12-17, under Semi-autopilot. Decided by simplicity and fewer tokens.

1. An AREA.md is a map. The rule, in implement-issue and init-akrogon:

> An `AREA.md` keeps its four sections (Commands, Key files, Non-obvious patterns, See also) and says where to look, one short line per real entry point, with no inventory and nothing on how it behaves. Its Non-obvious patterns name only what sends a reader to the wrong place.

2. The 40-line limit goes. It was met by joining lines: src/AREA.md holds 33 KB in 40 lines, one of them over 5,300 characters, and leaves out run-check.ts and status.ts.
3. akrogon's three AREA files and docs/reference-index.md are rewritten once to that rule. A removed statement about behavior is first found in its reference page or in the code. What is written nowhere else and still matters moves to the page that owns it. The rules for writing tests that stand only in tests/AREA.md (wait on an event and never on a fixed sleep, unique host-wide names, `test.serial` for shared state, clean up what a test starts) move to a short section of docs/reference/checks.md, and the map points there.
4. Counts leave the index and the maps.
5. Other repos keep their maps as they are. No repo is forced to have one.

Rejected: a byte limit (it measures form again), no AREA files (framework has 30,000 tracked files and uses them), trimming only as touched (33 KB stays in front of every planner until then).

### How are stale docs found and fixed? (forks/search.md), built by docs-check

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

### Split (forks/leaves.md)

A's pick, 2026-12-17, under Semi-autopilot: one issue `docs-stay-true`, two leaves side by side. `docs-check` changes the skills and the pages that describe them, for every repo. `short-maps` rewrites akrogon's own maps. Neither needs the other. Both touch skills/AREA.md, which is an ordinary rebase.

The open lesson at learnings/LESSONS.md line 17 stays. A leaf may not retire a lesson that a rule text answers (skills/lesson-rule.md). The operator's next `/learn-issues` can transfer it.

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. How it applies here: 

- The maps are read, not tested. No new test, no length check.
- What has one right answer is checked by the tests that exist: links resolve, test paths are spelled as `bun test ./tests/`.

## Held disagreements

- Not a decision, the decision stands. Against 2: keep an aim of 40 lines, so a map cannot become a directory listing. Raised in chart docs-stay-true, batch map-rebuttal, label x3. Dropped by A on 2026-12-17: the limit produced the 5 KB lines. "No inventory" in the rule answers the listing.

## Leaf architecture

Owned files: src/AREA.md, tests/AREA.md, skills/AREA.md, docs/reference-index.md, docs/reference/checks.md for the rules on writing tests, the reference page of any other fact that stood only in a map, and tests/docs-links.test.ts for one assertion.

- A map groups files a reader would look for together. It does not name every file.
- The plan-issue line in skills/AREA.md does not mention affected docs. docs-check changes that rule.
- `revisit-issues` landed on 2026-12-17 and has its line in skills/AREA.md. Keep it, in the short form. The count of skills in the index is wrong since then. The door may remove it first in its own docs change.

Tests that read these files:

- tests/docs-links.test.ts expects the word `(script)` in src/AREA.md, a statement about behavior that it also checks on docs/reference/files.md. The planner removes the AREA half at plan.synthesis, with a `Test-Change:` trailer citing brief criterion 1, because the build may not edit a test.
- tests/run-check.test.ts expects `bun test ./tests/` in skills/AREA.md and tests/AREA.md. tests/watch-timer.test.ts needs a line in skills/AREA.md that holds `scripts/observe.ts` and does not hold `akrogon status`, so that pointer stays. It also reads tests/AREA.md, tests/run-permit.test.ts src/AREA.md, tests/hold-retired.test.ts src and tests. Run these before the first edit and after the last.
- tests/AREA.md counts as a test file. Its commit needs a `Test-Change:` trailer.

Exclusions: no skill text, that is docs-check. No map in another repo. No code change.
