# Brief: review-to-fix

## What

When B is the only required reviewer of a non-direct leaf and its routing puts every Fix under `Handed to A`, B writes that list at review and moves the leaf check.review -> check.fix in one move (`akrogon phase <slug> check.fix --slot B` with its `fix` verdict). The command accepts that move only with a `fix` verdict, a sole required reviewer and a non-direct leaf, and counts it as one repair round. Any review with a Fix that is B's to repair keeps today's check.review -> check.repair path.

## Why

Across 4 repos, up to 167 review -> repair -> fix visits between 2026-11-20 and 2026-12-06 made no commit in check.repair, where B opened a new turn to hand Fixes to A (4.9 h; an upper bound, since no commit does not prove no B work; issues/chart/akrogon-speed/slots/map-C.md S3, map-D.md S1). Removing that turn saves a B session start, its reads and its wait, with no change to who repairs what.

## Done-criteria

1. A non-direct leaf with B as the sole required reviewer, a `fix` verdict and `check.fix` requested from check.review moves to check.fix, its `fix_rounds` rises by one, and its log row reads `from: check.review, to: check.fix`.
2. The same request is refused when the verdict is not `fix`, when more than one reviewer is required, or when the leaf is direct: the leaf stays in check.review with no verdict recorded, and `--check` reports the refusal too. A `fix` verdict with `check.repair` requested still moves to check.repair as today.
3. skills/check-issue/SKILL.md tells B, at check.review, to apply the check.repair routing rule before any edit and to take the direct move only when every Fix is `Handed to A`, keeping the missing-machinery `failed` stop first and the operator-only stop with A as today.
4. skills/implement-issue/SKILL.md's check.fix form names the latest `Handed to A` list, written at check.review or check.repair, as the list A repairs, and docs/guide/09-lifecycle.md and docs/reference/state-and-phases.md show check.fix among check.review's exits and the new `fix_rounds` source.
