---
name: learn-issues
description: Sort the registered repo's active lessons into stopped, checkable, removal, transfer or stays; remove stopped lines, prepare transfers for operator approval, file checkable ones through seed-issue, print seed lines for removal ones. Operator-invoked only.
---

Re-read this file and its references only after compaction; never re-read an unchanged file already read in this thread.

# Learn issues

Needs the installed `akrogon` command. Runs only when the operator starts it: no lifecycle phase, chart, map, handoff, `akrogon pull` or commit.

## Scope

`akrogon config` names the target. `repo: none`: report the checkout as unregistered and stop. Otherwise the target is `learnings/LESSONS.md` under the registered root `repos.<repo>`, never a worktree copy, and its `checks` and `merge_checks` are the blocking checks. Inspect and edit only active lesson lines and the evidence that sorts them.

## Sort

Per active line: read its history file for the failure and its mechanism (read recorded check or verify log paths with `akrogon log <path>`), trace that mechanism through current code and checks, then pick one outcome.

- **Stopped**: the mechanism is stopped everywhere it can recur, by one of the [lesson rule](lesson-rule.md)'s Retire exits: it was removed, a reader or writer refuses it loudly at the point of use before the lesson's harmful effect, or command code, an `akrogon phase` guard or a blocking check runs on the relevant path and covers it. An uncalled guard, one fixed or deleted site with the pattern reachable elsewhere, or a failure after the harm is not stopped.
- **Checkable**: a command could detect the mechanism as a fixed pattern (banned call, schema shape, path rule, required state before a step), and the mechanism is still reachable and not stopped.
- **Removal**: the mechanism is a check, gate or stop that refused valid work, and it is still reachable.
- **Transfer**: a judgment lesson whose case is reached by one live review step in this repo or by an installed akrogon step: a plan-issue or check-issue step, or a standing-design line those apply, reached on the leaf path where the case happened, with the step's file named and its covering sentence quoted in the sort output. A judgment lesson whose step is not reached stays and names the repo or install where it would live.
- **Stays**: default; judgment calls with no qualifying step, unproved coverage, missing evidence.

## Apply

Print the list grouped by outcome with file:line evidence per line, then act without asking:

- Stopped: delete the line; append `Applied <YYYY-MM-DD> by <file:line or commit>: <what stops it>` to its history file, case untouched.
- Transfer: `realpath` the step's file. Inside the registered repo, add the lesson as one instruction at that step, delete the line and append `Transferred <YYYY-MM-DD> to <file:line>, approved by <who>` to its history file. Outside it, nothing is added at the installed step: when it already states the lesson's rule, delete the line and append `Transferred <YYYY-MM-DD> to <installed akrogon file> § <section> "<line's opening words>" at <citation>, approved by <who>` to its history file, `<citation>` being `release <sha>` when the file resolves under `<akrogon home>/releases/<sha>/` (akrogon home is `$AKROGON_HOME`, else `~/.akrogon`) else `HEAD <sha>` of that akrogon checkout; when it contradicts or only partly covers the lesson, propose the rewritten line in the same diff and append `<YYYY-MM-DD>: rewritten against <installed citation>, approved by <who>: <reason>` to its history file, the rewritten line counted in `<n> stay`. Every history append leaves the case untouched and `<who>` is the registered checkout's `git config user.name`. A transfer or a rewrite completes only when the operator approves the diff; a decline is reverted and the line stays.
- Checkable: unless its history file already links a report, run `/seed-issue` naming the lesson and the reachable case, never the fix, with its final two lines kept in this pass's output and the pass continuing; append the created or found report URL to its history file, case untouched. The line stays.
- Removal: print one runnable `/seed-issue` line naming the check to remove and the valid work it refused; the operator decides whether to run it. File nothing.

Leave all edits uncommitted; the diff is the operator's review.

## Printed footer

End every pass with this, printed, not saved:

```text
Last operation: removed <n> stopped lines, prepared <n> transfers, filed <n> checkable reports, printed <n> removal seed lines, <n> stay
Next: none, awaiting operator review of the uncommitted diff
```
