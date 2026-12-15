# Report: docs-current

Head 8c9a9b22ff356eb8ddcb8b52730b224a1cd7efff, three commits on d7be566b6798b62db552b305cdbd410cbd0ca1d7. Diff touches docs/ and the three AREA.md files only:

```
 docs/README.md                         |  4 ++-
 docs/guide/01-install.md               |  4 +--
 docs/guide/02-set-up-a-repo.md         |  6 ++---
 docs/guide/03-your-three-tabs.md       |  2 +-
 docs/guide/04-a-charting-session.md    | 10 +++++---
 docs/guide/05-signposts.md             |  6 ++---
 docs/guide/06-charting-mode.md         | 19 +++++++-------
 docs/guide/07-build-route.md           | 10 ++++----
 docs/guide/08-hand-off.md              | 10 ++++----
 docs/guide/09-lifecycle.md             | 23 +++++++++--------
 docs/guide/10-merging.md               |  8 +++---
 docs/guide/12-when-work-stops.md       |  4 ++-
 docs/pictures/autopilot-records.svg    |  7 +++---
 docs/pictures/autopilot-waits.svg      | 15 ++++++------
 docs/pictures/direct-route.svg         |  9 ++++---
 docs/pictures/hand-off-review.svg      |  2 +-
 docs/pictures/issue-complete.svg       |  7 ++++--
 docs/pictures/journey.svg              |  2 +-
 docs/pictures/lifecycle-phases.svg     |  4 +--
 docs/pictures/merge-landing.svg        |  4 +--
 docs/pictures/mode-full-autopilot.svg  |  2 +-
 docs/pictures/mode-semi-autopilot.svg  |  2 +-
 docs/pictures/next-chart.svg           | 13 +++++-----
 docs/pictures/opening-a-session.svg    | 45 ++++++++++++++++++----------------
 docs/pictures/routes-at-a-glance.svg   |  6 ++---
 docs/pictures/slot-a-and-b.svg         |  6 ++---
 docs/pictures/slot-b-review.svg        |  2 +-
 docs/pictures/watching-progress.svg    |  6 ++---
 docs/pictures/why-a-task-waits.svg     |  6 ++---
 docs/reference-index.md                |  2 +-
 docs/reference/checks.md               |  6 ++---
 docs/reference/commands.md             | 10 ++++----
 docs/reference/config.md               |  6 ++---
 docs/reference/files.md                | 11 +++++----
 docs/reference/limits.md               |  8 +++---
 docs/reference/releases-and-updates.md |  6 ++---
 docs/reference/roll-back-a-release.md  |  6 ++---
 docs/reference/skills.md               | 22 ++++++++++++++---
 docs/reference/state-and-phases.md     | 41 ++++++++++++++++---------------
 skills/AREA.md                         |  6 ++++-
 src/AREA.md                            | 14 +++++------
 tests/AREA.md                          | 12 ++++-----
 42 files changed, 217 insertions(+), 177 deletions(-)
```

## Writer (paid-activity record)

One agy session, gemini-4-neon high, terminal t6dq, started 09:49Z with `akrogon seat --slot E` from the worktree, finished 10:02Z. One start, no second. It is the writer the operator named, outside grants and run-check as `design.md` states. Its terminal is ended and removed. It ran some doc tests itself. The registered checkout shows no change under docs, src, skills, tests.

Slot A read every changed line beside its source and corrected: the install sentence order (G1), the consultant settings sentence (G5), the closing exception in skills.md (G7), the sweep wording and label (G31), the rollback link sentences (R31), two list joins in tests/AREA.md (A11), and a label that ran out of its box in opening-a-session.svg.

## Items

Per item, each place and its text at the head. A picture's description is repeated in the alt text of the page that embeds it.

- G1 `docs/guide/01-install.md:97`: `install` creates `~/.akrogon/current` when it is missing, then removes stale Akrogon links the release no longer ships (including retired links under `~/.config/herdr-app/mods`).
- G1 `docs/guide/01-install.md:99`: If a destination path already exists and is not an Akrogon link, `install` stops before creating or repointing any command, skill, or service link, and prints one `rm -r -- <path>` line per conflict.
- G1 `docs/guide/01-install.md:99`: With no conflict, `install` creates the links, runs `systemctl --user daemon-reload`, and enables and restarts `akrogon-listener.service`.
- G2 `docs/guide/02-set-up-a-repo.md:29`: Akrogon uses the prefix to name every terminal it starts for that repository in Herdr (such as `cp-csv-export-a` for slot A, `cp-slot-b-t15` for a charting consultant (ending in the charting terminal's address), `cp-watch` for the watcher timer, and `cp-watch-consult` for a watch consultant) and refuses to start work if a repository's prefix is missing or shared with another repository.
- G3 `docs/guide/02-set-up-a-repo.md:66`: - **`issues/config.yaml`**: the repository's settings (`remote`, `default_branch`, `fix_rounds`, optional `setup`, `checks`, `merge_checks`, `merge_covers`, `advisory`, `grounding`, and optional `broadcast` or `slots`).
- G4 `docs/guide/03-your-three-tabs.md:85`: When you ask the charting agent to launch consultants, it opens them inside this tab, in a column to the right of the charting agent.
- G4 `docs/guide/04-a-charting-session.md:39`: It places them inside the charting tab in a column to the right of the charting agent, and restarts them with a clean conversation whenever you enter a new chart and before each check of the task files so earlier work does not bleed in.
- G5 `docs/guide/04-a-charting-session.md:39`: It does not ask for consultant C's tool, which is `pi` unless you name another.
- G6 `docs/guide/04-a-charting-session.md:23`: It also runs `akrogon flaky` and `akrogon status` to show any flaky (intermittent) tests or tasks stopped in `failed` that you might want to bring in, and runs the due check of every waiting step across the repository's charts, showing due steps first.
- G6 `docs/pictures/opening-a-session.svg:52`: waiting-step due checks
- G6 `docs/pictures/opening-a-session.svg:3`: Opening a session in the c- tab: your request with its consultants, the start checks akrogon pull, akrogon flaky, akrogon status and waiting-step due checks, then a first reply that confirms the consultants, the Charting mode and who answers the signposts.
- G7 `docs/guide/04-a-charting-session.md:31`: When a session's only intake is one note, with no operator decision section that counts, and the charting agent proves on the remote default branch that the whole note is false, it can end there with no consultants, signposts, needs sheet, or territory map.
- G7 `docs/guide/04-a-charting-session.md:66`: Once per session, before any code map is drawn (unless a single false note closes at [opening](#opening-a-session)), the charting agent asks one round of **signposts** (your ranked priorities, hard limits, and the order of the session's charts) together with one **needs sheet** listing every API key, approval, or human-only step the session will need.
- G7 `docs/guide/05-signposts.md:7`: They are asked once per session, before any territory map (except when a single false note closes at [opening](04-a-charting-session.md#opening-a-session)).**
- G7 `docs/guide/05-signposts.md:50`: One **needs sheet** travels with the signposts round, asked once per session before the first territory map (except when a single false note closes at [opening](04-a-charting-session.md#opening-a-session)) and covering every chart in the session.
- G7 `docs/reference/skills.md:16`: One signposts round opens the session and sets its direction (unless the session's only note is proven false and the chart closes at opening; see [A charting session](../guide/04-a-charting-session.md#opening-a-session)), then three Charting modes (No autopilot, Semi-autopilot and Full autopilot) set who answers the signposts and the forks.
- G8 `docs/guide/05-signposts.md:116`: One dissenting view prefers 1b: some clients read only the branded PDF, so a CSV-first version sits unused.
- G9 `docs/guide/06-charting-mode.md:94`: Because autopilot makes design picks while you are away, every autopilot chart that hands off work produces written task contracts under `issues/open/` for a fresh **slot A (the builder)** and **slot B (the reviewer)** instead of letting the charting agent edit code straight away.
- G9 `docs/guide/06-charting-mode.md:7`: They are two independent choices, with one firm rule linking them: **the Direct build route is offered only under No autopilot.** Under Semi-autopilot and Full autopilot, every chart that hands off work uses the Lifecycle build route.
- G9 `docs/pictures/mode-semi-autopilot.svg:3`: The Charting modes table with Semi-autopilot highlighted. You answer the signposts once, then the charting agent answers each fork and records it as its own pick with a reason. Every chart that hands off work uses Lifecycle.
- G9 `docs/pictures/mode-full-autopilot.svg:3`: The Charting modes table with Full autopilot highlighted. The charting agent answers the signposts and every fork, may order the handed charts but never drops one, and every chart that hands off work uses Lifecycle.
- G10 `docs/guide/06-charting-mode.md:115`: - **Lost consultants**: Autopilot drops a consultant for the rest of the session and keeps going with the rest, logging the drop, when it stops a second time without both its return file and its finish marker, when it blocks, errors, or exits, or when its start, restart, or a message to it fails.
- G10 `docs/pictures/autopilot-records.svg:42`: Dropped on two missed returns, block, error, or exit,
- G10 `docs/pictures/autopilot-records.svg:43`: or when start, restart, or a send fails; the rest keep going.
- G11 `docs/guide/06-charting-mode.md:106`: - **A refused hand-off or no consultant left**: when a hand-off check refuses the hand-off, or no consultant is left to check the written task files (sends one attention alert).
- G11 `docs/pictures/autopilot-waits.svg:34`: 7 Hand-off refused or no checker left
- G11 `docs/pictures/autopilot-waits.svg:3`: A handed list of charts under autopilot. Chart 2 hits a human-only boundary such as a needs-sheet row, a grant, a late need, a new-chart proposal, a seed finding, conflicting answers, a refused hand-off, or no consultant left to check the task files. It parks, the charting agent moves on to the next chart and alerts you, and your next message resumes it.
- G12 `docs/guide/06-charting-mode.md:48`: When two options stay tied after the checks, a small difference that a quick free local check can decide is settled by a test inside the task.
- G13 `docs/guide/09-lifecycle.md:118`: When `design.md` holds a tie block, slot A builds the preferred option first and the other only when its result can still change the winner, runs the design's check, keeps only the winner, and stops if neither passes.
- G14 `docs/guide/07-build-route.md:16`: | **Lifecycle** | A fresh **slot A (the builder)** in the task's tab | A fresh **slot B (the reviewer)** in the task's tab | Always available (the only route under Semi-autopilot and Full autopilot) | Larger features, multi-task work, work needing keys/grants/live runs, or anything charted on autopilot |
- G14 `docs/pictures/routes-at-a-glance.svg:57`: in the task's tab
- G14 `docs/pictures/routes-at-a-glance.svg:62`: in the task's tab
- G15 `docs/guide/07-build-route.md:65`: - **Abandon it**: the charting agent runs `akrogon direct-drop`, which stops any running checks, removes the temporary worktree and branch, and moves the task folder under `<chart>/direct/`.
- G15 `docs/pictures/direct-route.svg:81`: if abandoned
- G15 `docs/pictures/direct-route.svg:3`: On Direct, after seven checks pass at the hand-off review, akrogon direct makes the worktree, the charting agent builds as slot A, consultant B reviews as slot B with a repair loop, the merge queue lands the commit, and the chart is Closed. A job that turns out bigger than expected stops in failed, then akrogon direct-drop drops the attempt and the charting agent marks the chart Held if abandoned, or the work moves to Lifecycle.
- G16 `docs/guide/07-build-route.md:55`: The charting agent writes the standalone task files (`ISSUE.md`, `brief.md`, `design.md`, `readiness.yaml`) under `issues/open/<chart-slug>/`, the consultants check the written files in place, and the charting agent then runs `akrogon direct` with consultant `B` as reviewer, which verifies both terminals are live, creates the isolated worktree, and creates `state.yaml` with `direct: true` in the `implement` phase (no separate tab is opened).
- G17 `docs/guide/08-hand-off.md:51`: On Direct, the files are written under `issues/open/` first, checked in place and never copied, and `akrogon direct` writes `state.yaml`.
- G17 `docs/pictures/hand-off-review.svg:3`: The hand-off review card: task tree with csv-export and scheduled-email blocked by csv-export, destination repo, settled decisions, grants, models for slot A and slot B, Build route choice, usage and live-run estimates. After you approve, consultants check the task files once and the charting agent fixes every finding the task shows right itself with no second check. On Lifecycle the checked files are copied into issues/open/ with state.yaml last; on Direct they are written there first, checked in place, and akrogon direct writes state.yaml.
- G18 `docs/pictures/hand-off-review.svg:3`: The hand-off review card: task tree with csv-export and scheduled-email blocked by csv-export, destination repo, settled decisions, grants, models for slot A and slot B, Build route choice, usage and live-run estimates. After you approve, consultants check the task files once and the charting agent fixes every finding the task shows right itself with no second check. On Lifecycle the checked files are copied into issues/open/ with state.yaml last; on Direct they are written there first, checked in place, and akrogon direct writes state.yaml.
- G19 `docs/guide/08-hand-off.md:51`: Your approval of the review covers these fixes; the charting agent names each fix that changed the task tree or scope when it reports the hand-off, while a finding that needs a new grant, approval, or seat choice still stops the hand-off.
- G20 `docs/guide/08-hand-off.md:83`: On supported agent tools inside herdr (Claude, agy, Codex, and pi), switching to the next chart triggers a **handover**: the charting agent logs the next chart (or under autopilot the remaining handed charts), active consultants, signposts path, and your instructions still in force, resets its own terminal into a fresh conversation, and resumes on the next chart with the same session signposts intact.
- G20 `docs/pictures/next-chart.svg:38`: instructions in force
- G20 `docs/pictures/next-chart.svg:3`: When chart 1 hands off, closes, holds or waits, a handover logs the next chart (or under autopilot the remaining handed charts), active consultants, signposts path and instructions still in force, starts a fresh conversation, and chart 2 begins with the same signposts.
- G21 `docs/guide/09-lifecycle.md:35`: When you run `akrogon next`, ready leaves start right away and a picked leaf that cannot start usually prints one line explaining why (a leaf waiting on capacity prints nothing, and the wait is recorded in `issues/timings.jsonl`):
- G21 `docs/pictures/why-a-task-waits.svg:26`: a picked leaf that cannot start usually prints one line saying why
- G21 `docs/pictures/why-a-task-waits.svg:53`: prints nothing; logged in timings.jsonl
- G21 `docs/pictures/why-a-task-waits.svg:3`: A picked leaf that cannot start usually prints one line saying why, while a leaf waiting on capacity prints nothing and records the wait in issues/timings.jsonl. It waits on blocked-by (waiting: scheduled-email on csv-export), a missing readiness.yaml input such as POSTMARK_API_KEY, a twin owner folder under issues/closed/ or issues/parked/, the max_active capacity limit, a paused repository, or a stopped or failed leaf.
- G22 `docs/guide/09-lifecycle.md:69`: **Runs `setup` if configured**: Executes `issues/config.yaml`'s `setup` command under `flock` (a per-worktree file lock so two setups in the same worktree do not collide; different worktrees run independently), checks `akrogon guard own-modules`, and writes an `akrogon-setup` marker so setup runs once per checkout state.
- G23 `docs/guide/09-lifecycle.md:118`: Each kept test that never went red and each new test file gets one deliberate break of the real code, except a new test file whose planning run already showed it red for the real reason while the kept tests stayed green.
- G24 `docs/guide/09-lifecycle.md:146`: Slot B hands a Fix back to slot A under a `Handed to A` heading in `review-B.md` for named exceptions (see [repair.md](../../skills/check-issue/repair.md) for the full rules):
- G24 `docs/guide/09-lifecycle.md:150`: - A test or proof-command correction with no source to cite.
- G24 `docs/guide/09-lifecycle.md:151`: - A refused land gate whose cause needs more than a mechanical fix.
- G24 `docs/guide/09-lifecycle.md:152`: - Removing an added test that was a criterion's only proof when B cannot run the recorded run that would replace it.
- G25 `docs/guide/09-lifecycle.md:144`: ... m the review files for the latest reviewed head or its latest re-check entry and **repairs most Fixes itself** directly in the `csv-export` worktree, never mixing two Fixes in one commit (a behavior Fix may take several commits, with a red-before, green-after reproduction run kept as the record for proven bugs and no new test, case or step by default, while a correction that touches no branch file takes no commit and is recorded in `review-B.md`), rerunning affected proofs and `akrogon verify`,  ...
- G25 `docs/pictures/slot-a-and-b.svg:67`: Fixes never share a commit
- G25 `docs/pictures/slot-b-review.svg:60`: Fixes never share a commit
- G26 `docs/guide/09-lifecycle.md:168`: This prints whether `akrogon-listener.service` is `live` or `down`, any `Failed:` or `Missing:` lines, a run line while any check run waits (including one held behind a land run), and a table showing every open leaf's `PHASE`, elapsed `TIME`, `BLOCKED BY`, `NOTE` (active busy timers, verdicts, fix rounds, `land`, `broadcast pending`), and merge `TURN`, plus a `parked` row for every parked issue or epic.
- G26 `docs/pictures/watching-progress.svg:35`: open leaves, parked issues or epics
- G26 `docs/pictures/watching-progress.svg:3`: Three commands run from t-client-portal. akrogon status shows the whole repository board: the listener live or down, Failed: and Missing: lines, a table of every open leaf and parked issue or epic, and any waiting check run line. akrogon status csv-export shows one leaf in detail: its state.yaml, flags, History: and the next harness, model and effort. akrogon log prints a saved run-check or verify log by its path.
- G27 `docs/guide/09-lifecycle.md:168`: This prints whether `akrogon-listener.service` is `live` or `down`, any `Failed:` or `Missing:` lines, a run line while any check run waits (including one held behind a land run), and a table showing every open leaf's `PHASE`, elapsed `TIME`, `BLOCKED BY`, `NOTE` (active busy timers, verdicts, fix rounds, `land`, `broadcast pending`), and merge `TURN`, plus a `parked` row for every parked issue or epic.
- G27 `docs/pictures/watching-progress.svg:34`: a run line when any check run waits
- G28 `docs/guide/09-lifecycle.md:170`: these lines cover every registered repository, also when the table covers only the repository you are in.
- G28 `docs/guide/02-set-up-a-repo.md:112`: Running `akrogon status` inside a registered repository limits the leaf table to that repository (the `waiting steps:` lines and the run line still cover every registered repository); running it outside any registered repository lists every registered repository on the machine.
- G29 `docs/guide/10-merging.md:62`: If you ever need to land an already-applied batch manually from `t-client-portal`, slot-less `akrogon phase <slug> merged` is the one move that lands a `merge` holder.
- G30 `docs/guide/10-merging.md:79`: - **Main-red cover**: If every failing unit is a named test title already failing the same command in an unresolved base comparison run on `main`, the head lands with its own red run as its receipt, covered by that base run.
- G31 `docs/guide/10-merging.md:100`: - Deletes every file inside `issues/open/weekly-client-report/` the repo's Git does not track, except regular `*.md` and `*.yaml` files and Akrogon's own `.lock` file (plain logs and screenshots alike), and deletes any nested Git checkout inside the folder whole, its `*.md` and `*.yaml` files included (each run's failing test names remain stored on its row in `issues/verify-runs.jsonl`, and `akrogon log` still reads a log from an older `evidence.tar.zst` tracked in Git).
- G31 `docs/pictures/issue-complete.svg:3`: When csv-export lands, it moves to merged, the issue stays open, scheduled-email wakes, and csv-export's herdr tab and worktree are removed. When scheduled-email, the last leaf, lands, the issue completes: linked GitHub issues are closed, untracked files except regular *.md and *.yaml files are deleted, nested Git checkouts are deleted whole, the folder moves from issues/open/ to issues/closed/, and Akrogon prints issue complete weekly-client-report.
- G31 `docs/pictures/issue-complete.svg:48`: except regular *.md and *.yaml files
- G31 `docs/pictures/issue-complete.svg:52`: Nested Git checkouts deleted whole,
- G32 `docs/pictures/lifecycle-phases.svg:43`: slot B
- G32 `docs/pictures/lifecycle-phases.svg:3`: Every Lifecycle leaf moves from plan.synthesis to implement to check.review to merge to merged. A fix verdict sends it to check.repair, or straight to check.fix when every Fix is handed to A, Fixes handed to A go through check.fix and back to check.review, and any active phase can stop in failed.
- G33 `docs/pictures/merge-landing.svg:50`: runs as akrogon-land-&lt;id&gt; in the leaf's slice, no seat
- G33 `docs/pictures/merge-landing.svg:51`: verify pass and check runs use akrogon-land.slice
- G34 `docs/pictures/journey.svg:68`: prune, rollback
- G35 `docs/guide/12-when-work-stops.md:166`: A path kept with `process <pid> (<name>) unreadable` is held by a running agent process Akrogon cannot place in a folder, even if it works elsewhere.
- R1 `docs/README.md:44`: | Mine work for posts | `/mine-issues` | [mine-issues](reference/skills.md#mine-issues) |
- R1 `docs/README.md:45`: | Prune old records | `akrogon prune`, `/prune-issues` | [prune-issues](reference/skills.md#prune-issues) and [Commands (Records)](reference/commands.md#records-and-releases) |
- R1 `docs/README.md:47`: | Timing, flaky tests, scoreboard, leftovers | `timing`, `flaky`, `scoreboard`, `leftovers` | [Commands (Inspect)](reference/commands.md#inspect), [Commands (Records)](reference/commands.md#records-and-releases), [Timing report](reference/files.md#timing-report), and [Flaky report](reference/files.md#flaky-report) |
- R2 `docs/reference-index.md:5`: - [Skills](../skills/AREA.md): the twelve agent workflows and their supporting resources.
- R3 `docs/reference/skills.md:86`: - **Result:** extraction files of post material (hard data, how each thing was solved and why) covering work since the last extraction or any window you name, written for a separate writing agent with the client's identity removed.
- R3 `docs/reference/skills.md:93`: - **Result:** a dry run of `akrogon prune` showing records newer than the last `/mine-issues` extraction and active lessons whose history points into the cut, then one question: waive `/mine-issues` and `/learn-issues`, and the cut is applied, or run them first, and it stops until you start `/prune-issues` again.
- R4 `docs/reference/skills.md:53`: It is also started by a seat writing a checkable lesson or a lesson about a check that refused valid work (following the lesson rule), a lifecycle seat filing a red it judged to be on the base, the charting agent for a separate defect it finds, and `learn-issues`.
- R5 `docs/reference/skills.md:12`: [`skills/lesson-rule.md`](../../skills/lesson-rule.md) and [`skills/lifecycle-rules.md`](../../skills/lifecycle-rules.md) are shared rule files, not skills you run.
- R5 `docs/reference/skills.md:12`: `plan-issue`, `implement-issue`, `check-issue` and the chart door read `lifecycle-rules.md` for shared lifecycle rules.
- R6 `docs/reference/skills.md:24`: - **When to use:** a leaf is in `plan.synthesis`.
- R7 `docs/reference/state-and-phases.md:7`: a direct leaf starts at `implement`. After a `fix` verdict on a Lifecycle leaf, seat B can finish the repair in `check.repair` and move straight to `merge`, or hand remaining work to seat A through `check.fix` and back to `check.review`.
- R7 `docs/reference/state-and-phases.md:22`: Every Lifecycle leaf starts at `plan.synthesis`; a direct leaf starts at `implement`.
- R8 `docs/reference/state-and-phases.md:7`: After a `fix` verdict on a Lifecycle leaf, seat B can finish the repair in `check.repair` and move straight to `merge`, or hand remaining work to seat A through `check.fix` and back to `check.review`.
- R8 `docs/reference/state-and-phases.md:7`: After a `fix` verdict on a direct leaf, seat A moves it from `check.repair` to `check.fix`, repairs, and returns it to `check.review`.
- R9 `docs/reference/state-and-phases.md:16`: | check.repair | [check-issue](../../skills/check-issue/SKILL.md) (Lifecycle); Direct route of [chart-issues](../../skills/chart-issues/SKILL.md) (direct leaf) | B (Lifecycle); A, the charting agent (direct leaf) | B (Lifecycle); A, the charting agent (direct leaf) | merge, check.fix, failed |
- R10 `docs/reference/state-and-phases.md:119`: - `cause` is `blocked` (a stop by a seat, the operator or a command) or `attempts` (written by `akrogon next` when silent turns, lost seats or seat errors pass their limit).
- R10 `docs/reference/state-and-phases.md:120`: `slot` names the seat when one was involved, and is absent when no seat was involved.
- R10 `docs/reference/state-and-phases.md:121`: - `reason` is the `--reason` text, or the command's own text, such as Git's error after a failed push or the limit hit on `attempts`.
- R10 `docs/reference/state-and-phases.md:104`: | `failure` | Why the leaf stopped in failed.
- R11 `docs/reference/state-and-phases.md:94`: | `fix_rounds` | How many times the leaf went to check.fix from check.review or check.repair.
- R12 `docs/reference/state-and-phases.md:154`: `broadcast` (`broadcastSchema`) is written when the command's own merge completes an issue or epic and the repository configures a webhook target:
- R12 `src/AREA.md:14`: ... ) on an applied batch: `verify --attempt`, `landGates`, `landPush` and a seat-free `merged` move that stores the completed owner in `state.broadcast` when the repository configures a webhook target, which `broadcastPass` sends to B and `broadcastPending` keeps from cleanup; a red verify the main-red cover misses and the base pass cannot cover, a gate refusal, or a restack conflict or dirty worktree exits the leaf to `check.repair` with `merge_exit` (`red` with `run`, `top` and `base_verdict`, `g ...
- R13 `docs/reference/state-and-phases.md:92`: | `direct` | `true` on a leaf `akrogon direct` created.
- R14 `docs/reference/checks.md:101`: It is uncovered when the head names something the base lacks.
- R15 `docs/reference/checks.md:56`: A token is path-looking when it is not a flag (it does not start with `-`) and either contains `/` or ends in a bun test-file name form (`.test.`, `_test_`, `_test.`, `.spec.`, `_spec_` or `_spec.` before an extension).
- R16 `docs/reference/checks.md:78`: | `check.repair` to `merge` (skipped when the leaf returns unedited after a red merge exit; a direct leaf is allowed only that unedited return) | `leaf` |
- R17 `docs/reference/limits.md:7`: - The first start of a leaf normally comes from `akrogon next`, run by you or by the watcher you turned on.
- R17 `docs/reference/limits.md:7`: Automatic passes resume started leaves and also start two kinds of never-run leaf: one that names a `blocked-by` leaf that has merged, once all its `blocked-by` leaves have, and one an earlier pass refused for capacity.
- R17 `docs/reference/files.md:155`: A new folder does not start on its own (except for the two automatic start cases in [Limits](limits.md#what-akrogon-does-not-do)); run `akrogon next <slug>` to dispatch it.
- R17 `docs/guide/08-hand-off.md:65`: **No builder or reviewer starts automatically** (except for the two automatic start cases in [Limits](../reference/limits.md#what-akrogon-does-not-do): a waiting leaf whose `blocked-by` leaf merges, or a leaf an earlier pass refused for capacity).
- R18 `docs/reference/limits.md:11`: A leaf with a live seat keeps working at the limit; a tab whose seats are gone waits for room.
- R19 `docs/reference/limits.md:22`: Under Semi-autopilot and Full autopilot the charting agent answers the hand-off review, while grants and other approvals stay yours in every mode; a recommendation cannot stand in for your approval.
- R20 `docs/reference/limits.md:18`: [chart-issues](../../skills/chart-issues/SKILL.md), [learn-issues](../../skills/learn-issues/SKILL.md), [mine-issues](../../skills/mine-issues/SKILL.md), [prune-issues](../../skills/prune-issues/SKILL.md) and [watch-issues](../../skills/watch-issues/SKILL.md) start only when you start them.
- R21 `docs/reference/config.md:63`: Accepted in the file (default 3), with no effect.
- R22 `docs/reference/config.md:29`: Akrogon also adds `--disallowedTools=AskUserQuestion` to a `claude` line and `--session-id <uuid>` to a `pi` line.
- R23 `docs/reference/config.md:75`: `index` is optional; when set, it names the top index file, which must exist and not be empty.
- R24 `docs/reference/commands.md:58`: Any waiting run you own is cancelled: it leaves the queue and exits non-zero without running its command, a suspended one when it resumes.
- R24 `docs/guide/12-when-work-stops.md:147`: Stop one long check run or verify pass (or cancel any waiting check run you own in the queue) without touching the rest of the leaf:
- R25 `docs/reference/commands.md:44`: While any run waits, it also shows the run line: one block per repo, started runs first, then waiters by arrival, each with leaf, check, time since it queued and run id.
- R25 `docs/reference/commands.md:44`: Plain status also prints, per repo across every registered repository from any folder, one `waiting steps: <name>, <name>` line naming every chart in either layout, ended or open, whose `## Waiting steps` section holds a step; `--charts` and `--json` outputs are unchanged by it.
- R26 `docs/reference/commands.md:66`: Without `--apply` it prints what it would delete, untrack or trim (one line per owner and chart with file count and bytes, one line per ledger with rows and bytes, and the files of the owners and charts with `--paths`) and changes nothing.
- R26 `docs/reference/commands.md:66`: then it adopts the record allowlist in `.gitignore` and untracks what it does not name (committing and pushing with plain `git push`), deletes end-aged closed owners, deletes a whole end-marked chart 60 days after its end marker's date (a newer ended chart loses only the non-text captures in its `direct/` folder), trims the three append-only ledgers, and commits the record deletions through the sync path.
- R27 `docs/reference/commands.md:24`: When a returning leaf repeats the same uncovered named failure on an unchanged head, land compares with the base itself (reusing a green base receipt when one exists), landing the head if the base shows every failure too and exiting to `check.repair` if not; see [Merging and announcements](../guide/10-merging.md).
- R28 `docs/reference/commands.md:22`: Refused if the owner already holds another leaf or exists under `issues/closed` or `issues/parked`, the slug is taken by an open or closed leaf at any depth or is already recorded as merged in `issues/log.jsonl`, or `HC_SESSION` is blank or either address is not a live terminal in the caller's `HC_SESSION`.
- R29 `docs/reference/releases-and-updates.md:50`: The step is one of `fetch`, `resolve`, `hold`, `archive`, `install`, `links`, `flip`, `reload`, `record` or `restart`.
- R29 `docs/reference/releases-and-updates.md:52`: A failure in `reload`, `record` or `restart` happens after `current` already points at the new release.
- R30 `docs/reference/releases-and-updates.md:12`: The `akrogon` command, the skills, both systemd slices and the listener unit all link through `current`.
- R31 `docs/reference/roll-back-a-release.md:17`: It restores the previous release's links: the command, the skills, the systemd slices and the listener unit, each when the release ships it.
- R31 `docs/reference/roll-back-a-release.md:64`: The previous release's own `install` rebuilds its links: the command, the skills, the systemd slices and the listener unit, each when the release ships it.
- R32 `docs/reference/roll-back-a-release.md:20`: It refuses and changes nothing when there is no previous release (`Cannot roll back: no previous release to roll back to`), when `current` does not point at a release, or when the previous release holds a `plugin` folder (it runs on old herdr).
- R33 `docs/reference/files.md:91`: - `akrogon timing --suite --since <YYYY-MM-DD> [--until <YYYY-MM-DD>]` reads `issues/verify-runs.jsonl` and prints per-run test-file, test-line, tests-run, wall-time and slowest-script counts for merge-scope runs in the window.
- R34 `docs/reference/files.md:61`: | `<owner>/.lock` | [run-check.ts](../../src/run-check.ts), [phase.ts](../../src/phase.ts), [direct.ts](../../src/direct.ts) | The owner folder's capture lock, shared by every live capture's writers and publication and taken by owner completion and `akrogon direct-drop` so they wait for captures to finish.
- R35 `docs/reference/files.md:33`: It skips `seeds/`, `.lock`, `.closing`, `*.tar.zst.tmp`, and the worktree store if it sits inside the checkout, and never commits leaf code.
- A1 `src/AREA.md:17`: ... - `src/hc.ts` is the only module that calls herdr-core (`hc`, with `HC_SESSION` pinned and the inherited terminal variables removed) and herdr-app (`HERDR_APP_HOME` set): session discovery probes each `<name>.sock` before any call (an hc call on a dead socket starts a core), and `probeTerminal` is the probe for sessions outside the repo's own — a d ...
- A2 `src/AREA.md:12`: ... - `src/state-home.ts` moves the state home out of the tool root to `~/.akrogon` (or `AKROGON_HOME`) on the first command after deploy, gated on live run records only and committed last via the rewritten `config.yaml`; `src/release.ts` owns the deploy filesystem: it builds a release (`git archive`, `tar`, `bun install`) into `releases/<sha>`, flips the `current` symlink atomically, and writes the deploy record, hold and prune state; `src/rollback.ts` runs `akrogon rollback` — flip  ...
- A3 `src/AREA.md:18`: Two bounds hold a run in a `waiting` record: a run named in its repo's `full` list starts only as the oldest live `full` run of the same repo in arrival order (nesting and writing nothing under a live run that is `full` or carries a land attempt in the same repo, and taking its own turn under any other run), and a live land run holds later runs of its repo that do not belong to its attempt; `stop-run` moves a waiting record to `cancelled` under the same lock pair, and the record states are `waiting`, `live`, `ended` and `cancelled`.
- A4 `src/AREA.md:16`: ... se never wrote survive the whole-ledger rewrite; `requireGreenReceipt` is the one gate the `check.review` move, the `check.repair` move into `merge`, the merge gates of a land run and the operator's slot-less `merged` call, accepting one completed run on the head tree whose commands all exit 0 under the caller's expected list — scope is never consulted — or one eligible head row holding at least one red entry whose every red entry's names also fail the same command on a linked base run — names r ...
- A5 `src/AREA.md:16`: `src/deadline.ts` computes the leg deadlines of a land attempt (`legDeadlineRows`/`legDeadline`) and runs the stopped-leg failure-name scan (`deadlineScan`).
- A5 `src/AREA.md:15`: `src/scoreboard.ts` implements `akrogon scoreboard`, printing repair-round, merge-verify and merge-attempt rates over a `--since`/`--until` window.
- A5 `src/AREA.md:11`: `src/install.ts` plans and applies `akrogon install` links: the binary, both slices, every `skills/<name>` into each agent root, plus the listener unit when the release ships one, pruning stale links into owned or release trees, including an old herdr-app mod link (the Tasks board) left in `~/.config/herdr-app/mods`; `src/self-update.ts`'s `deployStage` replays the same plan against the new release so a deploy refreshes every link, and `install` and `deployStage` share the service calls (`linkServices`, `restartListener`) and make no `herdr` call.
- A6 `tests/AREA.md:20`: `tests/receipt-gates.test.ts` checks the `check.review`, `check.repair` and land receipt gates.
- A7 `tests/AREA.md:25`: `tests/log-reader.test.ts` checks `akrogon log` byte output, archive members and outside-repo resolution.
- A8 `tests/AREA.md:23`: `tests/leaf-slices.test.ts` checks finished-leaf slice stopping, the tab/run-record/own-slice keeps (a `waiting` run record counts as live), unmatched empty slices, guard CollectMode and that a host pass resets no failed run unit, with real units and `tests/fake-systemctl.ts`; `tests/leaf-stop.test.ts` checks stop, start, the dispatch and merge gates and status marks with a test-local fake systemctl.
- A9 `tests/AREA.md:29`: `tests/rollback.test.ts` checks `akrogon rollback` end to end: flip and hold, the held-deploy loop, the manual steps of `docs/reference/roll-back-a-release.md` on a broken release, the no-previous and bad-config refusals, and link restore with its failure leaving `current` on the previous release.
- A10 `tests/AREA.md:17`: `tests/docs-pictures.test.ts` checks that every `##` section of guide pages 01 to 12 except the c- tab section embeds a picture with alt text, that README embeds the three-tabs hero, and that every SVG in `docs/pictures/` holds one identical Tamdoma mark group (apart from its translate) and no `href`, script, `@import`, `@font-face` or animation.
- A11 `tests/AREA.md:13`: ... carries at least 10,000 fewer tokens than the unflagged recipe, and it calls a stub server named in the repo's `.mcp.json`), the paid placement run (`codex-placement.e2e.ts`: a real codex whose process cannot be read is placed at the folder it was started for), and `tests/e2e/tier.ts`, whose `tierSession` gives each tier session its own runtime directory and whose `coreEnv` (shared by `watch-tier.ts`) supplies a core environment with an invalid `GH_TOKEN` so `gh` and git through the `gh` credent ...
- A11 `tests/AREA.md:13`: ...  (shared by `watch-tier.ts`) supplies a core environment with an invalid `GH_TOKEN` so `gh` and git through the `gh` credential helper cannot use the operator's GitHub login. ...
- A12 `skills/AREA.md:5`: - `bun src/akrogon.ts install` links workflows into five fixed agent skill folders, whatever `harnesses:` holds.
- A13 `skills/AREA.md:13`: - `skills/plan-issue/SKILL.md` writes a leaf's short `plan.md` (gap decisions, proof forms, non-test criteria, affected docs and red run) and any planned criterion tests in `plan.synthesis`.
- A13 `skills/AREA.md:16`: - `skills/merge-issue/SKILL.md` documents the command-owned merge turn, `akrogon land` run, `merge_exit` paths and the operator's slot-less `merged` move (merge holds no seat).
- A13 `skills/AREA.md:17`: - `skills/seed-issue/SKILL.md` files one unverified observation as GitHub intake (or adds an operator decision to an open report), routing to `akrogon.yaml` `issues_repo`, GitHub `origin`, or akrogon's own destination.
- A13 `skills/AREA.md:18`: - `skills/broadcast-issue/SKILL.md` sends one plain-language Discord update for a completed standalone issue or epic through `scripts/discord-send.ts`, run by seat B after completion.

## Proofs

- Criterion 3: base red, `check-area-base-1797328125878-514044.log` (`src/AREA.md:17: the service.- `src/hc.ts``). Head green, `check-area-1797328993088-576508.log`: 40, 40 and 39 lines, four sections each, no joined bullet.
- Criterion 4: all 17 changed SVGs rendered with rsvg-convert and looked at.
- Criterion 5: the twelve doc-reading test files, base 218 pass, head 218 pass, `check-doc-tests-1797329547651-612095.log`. `akrogon verify` below.
- Criterion 6: the stat above.

## Red run on the way, not this diff

`check-doc-tests-1797329182735-576585.log` and `check-watch-rerun-1797329372460-600853.log` had 18 reds, all `hc daemon still running after server stop` for session aktc0dz-3. The same red showed on main (`issues/chart/docs-refresh/direct/check-watch-base-rerun-1797329469055-604846.log`). The cause was one test core left by the writer's own interrupted test run. Slot A stopped that core by its session, and the rerun was green.

## Known limitations

- `docs/pictures/after-hand-off.svg` shows the normal start path, not the two automatic ones.
- `akrogon verify` on 16c69eea: see the newest green leaf row in issues/verify-runs.jsonl.

## Repair round 1 (review-B.md F1 to F7)

- F1: state-and-phases.md names B's repair for a Lifecycle leaf and A's path for a direct leaf.
- F2: guide 02 limits only the leaf table to the repository, and names the run line too.
- F3: skills.md separates waiving (the cut is applied) from running the skills (start `/prune-issues` again).
- F4: the picture, its description, alt text and the list name a refused hand-off or no consultant left.
- F5: regular files only, the `.lock` file named, nested checkouts shown in the picture.
- F6: the label in slot-a-and-b.svg is clear of the line. The three changed pictures were rendered and looked at.
- F7: every item quotes its place and text.

`akrogon verify` green on 808eb7300ee652c88f96086ad84333f5992b9441, which runs the twelve doc-reading test files.

## Repair round 2 (re-check 1, F5)

- The picture label says "except regular *.md and *.yaml files". Rendered and looked at.

`akrogon verify` green on 8c9a9b22ff356eb8ddcb8b52730b224a1cd7efff.
