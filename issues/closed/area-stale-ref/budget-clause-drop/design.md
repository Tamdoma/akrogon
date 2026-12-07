# Design: budget-clause-drop

## Binding decisions, verbatim

### Sources (issues/chart/area-stale-ref/forks/sources.md `## Taken`)

A's pick under semi-autopilot, 2026-12-06: 1a. Tamdoma/akrogon#169 goes in the leaf's `sources`. At the handoff review the door posts one comment on #169: the stale tests/AREA.md clause is fixed by the leaf (named by slug), and the check over non-link path mentions is declined under the session's signpost 3a (no existing code point, one known case), recorded in issues/chart/lean-proofs/forks/consolidation.md P1. If the clause is already gone at the review, the door closes #169 with `akrogon close Tamdoma/akrogon#169 --by <that same text naming the fixing commit>` instead of writing a leaf.

Reason: signpost 1a (close with a reason other than age) and 3a (the scan half is declined, so nothing in #169 stays wanted). The comment keeps the GitHub record true about the declined half. Decided by evidence (src/pull.ts:224, learn-issues SKILL.md:32) and signposts 1a and 3a.

Rejected: 1b, because the bare "delivered by" comment misstates the declined half and misleads /learn-issues (B). 1c, because it leaves an unowned seed open with no close path, against 1a (C). The shapes partial-match line covers an uncovered part still in scope, and this part is declined.

Standing dissent: D prefers withholding; D's stated condition ("record that mixed disposition explicitly") is met by the comment.

(copied whole from forks/sources.md `## Taken`) (A,B,D)

The comment is the door's step at handoff, not this leaf's work.

### Session signposts (issues/chart/area-stale-ref/forks/signposts.md `## Taken`, operator 2026-12-06, verbatim)

"1a | 2a | 3a | 4a | 5a | 6a | 7a"

Applying here: 3a declines the non-link path check, so this leaf adds no check, scanner or test; 6a no two open leaves edit one file (no other open leaf owns tests/AREA.md at handoff, checked 2026-12-07); 7a no paid model sessions. 1a, 2a, 4a and 5a do not change this leaf.

### Consolidation (issues/chart/lean-proofs/forks/consolidation.md `### P1. Verdicts per seed`, row #169, A's pick)

"partly: the stale line is charted in area-stale-ref and the scan half is declined" — "Deleting the line fixes it. A scanner over prose paths is new code for one known reference with no existing code point, so 3a declines it (C's narrow check included)."

## Standing design

`/home/ivan/.claude/skills/chart-issues/assets/standing-design.md` (release 353acaae at handoff; text unchanged since 5bbb68c4) (A,B,C,D)

Interpretation for this leaf:
- This is a documentation fix with no product code. Proof order, first form: a recorded run through `akrogon run-check` (the brief's command), red on the base and green on head, quoted in the report with the revision, the `check` line and the output. No kept test catches the stale clause today, and none is added: a case pinning one absent name is a vanity test, and a general check is the scanner 3a declined.
- The command passes only when `grep` completes with no match (exit 1): plain `grep` exits 0 on the stale base, and a negated grep would pass on a read error (exit 2). `session-budget` catches a half-deleted clause. Probed 2026-12-07 on main 8cb99f5f: exit 1 on main, exit 1 on a missing file, exit 0 on a scratch worktree with only the clause removed. (A,D)
- The grep cannot see whether more than the clause was deleted, so the report also shows `git diff --numstat` `1 1` and the word diff's two changed spans; on the scratch worktree they were exactly the removed clause span and the added "records." (A,B)
- The three kept tests that read `tests/AREA.md` (`tests/run-check.test.ts` "area docs write bun test paths with ./", `tests/hold-retired.test.ts`, `tests/watch-timer.test.ts`) check `bun test ./tests/` spelling and banned retired-hold and cron words. The deleted clause holds none of these, so they stay green; they run in the repo's `checks`.
- No build, boot or browser run, no model stage, no paid session, no machinery.

## Leaf architecture

Owned surface: `tests/AREA.md`, the one bullet under `## Key files` that starts "`tests/run-permit.test.ts` checks runs start at once".

Locate the clause by its own text, never by line number or by the words before it: land-leg-deadline (landed 2026-12-06) appended text to the run-units sentence, which now ends "... empty scope cgroups and removed admission records" right before the clause. After the edit that sentence ends "... and removed admission records."

Charting observation (2026-12-07, akrogon 8cb99f5f, bun 1.4.5): the brief's proof command exits 1 on main, its grep printing line 19, the bullet holding the clause; `tests/budget.test.ts` does not exist. This is the pre-existing state the criterion changes.

Exclusions:
- `learnings/LESSONS.md` and `learnings/history/`: no lesson is retired. The line citing history/2026-09-10-core-skills.md (the mechanism #169 names) and the line citing history/2026-09-14-ambiguous-prose-after-rename.md (which cites this clause as a past case) stay, because this leaf removes one case and stops no mechanism. (A,B)
- `tests/run-check.test.ts` holds the nested non-inheritance test that moved there from the deleted file. It gets no AREA bullet here (new scope), and the deleted clause is not described as retired coverage.
- `src/state-home.ts` and `tests/state-home.test.ts` mention `paid_budget` as live migration code that strips the retired key. Not stale, not touched.
- Any check over path mentions in prose: declined (3a).
