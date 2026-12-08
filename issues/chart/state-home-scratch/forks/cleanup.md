# Cleanup: what removes seat scratch in the state home, and when

## Question

### 1 · What makes the leftover copies go away?

Seats already have their own temp folder and a written rule against `~/.akrogon`. A pi seat copied a path from an older audit and left 15 copies (18 GB); the same happened the day before with 41.

Research: better-than-training · pi session lines 276/452/509, issues/chart/issues-retention/CHART.md P2, src/reconcile.ts `reconcileHost`, 2026-12-07 · text failed twice; reconcile already runs on every `akrogon next` · removal goes into reconcile.

- **1a (recommended)** Host reconcile removes `scratch-*` folders in the state folder once nothing works on them, and lists any it keeps in `akrogon leftovers`.
- **1b** A text rule only, nothing removed (D). Cost: the same copies pile up again.

### 2 · When is it safe to delete?

- **2a (recommended)** Keep while a live seat or run that started before the folder's last change is still running, while a process is inside, or while the pane or unit list can't be read; otherwise delete. Cost: a rule-breaking seat restarted after the last change can lose its copy; its next command fails loudly.
- **2b** Keep while any seat runs anywhere. Cost: this host had a running seat at every moment since 2026-12-04, so nothing would ever be removed.
- **2c** Delete when no process is inside. Cost: the seat's shell sits in its worktree between commands, so live copies would go.

### 3 · Which folders?

- **3a (recommended)** Only `scratch-*` directories directly in the state folder (`homePath()`), links unlinked, never followed.
- **3b** Any unknown entry. Cost: deletes your own files.

### 4 · Does prune keep listing them?

- **4a (recommended)** Yes, unchanged; changing it would make the leaf wait on the run-check leaf.

### 5 · Text?

- **5a (recommended)** One sentence in lifecycle-rules `## Kept command output`: copies go under the seat's own `$TMPDIR`, never a path copied from an old record.
- **5b** None.

Pitfalls avoided: deleting a live copy (start-time guard plus inside check); deleting a link's target (unlink only); touching the tool checkout (`homePath()`, not `globalHome()`).

Reply `1a 2a 3a 4a 5a`.

Challenge check
D holds that a name prefix gives no authority to delete; standing dissent. B's measurement rules out 2b.

### Carries

- Locks: forks/seed-decision.md `## Taken` (operator decision from Tamdoma/akrogon#199); forks/signposts.md `## Taken` (session signposts, A's); operator O1 (INTAKE.md).
- Related: slots/map-merged.md, slots/final-shape.md.

## Findings

- Blind maps (as fork notes): slots/map-A.md, map-B.md, map-C.md, map-D.md; merged: slots/map-merged.md; rebuttals: map-rebuttal-B.md, -C.md, -D.md; final-shape check: final-check-B.md, -C.md, -D.md.

## Taken

A's pick under full autopilot, 2026-12-07: 1a 2a 3a 4a 5a. Not operator words.

Decided by: the seed decision ("scratch a seat creates is removed once nothing works on it", forks/seed-decision.md), B's measurement that a host-wide busy guard rarely opens on this host (map-rebuttal-B.md R2), and the pi session evidence that the rule text failed twice.

Binding shape (version 3, after the final-shape check and the leaf review): slots/final-shape.md items 1 to 6 verbatim.

Correction 2026-12-07 (leaf review, A under full autopilot): "never opens" read "rarely opens" per B's stricter estimate (slots/leaf-review-B.md V5); the pick stands.

Rejected: 1b (text only; copies pile up again, against the seed decision), 2b (rarely opens on this host), 2c (removes live copies), 3b (deletes the operator's files), changing prune (forces a wait on run-check-stdin-and-leftovers), 5b (leaves the planner path, where the bad destination was first written, without the rule).

Standing dissent: D on 1a: a name prefix does not prove a seat made the folder, and a deletion needs authority at creation (map-rebuttal-D.md H1, H2).

## Charting proofs

- Copy tools and folder times, free, consultants B and C (their tool shells), 2026-12-07, on this host's btrfs home: `cp -a`, `rsync -a` and `tar -c . | tar -x` copies keep the source folder's old mtime while ctime and birth time are now; `git archive | tar -x` gives mtime now (slots/final-check-B.md P1, final-check-C.md 1). Cleanup: probe folders removed by the consultants. Limits: btrfs on this host; other filesystems not observed.
- Scope sandbox property, free, consultant B, 2026-12-07: `systemd-run --user --scope -p ReadOnlyPaths=/nonexistent true` prints "Unknown assignment" (slots/map-B.md F1 O3). Limits: proves a scope takes no path-deny property; not a service unit.
