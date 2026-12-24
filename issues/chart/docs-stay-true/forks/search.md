# How are stale docs found and fixed?

## Question

1. Where does the search live? a) build and review text. b) a command. c) a gate. d) a periodic pass.
2. Who runs it in the build? a) the builder, among its other work. b) one read-only helper with nothing else to do.
3. When does a false statement block? a) whenever it is about the changed thing or written by the diff. b) only what this leaf made false. c) today's bar.
4. Does the plan keep its doc list? a) no. b) yes.

Research: better-than-training · skills, git history, 83 corrections of leaf docs-current, own replay, read 2026-12-17 · the review rule to open the page existed since 2026-09-19 and errors still passed · moved the question from "add a rule" to "why does the rule not work"

### Carries

The operator's words in INTAKE.md: more reliable, not more complicated, few new tokens. Three surfaces: AREA files, doc references, documentation. Every repo that uses akrogon.

## Findings

Merged maps and rebuttals: slots/merged/map.md. Final check: slots/search-final-check-1-m3.md and -s4.md. Standing dissent: m3 would make the helper optional and drop the review terms line. a4 and x3 differ on old drift, see `## After rebuttals`.

## Charting proofs

- Paid, budget 12 sessions of at most 560 s, reason: whether the wording makes a seat find what past leaves missed cannot be read from the text. `akrogon run-check --holder <chart>/direct --name replay-<case>-<rule> -- run.sh <case> <rule>`, which runs `claude -p <task and rule> --model claude-sonnet-5-5 --effort medium` with read-only tools in a folder holding `git archive <head>` without issues/ and learnings/, plus CHANGE.diff. Identity: the logged-in claude account. Exit 0 in all 12. Results: slots/merged/map.md `## Replay`. The bar for the held-back cases was written first: direct/replay-bar.md. Rule texts: direct/replay-old-rule.txt and direct/replay-new-rule.txt. Cleanup: the scratch trees are deleted. Limits: the replayed text is the review text before the final check changed a few words, and no run used a real seat or a helper started by one.
- Paid, 2 more sessions of at most 560 s, reason: the build text had never been run and no run was in a large repo. `akrogon run-check --holder <chart>/direct --name replay-<case>-build -- direct/replay-run.sh <tree> direct/replay-build-rule.txt <empty folder>`, exit 0 twice. The reader starts in an empty folder with `--setting-sources user --add-dir <tree>`, so the tree's CLAUDE.md, settings and hooks do not load. The rule file is the build text from "Search" to "now lacks", as taken in 5. prune-records (4c5b2c5bd1 to fb7aa77aa6): all five known statements named. framework url-indexing-providers (6134ca6351 to cc876206c6): it named the artifacts table of ecommerce-website.md that still promises the indexing acceptance report at 6e, now the free quote, with 6f missing. The door read that line and the phase table and it is so. No file in the tree changed. Limits: one run each, claude-sonnet-5-5, other findings of the framework run were not all checked.

## Taken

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
