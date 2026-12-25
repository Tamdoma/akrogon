# Brief: one-visit-per-leaf

## What

- `sweep` in src/next.ts dispatches each leaf at most once. Every leaf whose dispatch completes adds its dependents to the same sweep, once. Of the leaves still to do, merged ones go first and the others follow in the documented order (most unmerged dependents first). The selection says which leaves were asked for. Their phase is read under the global lock.
- The automatic pass (`resumeRepos`) leaves its capacity waiters to `refill` in every case, also when a waiter depends on an open merged leaf.
- `unmergedDeps` in src/turn.ts lists `issues/closed` at most once per call, for the closed-leaf lookup and the folder-exists check together.

## Why

Today every completed leaf starts a nested sweep over its dependents, merged ones included, and those start their own. One pass therefore visits a leaf once per path through the merged leaves of an open epic, and each visit reads all open leaves again and walks `issues/closed` once per closed prerequisite. The pass holds the global lock while it does this, so a seat that moved a phase waits minutes for its next prompt (Tamdoma/akrogon#228).

Measured at charting on cf1a567c with the real `akrogon next --wake` in a temporary repo: 5, 13, 17 and 21 open leaves took 85, 294, 1181 and 5273 ms. The 21-leaf case makes 6118 dispatches, up to 2046 for one leaf. With 81 open leaves and 1000 closed a pass took 17,043 ms. Trials of this change made 21 dispatches in the first case and took about 410 ms in the second.

## Done-criteria

1. In a repo whose open merged leaves form layers, each leaf blocked by every leaf of the layer before, and no leaf changes phase during the command, one `akrogon next --wake` dispatches each open leaf exactly once across the sweep and the refill. A recorded run counts calls of `dispatchLeaf` per slug before and after the change.
2. An unstarted leaf whose only reason to wake is an open merged prerequisite still starts in the same pass, also when that prerequisite is reached only through another merged leaf.
3. With one free slot, a newly woken leaf and a selected leaf, the one with more unmerged dependents starts first.
4. With one free slot and two capacity waiters, the one waiting longer starts, also when the younger one depends on an open merged leaf.
5. When the operator's selection names a merged leaf and its blocked dependent, the dependent prints its waiting line or refusal once, as a selected leaf does today.
6. When a selected leaf merged between the selection and the lock, and its owner is still open or moved to `issues/closed`, its dependents still start in that command.
7. One dependency check of a leaf whose prerequisites include merged, unreadable and missing slugs lists `issues/closed` once. Merged, failed, parked, unreadable, missing and pruned prerequisites get the same answers as today.
