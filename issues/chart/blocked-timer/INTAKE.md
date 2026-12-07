# Intake: blocked-timer

## Scope

The `akrogon status` TIME column (and busy note) for a leaf that waits on an unmerged blocker.

## Provenance

- Operator, door t126, 2026-12-07, with a screenshot of `akrogon status` showing `pair-repair-rule  plan.synthesis  0h 28m  pair-repair-switch  busy A 0h 28m`.

## Source: operator 2026-12-07

> The blocked leaves shouldn't have their timer start if they're not working. I only want the timer to start when it's actually in the process, not while it's waiting for the blocked leaf, the leaf that is blocking it. This is a small fix. Fix it now.

> because pair-repair-rule isn't active

## Agent findings

- TIME is `now - first delivered seat prompt` (`src/status.ts` `starts`, `leafStart`, `cells`). A leaf blocked from creation is never prompted (`src/turn.ts` returns `deps` while `unmergedDeps` is non-empty), so it already shows `-`. `pair-repair-rule` was prompted at 09:55Z before the door added its `blocked-by` (operator correction, forks/trial.md in pair-repair), so its clock runs while it waits.
- Its `busy A` note is a stale `busy_since` left after `akrogon stop`; no terminal for that leaf exists (`hc ls`), and next never re-observes a blocked leaf.
