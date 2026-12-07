# Design: blocked-leaf-timer

## Binding decisions, verbatim

### Operator 2026-12-07 (issues/chart/blocked-timer/INTAKE.md)

> The blocked leaves shouldn't have their timer start if they're not working. I only want the timer to start when it's actually in the process, not while it's waiting for the blocked leaf, the leaf that is blocking it. This is a small fix. Fix it now.

> because pair-repair-rule isn't active

### Standing design

Installed path: `/home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md`. Interpretation: a fixed bug at the CLI boundary. Its red-before and green-after `akrogon status` run is the record. No test file is added, since that run shows the fix and the change is one display condition.

### Exclusions

- The timer after unblock is unchanged (CHART.md Off route).
- `busy_since` in state is not cleared, and `akrogon status --json`, `timing-report` and `leafStart` are unchanged. Only the table display changes.

## Leaf architecture

- `src/status.ts` `rows`: compute whether the leaf waits with the existing `unmergedDeps(scan.repo, leaf, scan.leaves)` from `src/turn.ts`, the same check dispatch uses (`src/turn.ts` returns `deps` while it is non-empty). When it waits, pass no start to `cells` (TIME prints `-` through the existing `start === undefined` branch) and drop the busy part of the note.
- Consumers: only the human table. `--json` keeps `first_prompt` and `busy_since` as facts.
