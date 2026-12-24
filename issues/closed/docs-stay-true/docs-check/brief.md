# Brief: docs-check

## What

The lifecycle skills find and correct docs that a change makes false, in every repo that uses akrogon. The build gets one separate docs step, done by a read-only helper that sees only the change. The reviewer searches with its own terms and checks every statement the change adds. The planner stops listing docs. New repos get the map rule instead of a line limit.

Text only, in plan-issue, implement-issue, check-issue and init-akrogon, plus the pages that describe those rules.

## Why

On 2026-12-15 a separate job had to correct 83 statements in akrogon's docs. The rules to prevent that had existed since 2026-09-19. Seats opened the pages on a list written before the code existed, and nobody searched for the old words. A wrong sentence that was seen could be left as a Nit.

## Done-criteria

1. implement-issue holds the docs step of design `### How are stale docs found and fixed?` 5, before the last `akrogon verify`, and no second, older wording of it.
2. check-issue holds the review text of 6 in place of the two old paragraphs. Nothing in it still points to a list of affected docs.
3. plan-issue asks for read-first paths in plan.md and no longer for affected docs. Its own list of what plan.md holds and implement-issue's use of the read-first list agree.
4. init-akrogon sets up AREA.md files by the map rule, with repository-relative paths, and without a line limit.
5. Every page and picture that describes these rules says what the skills now say. The design lists the known places.
6. The leaf ran the new step on its own diff before its last verify. The report says whether a helper did it, what came back and what was corrected. A's own separate pass counts where no helper can run.

Slot B reads the changed text for 1 to 5 and the result of 6 and records its judgment and reason in its review. The texts of 1 and 2 were tested on past changes at charting (design, Split, and forks/search.md `## Charting proofs`), so the leaf makes no paid replay.
