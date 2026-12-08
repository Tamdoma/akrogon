# Recorded run: what it is for any goal

## Question

### 1 · What counts as a recorded run for a goal that is not a build or browser run?

Today the text defines a recorded run only for build, boot and browser. run-fence added 543 test lines because its plan read form 1 as browser-only. Owner close deletes logs (`completeOwner`, `sweepLocalFiles`, src/phase.ts), so only quoted lines survive.

Research: better-than-training · plan-issue inline paragraph (`criteria-red` already runs the product command red), src/phase.ts `requireClean` and `completeOwner`, run-fence plan.md, 2026-12-07 · most akrogon goals need a fixture repo or fake binary · added the fixture rule to 1a.

- **1a (recommended)** A run the leaf makes of the real product for any goal, kept through `akrogon run-check` under the kept-output rule (its exemptions stand). Bug: red before, green after. New behavior: red at planning or one deliberate break. Fixture-bound: a throwaway script using the repo's test helpers, kept outside the worktree, never committed. Report quotes command, revision, `check` line, decisive lines. Cost: a throwaway proof cannot be rerun after owner close.
- **1b** same, but fixture-bound goals keep their case. Cost: most akrogon goals need one, so keeping stays the default.
- **1c** no red for new behavior. Cost: an always-green command proves nothing.

How to choose: 1a is the only option that stops growth in akrogon itself; 1b is safer for future regressions but undoes signpost 1a here.

Pitfalls avoided: lost logs (quoted lines); `requireClean` refusing an uncommitted script (kept outside the worktree); vacuous green (red first or deliberate break).

Reply `1a`, or a free-text answer.

Challenge check
D: requiring run-check for every proof breaks the run-check leaf's own stdin proof; 1a keeps lifecycle-rules' kept-output exemptions.

### Carries

- Locks: forks/signposts.md `## Taken` 1a to 6a (A's picks, full autopilot, 2026-12-07); operator "o1" (2026-12-06, no cut of the existing suite).
- Related: slots/map-merged.md, slots/final-shape.md.

## Findings

- Blind maps (as fork notes): slots/map-A.md, map-B.md, map-C.md, map-D.md; merged: slots/map-merged.md; rebuttals: map-rebuttal-B.md, -C.md, -D.md; final-shape check: final-check-B.md, -C.md, -D.md.

## Taken

A's pick under full autopilot, 2026-12-07: 1a. Not operator words.

Decided by: signpost 1a. 1b would bring back the trap 1a was shown to avoid (the suite growing with every change).

Binding shape (version 2, after the final-shape check): slots/final-shape.md items 5 and 6 verbatim.

Rejected: 1b (keeping stays akrogon's default), 1c (vacuous greens), commit-then-delete within the leaf (B: two trailers and churn for a file that ends unchanged).

Standing dissent: none.

## Charting proofs

- Fixture-bound recorded run outside the worktree, free, door A (t57w, claude tool shell), 2026-12-07: a throwaway `probe-import.test.ts` in a scratch directory importing `/home/ivan/Work/infra/akrogon/src/test-files.ts` by absolute path, run as `akrogon run-check --name fixture-outside-worktree --holder /home/ivan/Work/infra/akrogon/issues/chart/test-keep-reason/direct -- bun test <scratch>/probe-import.test.ts` from the registered checkout, akrogon release dab61187, bun 1.4.5. Result: `1 pass`, `check fixture-outside-worktree: 0 .../direct/check-fixture-outside-worktree-1796664649714-557710.log`; not refused by run-check's whole-suite refusal or the suite guard. Cleanup: scratch directory removed. Limits: run from the registered checkout, not a leaf worktree; a direct package import from the outside file fails (consultant B, slots/final-check-B.md P1, run directly, not through run-check), which is why item 5 sends packages through repo files.
