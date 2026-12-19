---
name: prune-issues
description: Cut the registered repo's old records with akrogon prune. Runs the dry run, shows the records newer than the last /mine-issues extraction and the lessons whose history points into the cut, asks the operator to run or waive /mine-issues and /learn-issues, then applies. Operator-invoked only.
---

Re-read this file after compaction; never re-read an unchanged file already read in this thread.

# Prune issues

Needs the installed `akrogon` command. Runs only when the operator starts it.

`akrogon config` names the target. `repo: none`: report the checkout as unregistered and stop. Otherwise the target is the registered repository the config names, and every path below is under its registered root or the state home (`$AKROGON_HOME` when set, else `~/.akrogon`), never a worktree copy.

## Dry run

Run `akrogon prune <repo>` and show its output. The lines name what `--apply` would delete, untrack or trim: closed owners and charts past the window, end-marked chart `direct/` captures, the ledger trims and the adoption untracks, plus the state-home report, which deletes nothing. Use `--paths` when the operator asks which files.

A chart prune leaves alone is left untouched in both the dry run and `--apply` (no whole cut and no `direct/` capture trim), like an un-ended chart, when it holds a live `## Waiting steps` or live `## Pending steps` bullet, when `forks/signposts.md` `## Needs` holds a `pending` or `late` row, when its last end line is Held, or when its end date is missing, unclear or impossible, or in the future. The root `issues/chart/CHART.md` is never cut. Plain `akrogon status` names only charts with live `## Waiting steps` bullets on the repo's `waiting steps:` line, so a chart prune leaves alone only for a Pending bullet, a needs row, a hold or a missing, unclear or future end date is not named there, while such a chart that also holds a live `## Waiting steps` bullet is named.

## What the cut would lose

Two warnings print before the question, each with its evidence.

Unmined records. The mining cursor is the end timestamp parsed out of the newest file name in `<state home>/materials/<repo>/` that has no `part` mark (`<start>_to_<YYYY-MM-DD>_<HHMM>_<topics>.md`, the end in local time); when no such file exists, every record is unmined. List each owner, chart and ledger row the dry run's `--apply` would cut whose close time (the newest `to: merged` row of the leaf's slug in `issues/log.jsonl`, or the chart's last end-marker date) is newer than the cursor, naming the cursor file or `no extraction yet`.

Lessons pointing into the cut. For each active line in `learnings/LESSONS.md`, read its history file and list every one whose text names a path inside an owner or chart the dry run would delete, with the lesson line and the path.

## Ask, then apply

Ask the operator one question: run `/mine-issues` and `/learn-issues` first, or waive both. `run` means the operator runs them (or already did) and prune stops here, telling the operator to start prune again after; `waive` records that the unmined material and the pointed lessons are let go.

Only after the operator's answer: pause dispatch if the operator has not already (`akrogon pause` in the registered checkout), run `akrogon prune <repo> --apply`, show what it did, and unpause only when the operator says so. A refusal (a live run, tab or batch, or the remote ahead) is shown as-is; nothing is forced, killed or cleaned to make it pass.

## Printed footer

End every pass with this, printed, not saved:

```text
Last operation: <dry run shown, the answer taken, and the apply result or the refusal>
Next: none, awaiting the operator
```
