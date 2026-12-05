# Brief: prune-records

## What

A new command `akrogon prune <repo>` and an operator skill `prune-issues`. Without `--apply` the command prints, one line per owner, chart or ledger with file count and bytes (full path list on request), what it would delete, untrack or trim, and changes nothing. With `--apply` it refuses unless dispatch is paused and no run, tab or batch of the repo is live, then:

- adopts the record allowlist in the repo: writes the `.gitignore` block from record-allowlist's definition and removes from the index every tracked file under `issues/` the allowlist does not name (files stay on disk); it fetches first, refuses unless the local default branch equals the remote tip, commits and pushes with plain `git push`, not through `akrogon sync`;
- deletes the non-text files under `direct/` of every chart whose last marker is `Handed off` or `Closed`, at any age;
- deletes each closed owner whose newest `to: merged` row in `issues/log.jsonl` is 60 days or more old, unless a leaf under it has a pending broadcast, and each chart whose last marker is `Handed off` or `Closed` and dated 60 days or more ago; `Held` charts and `issues/chart/sources/` are never cut; file times and commits are never read;
- trims `timings.jsonl` and `timings-kill.jsonl` to rows whose slug still has a folder in open, parked or closed plus `checkout` rows whose run ended less than 60 days ago (paired by `run`), and `merge-attempts.jsonl` to rows whose holder or a member still has a folder; each file is replaced by rename; `verify-runs.jsonl` is not trimmed;
- commits the deletions on the default branch through the existing record path.

Both modes list `~/.akrogon/worktrees/<repo>/*` folders no open, parked or batched leaf owns, and every `~/.akrogon/scratch-*` folder as owner unknown, flagged when a process has its cwd inside; nothing under the state home is deleted. A cut slug keeps working where a closed folder counted: name reservation (`akrogon direct` and the chart-issues handoff slug check), `blocked-by` resolution, the merge wake set, the unpark check and `status` dependency labels treat a slug with a `to: merged` row in `log.jsonl` as merged; `akrogon direct` still reruns an existing folder of its own slug. Owner names of cut owners become reusable. The `prune-issues` skill runs the dry run, shows records newer than the end of the newest `~/.akrogon/materials/<repo>/` file without a `part` mark (all records when none) and lessons whose history names a path in the cut, asks the operator to run or waive `/mine-issues` and `/learn-issues`, then runs `--apply`. (A,B,C,D)

## Why

The operator wants a periodic cut that keeps about two months of records agents can read, decided by what each record is and whether work still needs it, not by an age rule alone (signposts 4a, 5b, 7a). Closed folders feed `blocked-by`, name reservation, merge waking, unpark and status, so a blind delete would stall work.

## Done-criteria

1. In a fixture repo, `akrogon prune <repo>` without `--apply` prints one line per affected owner, chart and ledger with counts and bytes and leaves the working tree, index and ledgers byte-identical (own test).
2. `akrogon prune <repo> --apply` exits non-zero and changes nothing when dispatch is not paused, and again when paused with a live run lock in the repo (own test).
3. With `--apply` while paused and idle, on a fixture holding: a closed owner merged 61 days ago, one merged 59 days ago, one merged 61 days ago with a pending broadcast, a closed owner whose files have today's mtime but whose `to: merged` row is 61 days old, a `Closed` chart 61 days old with `direct/` files, a `Held` chart 61 days old with `direct/` files, a `Handed off` chart 10 days old with a `direct/` PNG and a `direct/report.md`, and `issues/chart/sources/`: exactly the first owner, the fourth owner and the `Closed` chart are deleted, the 10-day chart loses its PNG and keeps its `report.md`, everything else stays (own test).
4. After that apply: `akrogon direct` with a deleted leaf's slug is refused naming the merged slug, while rerunning `akrogon direct` for an existing direct folder of its own slug still works; an open leaf whose `blocked-by` names a deleted leaf is not reported `missing` by dispatch or by `akrogon status --json`; unparking a leaf blocked by a deleted leaf is not refused for that dependency (own tests).
5. With `--apply` on a fixture repo whose `.gitignore` lacks the block and whose index tracks a `plan.md` and an `issues/timings.jsonl`: the block is present once, both files are untracked and still on disk, and the bare fixture remote's default branch holds that commit; with the remote one commit ahead, `--apply` refuses and leaves the repo unchanged (own test, real git).
6. After apply, the three trimmed ledgers hold exactly the rows the rule keeps, `verify-runs.jsonl` is byte-identical, and the existing readers parse all four (own test).
7. The state-home report lists a fixture worktree no leaf owns, does not list one an open leaf owns, lists a `scratch-*` folder as owner unknown and flags it when a process has its cwd inside; nothing under the state home is deleted (own test with a temporary state home).
8. `skills/prune-issues/SKILL.md` runs the dry run, shows unmined records and lessons pointing into the cut, asks run or waive, and applies only after the operator's answer (reviewing seat reads the skill).
