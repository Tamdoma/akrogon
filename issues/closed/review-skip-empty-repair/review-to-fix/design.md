# Design: review-to-fix

## Binding decisions, verbatim

### Review routing (issues/chart/akrogon-speed/forks/review-routing.md)

A's pick under Semi-autopilot, 2026-12-06, corrected the same day from 1a to 1b after the final-shape check (B, C, D):

- When B is the sole required reviewer of a non-direct leaf (`requiredSlots('check.review', ...)` is `['B']` and the leaf is not `direct`), and B's routing (the check.repair section's "B routes before any edit" rule, applied at review) puts every Fix under `Handed to A`, B writes the `Handed to A` list in review-B.md at review and moves the leaf check.review -> check.fix with `akrogon phase <slug> check.fix --slot B` and its `fix` verdict. Any Fix that is B's keeps today's check.review -> check.repair.
- The command honours a requested `check.fix` from check.review only with a `fix` verdict, a sole required reviewer and a non-direct leaf, and refuses it otherwise; with no request a `fix` verdict goes to check.repair as today (src/phase.ts destination).
- The move raises `fix_rounds` by one, as check.repair -> check.fix does (src/phase.ts `commitMove`); readers `requiredSlots`, status and timing-report see the same count.
- A review finding absent proof machinery or another leaf's unmerged work still ends in B's `failed` stop, before any routing (check-issue check.repair). Operator-only items with every Fix handed to A move to check.fix, and A makes the stop after its repairs, as today when `Handed to A` items remain.
- Direct leaves keep today's path.
- scoreboard and timing reports need no change (src/scoreboard.ts already counts check.review -> check.fix).

Correction 2026-12-06 (A's, after the leaf review; B, C, D):
- `akrogon phase` always takes a requested phase (src/akrogon.ts phase positionals, src/phase.ts `phaseSchema.parse`). Read "with no request" as: a `fix` verdict with `check.repair` (or `merge`) requested goes to check.repair as today. No default destination is added. (B,C,D)
- The refusal runs before `transition` saves the verdict (a paired first verdict is saved and returned before any destination) and before `--check` prints ok, so a refused request records nothing. (B,C,D)
- A's reader: src/next.ts `promptFor` sends no list; A reads review-B.md. skills/implement-issue/SKILL.md check.fix ("A `Handed to A` list from B's check.repair means A repairs only those items") is owned by the leaf and names the latest `Handed to A` list from check.review or check.repair. (B,C,D)
- docs/guide/09-lifecycle.md (check.review's next phases) is owned beside docs/reference/state-and-phases.md. (B)
- The 167 empty turns are an upper bound: no commit does not prove no B work. (D)

Reason: removes only the empty B turn and keeps the operator's 2026-11-23 pick "B fixes one-line test and proof mistakes". Rejected: 1a (all Fixes to A on any mixed review: moves B's real test and fixture repairs to A), 1c (B repairs inside its own review turn). Standing dissent: C prefers 1c, then 1a.

### Scope (issues/chart/akrogon-speed/forks/scope.md)

A's pick 1a: four leaves (this one, rerun-unnamed-selector, suite-waits, read-batch-rule); every other candidate is Off route in issues/chart/akrogon-speed/CHART.md. Not in this leaf: the other three leaves' decisions.

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. This leaf proves mechanical routing on the existing phase fixtures with real git and the real CLI; no outside call, no paid run. Each refusal in criterion 2 is a done-criterion with one right answer written here. New cases go into the existing phase tests as steps, under the proof-order line. The skill text change (criterion 3) is read by the reviewing seat; no test holds its wording.

## Leaf architecture

- Owned: src/routing.ts (`routing['check.review'].next` gains `check.fix`), src/phase.ts (`transition`: refuse a requested `check.fix` from check.review unless the verdict is `fix`, one reviewer is required and the leaf is not direct, before the verdict is saved and before `--check` prints ok (B,C,D); the check.review destination honours an accepted request; `commitMove`'s `fix_rounds` increment also on `from: check.review`), skills/check-issue/SKILL.md (check.review: route at review, the direct move; the finish line), skills/implement-issue/SKILL.md (check.fix: the latest `Handed to A` list from check.review or check.repair) (B,C,D), docs/reference/state-and-phases.md and docs/guide/09-lifecycle.md (the `fix_rounds` definition and check.review's exits) (B).
- Consumers of the changed move: src/next.ts dispatch of check.fix (`promptFor` sends slug, slot, phase and leaf path; A reads review-B.md) (B,D), src/routing.ts `requiredSlots` (reads `fix_rounds`), src/status.ts and src/timing-report.ts (read `fix_rounds`), src/scoreboard.ts (already counts the move). Open for the plan: whether any of them assumes check.fix is entered only from check.repair or merge (grep `'check.repair'` callers in src/next.ts and src/phase.ts).
- Exclusions: blind paired round-0 review (two required reviewers) and direct leaves keep today's paths; check.repair for merge exits is unchanged; no change to which Fixes are B's (check-issue check.repair routing rule).
