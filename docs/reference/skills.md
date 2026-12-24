# Skills

A skill is a set of instructions an agent follows for one kind of job. Each one lives in its own folder under `skills/` with a `SKILL.md` file.

There are two kinds:

- **Skills you start yourself.** You type them in an agent session, for example `/chart-issues` or `/seed-issue`.
- **Skills the `akrogon` command starts.** When a leaf moves to a new phase, the command sends a prompt to a seat's pane. Seat A and seat B (slot A and slot B in the guide) are the execution seats. They plan, build, review and repair leaves. When a config names a `slots.c` recipe, a third execution seat, slot C (the attacker), also runs in a leaf's first review. When a config names a `slots.d` recipe, a fourth execution seat, slot D, runs one whole-issue `harden` visit before an issue's last leaf lands. You do not type these skills during normal work.

Chart consultants are different from seats A, B, C and D. A consultant is an hc terminal (B, C, D and so on), started by the door as its child or supplied by the operator, that chart-issues asks for an independent view while it plans a chart. Consultants help decide what to build. Execution seats do the leaf work after handoff.

[`skills/lesson-rule.md`](../../skills/lesson-rule.md), [`skills/lifecycle-rules.md`](../../skills/lifecycle-rules.md) and [`skills/chart-check.md`](../../skills/chart-check.md) are shared rule files, not skills you run. Every skill follows `lesson-rule.md` when it writes a lesson into `learnings/`. `plan-issue`, `implement-issue`, `check-issue` and the chart door read `lifecycle-rules.md` for shared lifecycle rules. `chart-issues` and `revisit-issues` read `chart-check.md` for the shared chart check.

## chart-issues

- **Result:** charts of open questions (forks) turned into settled leaf contracts in a registered repository. One signposts round opens the session and sets its direction (unless the session's only note is proven false and the chart closes at opening; see [A charting session](../guide/04-a-charting-session.md#opening-a-session)), then three Charting modes (No autopilot, Semi-autopilot and Full autopilot) set who answers the signposts and the forks. Two Build routes decide who builds the settled work: the Lifecycle route hands contracts to fresh execution seats, while the Direct route (offered only under No autopilot) lets the chart door build a small, settled change itself in a worktree as seat A of a real leaf, with consultant B reviewing as seat B and the command landing it like any leaf.
- **When to use:** you have notes, reports or seeds and need to decide what to build before any code is written.
- **Who starts it:** you. It is operator-invoked only. It asks you questions in chat. Semi-autopilot and Full autopilot run only when you switch them on in words.
- **Source:** [`skills/chart-issues/SKILL.md`](../../skills/chart-issues/SKILL.md)

## draw-issues

- **Result:** one dated HTML page that pictures a chart's planned system, rechecked with the door's consultants first.
- **When to use:** inside a chart door, on the operator's request, with an open chart.
- **Who starts it:** you. It is operator-invoked only, inside a chart door.
- **Source:** [`skills/draw-issues/SKILL.md`](../../skills/draw-issues/SKILL.md)

## revisit-issues

- **Result:** a plain-word report on one chart after time away, judging what landed and what still holds, plus every unanswered fork of that chart (researched ones in full) and every live operator-owned owed step and pending needs row in the repo printed in full, grouped by chart, ended charts too; with no chart picked, that owed list prints first and the chart-selection prompt follows. Settled items get one line each and the settled list ends with one offer to record them. Every item has a unique report-wide number. Later or unresearched forks and one-line entries are for reference only. For items that take replies, use `<number> <code or word>` (a step whose done check your reply satisfies moves to the chart's done list, a deferred step stays open with your dated words under it, a needs status is written to its original with no value unless the row needs a grant or approval or a needed file cannot be written (then the row stays unchanged everywhere and the report says where the reply must go), and the settle offer records only the listed steps). It writes nothing until you reply (`yes` closes a chart the check finds not needed any more, `continue` or a numbered answer to the current fork hands back to `chart-issues` keeping its signposts, and unrecognized replies leave records untouched). Replies are never written to a file another live terminal holds; the one exception is a handed-off or closed chart where `hc` answers for this terminal and reports the holder tab `not_found`, where only dated lines, settled-step retirements, a `- none` in an emptied field and a missing done-list heading can be written, and the report says the holder is gone. See [Coming back to a chart](../guide/04-a-charting-session.md#coming-back-to-a-chart).
- **When to use:** you are returning to a chart after time away and want to see where it stands before changing anything.
- **Who starts it:** you. It is operator-invoked only.
- **Source:** [`skills/revisit-issues/SKILL.md`](../../skills/revisit-issues/SKILL.md)

## plan-issue

- **Result:** the leaf's `plan.md` and any planned criterion tests. Planning is a test step whose short `plan.md` holds gap decisions, each criterion's proof form, non-test criteria, read-first paths and the red run (no implementation steps).
- **When to use:** a leaf is in `plan.synthesis`.
- **Who starts it:** the command, dispatching seat A for `plan.synthesis`.
- **Source:** [`skills/plan-issue/SKILL.md`](../../skills/plan-issue/SKILL.md)

## implement-issue

- **Result:** code in the leaf worktree fulfilling the brief, design and plan, or repairs for review findings. Seat A builds the leaf itself in a fresh session, with read-only helpers only. Before the last `akrogon verify`, A has the docs checked in a separate step, corrects false claims and adds missing entries about what changed. The report names any pages the design leaves to another leaf or step.
- **When to use:** a leaf is in `implement` or `check.fix`. You can also run it yourself without a leaf for a standalone task in the current checkout.
- **Who starts it:** the command, dispatching seat A. The chart door also starts it for a Direct-route chart.
- **Source:** [`skills/implement-issue/SKILL.md`](../../skills/implement-issue/SKILL.md)

## check-issue

- **Result:** a review file per reviewer with Fix and Nit findings, the terms used to search the docs and a verdict. In Lifecycle `check.repair`, B repairs most Fixes itself, checking each finding of the slot C attacker's `review-C.md`, Fix or Nit, on the code first.
- **When to use:** any leaf in `check.review`, or a Lifecycle leaf in `check.repair`.
- **Who starts it:** for Lifecycle leaves, the command dispatches B for initial review (without reading or waiting for `review-C.md`; a configured slot C attacks the same head beside it), and B for `check.repair` and later reviews. For Direct leaves, the chart door sends every review to B and handles `check.repair` as A.
- **Source:** [`skills/check-issue/SKILL.md`](../../skills/check-issue/SKILL.md)

## attack-issue

- **Result:** `review-C.md` with only confirmed defects that could hurt a normal user, each Fix or Nit under the one reviewer Fix rule, and a verdict. Slot C never repairs.
- **When to use:** a Lifecycle leaf in its first `check.review` visit when a `slots.c` recipe resolves for it.
- **Who starts it:** the command, dispatching slot C beside B in the same pass on the same head. A C that cannot finish is dropped and the leaf goes on with B's verdict.
- **Source:** [`skills/attack-issue/SKILL.md`](../../skills/attack-issue/SKILL.md)

## harden-issue

- **Result:** fix commits (one per proven serious fault) and `harden-D.md` in the leaf folder, or `harden-D.md` reporting nothing found, ending with `akrogon phase <slug> merge --slot D`. Fixes only serious faults (lost work, wrong result, leaked secret, wasted money or stuck run) after making each happen first; writes smaller faults down and opens no new issue.
- **When to use:** the last unmerged Lifecycle leaf of an issue when a `slots.d` recipe resolves and no leaf of that issue has had `harden` yet.
- **Who starts it:** the command, from the merge turn, once per issue. Never started manually (`akrogon seat` refuses D). D can report partial work and keep proven fixes. If Akrogon drops D, the leaf lands as reviewed.
- **Source:** [`skills/harden-issue/SKILL.md`](../../skills/harden-issue/SKILL.md)

## merge-issue

- **Result:** the reference for the command-owned merge phase: the merge turn's batch and rebase, entering `harden` once per issue before its last leaf lands when `slots.d` resolves, the `akrogon land` run that verifies, gates and pushes, each `merge_exit` into `check.repair` or `failed` (stripping slot D's commits once and retrying in `merge` on `red`, `gate` or `conflict`), and the operator's slot-less `akrogon phase <slug> merged`. Merge holds no seat, so no prompt names this skill.
- **When to use:** to understand or intervene in a leaf's merge: a held batch, a merge exit the repair seat reported, or a `failed` merge leaf's recovery.
- **Who starts it:** nobody. It documents what the command runs.
- **Source:** [`skills/merge-issue/SKILL.md`](../../skills/merge-issue/SKILL.md)

## seed-issue

- **Result:** files an observation as unverified intake or adds your stated decision to an open report. If you name an open report for the edit, the skill uses that report's repository. For filing, it uses `issues_repo` in the root `akrogon.yaml`, or the GitHub `origin` if that file is absent. When the failure names a path that belongs to akrogon, it files in akrogon's own issue destination.
- **When to use:** you saw something wrong and want it filed for later charting. It needs only an authenticated `gh`, with no install, registration or leaf.
- **Who starts it:** you. It is also started by a seat writing a checkable lesson or a lesson about a check that refused valid work (following the lesson rule), a lifecycle seat filing a red it judged to be on the base, the charting agent for a separate defect it finds, and `learn-issues`.
- **Source:** [`skills/seed-issue/SKILL.md`](../../skills/seed-issue/SKILL.md)

## broadcast-issue

- **Result:** one plain-language Discord update for a completed standalone issue or epic, sent to the targets in `broadcast.discord.webhook_env`.
- **When to use:** right after `issue complete` or `epic complete`.
- **Who starts it:** the command, prompting the merged leaf's seat B.
- **Source:** [`skills/broadcast-issue/SKILL.md`](../../skills/broadcast-issue/SKILL.md)

## init-akrogon

- **Result:** a proposed lifecycle configuration for a repository (checks, merge checks, grounding index and more), and an optional test toolkit, then the repository initialized through the `akrogon` command.
- **When to use:** you are setting up a repository for akrogon, or reviewing its setup again.
- **Who starts it:** you. It runs outside any leaf.
- **Source:** [`skills/init-akrogon/SKILL.md`](../../skills/init-akrogon/SKILL.md)

## watch-issues

- **Result:** a timer terminal that checks every open leaf of one repo every 20 minutes through your agent. It moves waiting leaves on, recovers some failures, steers looping seats once and notifies you when a leaf needs you.
- **When to use:** you are stepping away and want open leaves to keep moving.
- **Who starts it:** you. It works in claude, codex, pi and agy. Use `watch-issues stop` to end it. It also ends on agent exit, terminal reuse, or a reset the harness shows. A compaction summary before a tick keeps it running. Stated limits: a prompt typed into the watcher terminal when a tick is due can receive the tick (claude/agy check inside that turn; codex drops the prompt's task); a shell-launched agent exiting right as a tick goes out can leave the tick in the shell, with or without a held draft. See the reset and held-draft limits in [While you are away](../guide/11-while-you-are-away.md#stop-the-watch).
- **Source:** [`skills/watch-issues/SKILL.md`](../../skills/watch-issues/SKILL.md)

## learn-issues

- **Result:** each active lesson in `learnings/LESSONS.md` sorted as stopped, checkable, removal, transfer or stays. Stopped lines are removed, transfers are prepared for your approval, and checkable ones are filed through `/seed-issue`, with the report URL added to the lesson's history file. A removal is a check that refused valid work, and it gets a printed `/seed-issue` line naming that check for removal. All edits stay uncommitted for you to review.
- **When to use:** the lesson list has grown and you want to clear what no longer applies.
- **Who starts it:** you. It is operator-invoked only.
- **Source:** [`skills/learn-issues/SKILL.md`](../../skills/learn-issues/SKILL.md)

## mine-issues

- **Result:** extraction files of post material (hard data, how each thing was solved and why) covering work since the last extraction or any window you name, written for a separate writing agent with the client's identity removed. It never writes posts.
- **When to use:** you want source material for posts from completed work, or before pruning old records.
- **Who starts it:** you. It is operator-invoked only.
- **Source:** [`skills/mine-issues/SKILL.md`](../../skills/mine-issues/SKILL.md)

## prune-issues

- **Result:** a dry run of `akrogon prune` showing records newer than the last `/mine-issues` extraction and active lessons whose history points into the cut, then one question: waive `/mine-issues` and `/learn-issues`, and the cut is applied, or run them first, and it stops until you start `/prune-issues` again.
- **When to use:** old closed issues, ended charts or old ledger rows are ready to cut.
- **Who starts it:** you. It is operator-invoked only.
- **Source:** [`skills/prune-issues/SKILL.md`](../../skills/prune-issues/SKILL.md)
