# Brief: scratch-sweep

## What

1. `reconcileHost` (src/reconcile.ts), run at the end of every `akrogon next`, removes directories named `scratch-*` directly under the state home (`homePath()`: `AKROGON_HOME` or `~/.akrogon`) once nothing works on them, through the existing `dropPath`. It keeps each one it does not remove in `reconcile-host.json` with a reason, so `akrogon leftovers` lists it. src/next.ts passes the registered-repo `unknown` flag into the host pass.
2. A candidate F is kept while a possible maker of F is still working, judged against F's ctime (design binding item 2): the fail-safe cases, a live lifecycle leaf whose first `visit_start` precedes F's ctime, any unfinished Direct leaf, a live run whose `since` precedes or equals F's ctime, and `dropPath`'s own pane, process and owner checks. A filesystem error on F keeps F with the error and the pass goes on.
3. One sentence in skills/lifecycle-rules.md `## Kept command output`: scratch, repo copies and fan-out destinations go under the seat's own `$TMPDIR`; a path named in an earlier plan, verdict or record is never a destination.

src/prune.ts, its tests and the docs/reference/commands.md prune row stay unchanged.

## Why

Tamdoma/akrogon#199: a pi seat on the framework hook-guard trim leaf copied the framework 15 times into `~/.akrogon/scratch-hgt-*` (about 18 GB, 2026-12-06), following a path an earlier audit's records named, against the skill rule that already says "never `~/.akrogon`". Nothing owned the copies: `akrogon leftovers` did not list them and `akrogon prune` only lists them. The operator removed them by hand, and the door had removed 41 such folders (19 GB) by hand the day before. Seed decision (Ivan Juras, 2026-12-07): "No leftovers: scratch a seat creates is removed once nothing works on it, the same principle as Tamdoma/akrogon#195."

## Done-criteria

1. In one `akrogon next` pass of the leaf's own entry on a fixture state home, with a live seat of an unfinished lifecycle leaf whose first `visit_start` falls between the ctimes of two `scratch-*` folders, no unfinished Direct leaf, no live run and no process or pane using either folder: the older folder (ctime before that start), holding a symlink to an outside folder, is removed while the outside folder and its files stay; the newer folder, made with `cp -a` after that start so its mtime precedes the start and its ctime follows it, stays and `akrogon leftovers` names it with its reason. Red before on the installed release: the older folder stays (lr: C, D).
2. A removable folder instead stays, and `akrogon leftovers` names it with its reason, when an unfinished Direct leaf exists, when a process has its cwd inside, when the pane list is unavailable, and when a registered repo cannot be read (leftovers run from a healthy registered fixture checkout); and a candidate with an unreadable child is kept with its error while a removable sibling `scratch-*` in the same pass is removed (lr: D F2).
3. A directory not named `scratch-*` in the fixture state home, and a `scratch-*` folder in another home, stay after a pass that removes an eligible folder (lr: D F3).
4. skills/lifecycle-rules.md `## Kept command output` carries the destination sentence of design binding item 5, and "The six rules below" and each skill's pointer to the section stay true. Proof: the reviewing seat's reading, recorded in review-B.md.

Proof for criteria 1 to 3: recorded runs the leaf makes and quotes, in the form design binding item 6 states (a throwaway test file outside the worktree through `akrogon run-check`, every home and temp root pinned to fixtures), red first against the installed entry. A kept test only with a keep reason (signpost 1a); the planner decides, and the live-seat keep is a data-loss boundary. No proof touches the real `~/.akrogon`.
