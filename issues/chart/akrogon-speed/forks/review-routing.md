# Review routing: review hands Fixes straight to A

## Question

1. When B is the only reviewer and its review finds Fixes, where does the leaf go?
   - 1a (recommended) If any Fix belongs to A, B repairs nothing and the leaf moves check.review -> check.fix in one move, every Fix handed to A. If every Fix is B's to repair, today's check.repair stays.
   - 1b Only when every Fix already belongs to A does the leaf skip check.repair (D's strict form). Mixed reviews keep today's path.
   - 1c As 1a, and when every Fix is B's, B repairs inside the review turn and moves straight to merge (C's full form).

### Carries

- forks/scope.md `## Taken` (K2 is a leaf).
- Signposts 1a quality first; implement inline on akrogon and framework, so `requiredSlots` gives B alone at check.review for every inline leaf (src/routing.ts `requiredSlots`).

## Findings

- Research: better-than-training · src/routing.ts routing table (check.review next: merge, check.repair, failed), src/phase.ts `fix_rounds` increment, src/scoreboard.ts round predicate (counts `from` in {check.review, merge}, `to` in {check.repair, check.fix}), read 2026-12-06 · scoreboard already counts a review -> fix round (D, A checked); `fix_rounds` rises only on entry to check.fix from repair or merge and must also rise on review -> fix so the round cap still binds (D) · it added the round-counter clause to the pick.
- 289 of 365 review -> repair visits across 4 repos ended in check.fix; 167 made no commit (4.9 h, 167 B turns); 122 made partial commits (27.6 h) and the check.fix that followed ran longer, framework 35.8 vs 26.9 min, akrogon 41.3 vs 19.9 min (C). D: identical HEAD can hide B proof work; count separately (D). B: all of check.repair is 3.6% of framework handoff-to-merged time and includes red-land repairs that K2 does not touch (B).
- Practitioner tier: none stronger found for this repo's own routing; the "one reviewer reports, author fixes all" split is the standard code-review flow (Google eng-practices, "The Standard of Code Review", read from model knowledge, no fresher source searched as it decides nothing here).

## Taken

A's pick 1a (Semi-autopilot, 2026-12-06).

Binding decisions:
- When B is the sole required reviewer (`requiredSlots('check.review', ...)` is `['B']`) and at least one Fix is handed to A, B makes no repair commit in that round and moves the leaf check.review -> check.fix; every Fix of that review goes to A in review-B.md.
- When every Fix is B's to repair, check.review -> check.repair stays as today. When the review is blind paired (round 0 under workers), today's path stays.
- A move check.review -> check.fix counts one repair round: `fix_rounds` rises by one, so the round cap binds as before, and scoreboard and timing reports count it as today (their predicate already does).
- check.repair stays for command-owned merge exits (red, conflict, dirty, gate).

Reason: it removes a whole B turn and B's partial repair from 79% of review rounds that end with A anyway, and C's data shows partial B repairs did not shorten A's fix; B stays a read-only reviewer on mixed reviews (quality, signpost 1a), and fewer B turns cut cost. Rejected 1b: it saves only the zero-commit slice (D's 50 candidate turns) and keeps the longer partial-repair path. Rejected 1c: B repairing inside its own review makes the reviewer review its own edit in the same turn and is the larger change; today's check.repair already handles all-B reviews.

Standing dissent: D prefers 1b until a note audit shows B's partial repairs carried no work A could not absorb (map-D S1, map-rebuttal-D.md); C prefers 1c (map-rebuttal-C.md). The audit runs as a charting proof below before handoff.

Correction 2026-12-06 (A's, after the final-shape check slots/final-check-B.md, -C.md, -D.md): the pick moves from 1a to 1b.

Why: B found 1a narrows the operator's 2026-11-23 pick "B fixes one-line test and proof mistakes" (wake-cost/forks/signposts.md, landed dd61e865), because on a mixed review it sends B's own test and proof corrections to A. The audit below shows those B repairs are real work (case and fixture restorations), so 1a moves work rather than removing a turn. 1b removes only the empty B turn and keeps every earlier pick. Decided by signpost 1 (quality first, ties to the simpler path).

Binding decisions (replace the list above):
- When B is the sole required reviewer of a non-direct leaf (`requiredSlots('check.review', ...)` is `['B']` and the leaf is not `direct`), and B's routing (the check.repair section's "B routes before any edit" rule, applied at review) puts every Fix under `Handed to A`, B writes the `Handed to A` list in review-B.md at review and moves the leaf check.review -> check.fix with `akrogon phase <slug> check.fix --slot B` and its `fix` verdict. Any Fix that is B's keeps today's check.review -> check.repair.
- The command honours a requested `check.fix` from check.review only with a `fix` verdict, a sole required reviewer and a non-direct leaf, and refuses it otherwise; with no request a `fix` verdict goes to check.repair as today (src/phase.ts destination).
- The move raises `fix_rounds` by one, as check.repair -> check.fix does (src/phase.ts `commitMove`); readers `requiredSlots`, status and timing-report see the same count. (The earlier "round cap binds" wording was wrong: no src code compares `fix_rounds` with the configured value; B, C, D.)
- A review finding absent proof machinery or another leaf's unmerged work still ends in B's `failed` stop, before any routing (check-issue check.repair). Operator-only items with every Fix handed to A move to check.fix, and A makes the stop after its repairs, as today when `Handed to A` items remain.
- Direct leaves keep today's path (B: their check.repair belongs to the door).
- scoreboard and timing reports need no change (src/scoreboard.ts already counts check.review -> check.fix; B, D).

Standing dissent: C prefers 1c, then 1a (map-rebuttal-C.md).

## Charting proofs

Budget: free; audit by a read-only Haiku helper for A, 2026-12-06, spot-checked by A on the cited counts.

- P1 audit of mixed rounds (review -> repair with a B commit -> fix), window 2026-11-25..2026-12-06: framework 68, akrogon 9; the 8 and 4 most recent read in review-B.md and git. B's repairs: test cases and fixtures restored, orphan files deleted, docs lines, a trailer-only commit; no repair needed B's tools or evidence only B ran; in two framework cases A's range replayed B's commit by rebase; in one (deploy-trim-area) B restored fixtures A's fix had deleted. Limits: 12 cases; head SHAs move under rebase, so file overlap is read per file; it does not measure the empty-turn count, which comes from C's log join (167 zero-commit review -> repair -> fix visits across 4 repos, 4.9 h) and D's stricter join (50 candidate visits).

Correction 2026-12-06 (A's, after the leaf review slots/leaf-review-B.md, -C.md, -D.md):
- `akrogon phase` always takes a requested phase (src/akrogon.ts phase positionals, src/phase.ts `phaseSchema.parse`). Read "with no request" as: a `fix` verdict with `check.repair` (or `merge`) requested goes to check.repair as today. No default destination is added.
- The refusal runs before `transition` saves the verdict (a paired first verdict is saved and returned before any destination) and before `--check` prints ok, so a refused request records nothing.
- A's reader: src/next.ts `promptFor` sends no list; A reads review-B.md. skills/implement-issue/SKILL.md check.fix ("A `Handed to A` list from B's check.repair means A repairs only those items") is owned by the leaf and names the latest `Handed to A` list from check.review or check.repair.
- docs/guide/09-lifecycle.md (check.review's next phases) is owned beside docs/reference/state-and-phases.md.
- The 167 empty turns are an upper bound: no commit does not prove no B work (D, site-build-test-audit).
