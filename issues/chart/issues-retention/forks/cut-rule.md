# Periodic cut: what stays, what goes, who runs it

## Question

What decides keep vs drop for a closed record without an arbitrary fixed date (4a note), with about two months of agent look-back (5b, 7a), and how is the cut run (6a)?

### Carries

Signposts 4a, 5b, 6a, 7a. Map K4, K6; rebuttals.

## Findings

See map-merged K4, K6 and rebuttals. Readers of closed folders: `unmergedDeps` (`src/turn.ts:26-34`), `twinConflict` (`src/turn.ts:14-24`), slug reservation (`src/state.ts:228-242`, `src/direct.ts:38,79-82`), unpark (`src/park.ts:49-63`). Close time: `to: merged` row in `log.jsonl` (`src/log.ts:12,51`) or chart end marker. Mining window starts at the newest materials file (`skills/mine-issues/SKILL.md:16`) (B). Reconcile checks hc panes and state, not other OS processes or cross-dir symlinks (C).

## Taken

A's pick (Semi-autopilot), 2026-12-05:

1. State decides first: never cut an open, parked or held owner, a merged leaf with a pending broadcast, a closed owner named in any open or parked leaf's `blocked-by`, `issues/chart/sources/`, or a chart whose last marker is not an end marker or whose leaves are still open or parked.
2. Then time: everything else goes once 60 days have passed since its close time (the `to: merged` row in `log.jsonl`, or the chart's last end marker line), never mtime or last commit. 60 days is the operator's own number (5b, "let's say two months").
3. A cut leaf's slug stays reserved: name reservation also reads `log.jsonl` merged rows, so a reused slug never inherits old rows (C).
4. The cut also drops untracked ledger rows of leaves it cut, keeping rows of retained leaves and of the repo itself.
5. Runs as `akrogon prune <repo>`: prints what it would delete (dry run) by default, deletes and commits through the record path with `--apply`. Running it in a repo is the opt-in (6a); no config key, `repoSchema` is strict (B).
6. A thin operator skill `prune-issues` runs the dry run, shows records newer than the last `/mine-issues` extraction and lessons whose history points into the cut, asks the operator to run or waive mining, then applies (D). The operator asked for a skill.
7. `~/.akrogon`: no separate sweep. New scratch lives under the leaf temp that reconcile already removes by owner; the dry run lists state-home folders no leaf owns. The existing 41 `scratch-*` folders are removed once with the operator's N7 approval, each checked first for a running process inside (`/proc/*/cwd`) and for symlinks pointing into a live worktree (C).

Rejected: size cap valve (C): a number with no named source, operator rejected arbitrary limits. Mining pin as a hard refusal (B,C): a stale cursor would protect everything forever (D); the skill asks instead. Dissent: B and C hold the mining pin; C holds the size valve.

Correction 2026-12-05 (A, from final checks B3, B6, C5, C6, D F4): (a) dependency readers, not pins, keep cut slugs working: `unmergedDeps`, the merge wake set and the unpark check treat a slug with a `to: merged` row in `log.jsonl` as merged, as name reservation does; the `blocked-by` pin in item 1 is dropped as redundant. Owner (issue or epic) names of cut owners become reusable: rows are keyed by leaf slug, so reuse inherits nothing. (b) `Held` is not an end marker for the cut; only `Handed off` and `Closed` charts are cut, and only their `direct/` non-text files go at any age. (c) `--apply` refuses unless dispatch is paused (`appendTiming` has no lock). (d) Ledger trim covers `timings.jsonl`, `timings-kill.jsonl`, `merge-attempts.jsonl`: rows of cut leaves, and completed repo-level (`checkout`) rows older than 60 days; `verify-runs.jsonl` is not trimmed (its rows back main-red coverage, 3.5 MiB in framework).

Correction 2026-12-05 #2 (A, from leaf reviews B P1-P8, C, D F3-F5): (a) a chart is cut 60 days after its `Handed off` or `Closed` marker regardless of its leaves: no code links a chart to its leaves, and each leaf design is self-contained (shapes `## Leaf files`) (B,C). (b) `--apply` refuses unless dispatch is paused and no run, tab or batch of the repo is live (B,C); D holds a shared lock between trim and appenders instead. (c) The untrack push fetches first and refuses unless the local default branch equals the remote tip (B). (d) The mining cursor is the end of the newest materials file without a `part` mark; with none, every candidate shows as unmined (B,D). (e) Ledger trim: leaf rows whose slug has no folder left in open, parked or closed; `checkout` rows paired by `run` whose end is 60 days old; `merge-attempts.jsonl` rows only when the holder and every member are gone; each file replaced by rename (B,C). (f) The dry run prints one line per owner or chart with file count and bytes, the full path list on request (B). (g) Merged-slug reads cover `status` dependency labels too (D), and `akrogon direct` still reruns an existing folder of its own slug (C). (h) State-home ownership is asserted for `worktrees/<repo>/*` only; `scratch-*` folders are listed with owner unknown, flagged when a process has its cwd inside (B).
