# Intake: merge-conflicts

## Scope

Explain how Akrogon resolves merge conflicts and name improvements worth building, if any.

## Provenance

- Operator: 2026-12-17, door terminal t65r (question, then the charting order)

## Source: operator 2026-12-17

How does the merge conflict resolution work inside of Akrogon? I want to understand it. Is there anything that could possibly be improved?

## Source: operator 2026-12-17 (charting order)

We actually need to chart this, and we also need to ask the consultants what other tweaks we can do to improve this part of the factory. I don't want any crazy revolutionary ideas; I just want to fix and improve what's already there, just like the fix you had given me. But I want to do it through a charting process. slot b: pi gpt 6.3 astra high, slot c: claude code fable 5.2 medium effort. Full autopilot mode. Less code is always better. Elegance, simplicity, and clarity beats everything.

## Agent findings

Inspected at main 4ee72b8a, 2026-12-17.

- Path: `mergeTurn` (src/next.ts) fetches, `buildStack` (src/batch.ts:76) rebases in a disposable worktree, a failed rebase is aborted and `mergeTurnExit` moves the leaf to check.repair with `merge_exit` reason conflict and base. Slot B resolves it on a lifecycle leaf (skills/check-issue/repair.md `## check.repair`); on a direct leaf the charting agent does, as A (docs/reference/state-and-phases.md:16). A push refused because main moved restacks once (src/phase.ts:959, src/land.ts:327) and exits the same way on a conflict.
- Record since 2026-12-05: 6 conflict exits in 195 attempts (akrogon 0 of 71, framework 4 of 109, patientnow-automation 2 of 15). Other repos not counted. Conflict exit to next attempt took 2.7 to 15 min, and all 6 landed on that attempt, with main unmoved between. Leaves: hook-lane-trim-area, satellite-plan-trim-area, cut-heavy-astro-deploy, lens-round-keeps-all-comments, booking-signals, link-heal.
- I1, mislabel: `buildStack` calls every non-zero rebase a conflict and drops git's error. Reproduced 2026-12-17 with git 2.56.1 and a failing commit signer: rebase exit 1, no unmerged files, abort exit 0. `selfUpdate`'s rebase (src/self-update.ts:124-131) already throws when no file is unmerged. No recorded exit came from this.
- Correction 2026-12-17: the I1 fix A first offered the operator (copy self-update's rule) is wrong. It misreads remembered conflicts and would block the queue. See slots/merged/map.md.
- Found at the map: a rebase git refuses before it starts blocks the repo's merge queue (direct/base-probe.log).
- I2, old base: repair.md has B rebase onto the recorded `base`, while implement-issue has A rebase onto the current remote default branch. Main can move while B works. 0 of 6 cases.
- I3, unread resolution: B returns its own resolution to merge with no second reader. A's resolutions in check.fix are re-read by B. At least lens-round-keeps-all-comments and link-heal joined product code. Later bugs from them were not searched for. The pair-repair replay (2026-12-07) found B 19/20 and A 19/20 and dropped the reader for B's pair repairs. It did not test conflicts.
- Not an improvement: continuing a rebase when git's remembered resolution (rerere) settles every file. link-heal recorded a bad resolution that B had to forget.
