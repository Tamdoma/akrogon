# Design: prune-records

## Binding decisions, verbatim

From forks/cut-rule.md `## Taken` (A's pick under Semi-autopilot, 2026-12-05):

1. State decides first: never cut an open, parked or held owner, a merged leaf with a pending broadcast, a closed owner named in any open or parked leaf's `blocked-by`, `issues/chart/sources/`, or a chart whose last marker is not an end marker or whose leaves are still open or parked.
2. Then time: everything else goes once 60 days have passed since its close time (the `to: merged` row in `log.jsonl`, or the chart's last end marker line), never mtime or last commit. 60 days is the operator's own number (5b, "let's say two months").
3. A cut leaf's slug stays reserved: name reservation also reads `log.jsonl` merged rows, so a reused slug never inherits old rows (C).
4. The cut also drops untracked ledger rows of leaves it cut, keeping rows of retained leaves and of the repo itself.
5. Runs as `akrogon prune <repo>`: prints what it would delete (dry run) by default, deletes and commits through the record path with `--apply`. Running it in a repo is the opt-in (6a); no config key, `repoSchema` is strict (B).
6. A thin operator skill `prune-issues` runs the dry run, shows records newer than the last `/mine-issues` extraction and lessons whose history points into the cut, asks the operator to run or waive mining, then applies (D). The operator asked for a skill.
7. `~/.akrogon`: no separate sweep. New scratch lives under the leaf temp that reconcile already removes by owner; the dry run lists state-home folders no leaf owns. The existing 41 `scratch-*` folders are removed once with the operator's N7 approval, each checked first for a running process inside (`/proc/*/cwd`) and for symlinks pointing into a live worktree (C).

From forks/growth-stop.md `## Taken` item 4: already-tracked files outside the allowlist leave the index once per repo on main (`git rm --cached`); this leaf's `--apply` performs it. From forks/evidence-at-close.md: chart `direct/` captures are deleted by the periodic cut once the chart's last marker is an end marker.

Correction 2026-12-05 (A, from final checks B3, B6, C5, C6, D F4), verbatim: (a) dependency readers, not pins, keep cut slugs working: `unmergedDeps`, the merge wake set and the unpark check treat a slug with a `to: merged` row in `log.jsonl` as merged, as name reservation does; the `blocked-by` pin in item 1 is dropped as redundant. Owner (issue or epic) names of cut owners become reusable: rows are keyed by leaf slug, so reuse inherits nothing. (b) `Held` is not an end marker for the cut; only `Handed off` and `Closed` charts are cut, and only their `direct/` non-text files go at any age. (c) `--apply` refuses unless dispatch is paused (`appendTiming` has no lock). (d) Ledger trim covers `timings.jsonl`, `timings-kill.jsonl`, `merge-attempts.jsonl`: rows of cut leaves, and completed repo-level (`checkout`) rows older than 60 days; `verify-runs.jsonl` is not trimmed (its rows back main-red coverage, 3.5 MiB in framework).

Correction 2026-12-05 #2 (A, from leaf reviews B P1-P8, C, D F3-F5): (a) a chart is cut 60 days after its `Handed off` or `Closed` marker regardless of its leaves: no code links a chart to its leaves, and each leaf design is self-contained (shapes `## Leaf files`) (B,C). (b) `--apply` refuses unless dispatch is paused and no run, tab or batch of the repo is live (B,C); D holds a shared lock between trim and appenders instead. (c) The untrack push fetches first and refuses unless the local default branch equals the remote tip (B). (d) The mining cursor is the end of the newest materials file without a `part` mark; with none, every candidate shows as unmined (B,D). (e) Ledger trim: leaf rows whose slug has no folder left in open, parked or closed; `checkout` rows paired by `run` whose end is 60 days old; `merge-attempts.jsonl` rows only when the holder and every member are gone; each file replaced by rename (B,C). (f) The dry run prints one line per owner or chart with file count and bytes, the full path list on request (B). (g) Merged-slug reads cover `status` dependency labels too (D), and `akrogon direct` still reruns an existing folder of its own slug (C). (h) State-home ownership is asserted for `worktrees/<repo>/*` only; `scratch-*` folders are listed with owner unknown, flagged when a process has its cwd inside (B).

From forks/growth-stop.md correction 2026-12-05: the untrack commit is pushed with plain `git push` while dispatch is paused, not through `akrogon sync`.

Door reading (A): owners have no held state; `Held` applies to charts only. The one-time delete of the 41 existing folders is an operator step, not this leaf: the command only reports.

Rejected: size cap valve; hard mining pin; ordering after close-drops-evidence for shared files (only real dependencies order work); listing code that names cut paths (B, scope). Dissent kept below.

## Held disagreements

- not a decision, the decision stands: D (leaf-review-D.md F4) holds a shared lock between the trim and every ledger appender, proven by a concurrent append. Consequence: a check started by hand between the refusal check and the rename can lose its row. State: A's pick, not raised to the operator.

- not a decision, the decision stands: B and C (map-rebuttal-B.md item 4, map-rebuttal-C.md item 4) hold a hard refusal for records newer than the last mining run. Consequence: a cut applied after a waive loses unmined material. State: A's pick, not raised to the operator.
- not a decision, the decision stands: C (map-rebuttal-C.md item 3) holds a per-repo size valve. Consequence: a sprint can fill `issues/` inside 60 days. State: A's pick.

~/.akrogon/current/skills/chart-issues/assets/standing-design.md: own tests at the real boundary (real git and real files in a fixture repo and a temporary state home). 60 days has a named source (signpost 5b, operator's words). No test keeps a hand-copied allowlist; tests read record-allowlist's export. The skill's run-or-waive step is the operator's choice, read by the reviewing seat, never tested by wording.

## Leaf architecture

- Owned: new `src/prune.ts` (or the plan's name), its command-table entry and usage text; merged-slug reads from `log.jsonl` in name reservation (`src/direct.ts`, kept separate from the folder-based `hasLeafFolder` so a rerun of its own folder passes), `unmergedDeps` (`src/turn.ts`), the merge wake set (`src/next.ts`), the unpark check (`src/park.ts`) and `status` dependency labels (`src/status.ts`); the chart-issues handoff slug rule line (`skills/chart-issues/SKILL.md` Direct route step 1, "open or closed leaf"); new `skills/prune-issues/SKILL.md` and its row in `skills/AREA.md`; `docs/reference/commands.md` row.
- Reuses record-allowlist's exported definition (blocked-by: record-allowlist). Reuses `src/log.ts` for close times and merged slugs, the broadcast-pending read used by `src/status.ts`, and `src/sync.ts` for the record commit. Open for the plan: whether `sync`'s commit function can be called with a fixed message or needs its own call.
- Ledger readers that must still parse after the trim: `src/timing.ts`, `src/timing-report.ts`, `src/next.ts` `wakeRows`. `verify-runs.jsonl` is untouched. The refusal reuses the paused state the `pause` command writes and the live-run checks reconcile and park already use (`runs/locks`, leaf tabs, batches). Each ledger is replaced by rename so `wakeRows` sees a new inode (`src/timing.ts`).
- Owner records: a closed owner is deleted only when every leaf under it is past the window and unpinned. Open for the plan: epic owners whose child issues closed at different times.
- Excluded: deleting anything under the state home (report only), history rewrite (operator step), chart-end hooks.
