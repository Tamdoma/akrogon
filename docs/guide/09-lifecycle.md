# The lifecycle: how work runs

Once a Lifecycle chart hands off its task contracts under `issues/open/`, Akrogon runs the work in isolated branches and agent terminals without making you copy prompts between panes.

Continuing from [Hand-off](08-hand-off.md), `client-portal` now has `issues/open/weekly-client-report/` with two leaves: `csv-export` and `scheduled-email` (which lists `blocked-by: [csv-export]` and needs `POSTMARK_API_KEY` in `client-portal/.env`).

## Starting handed-off work from `t-client-portal`

![In the t-client-portal tab you run one of four akrogon next forms: every ready leaf, one leaf by slug, every leaf of an issue or epic, or --all. Each call is one pass: it checks every picked leaf, starts or prompts the seats, runs the merge pass, cleans up finished worktrees, and exits. It does not stay running.](../pictures/next-pass.svg)

Charting never starts builders or reviewers on its own. When you are ready to run the work, switch to your terminal tab (`t-client-portal`) inside the registered `client-portal` repository and run `akrogon next`:

```sh
akrogon next                        # start every ready leaf in client-portal
akrogon next csv-export             # start one leaf by slug
akrogon next weekly-client-report   # start every leaf of an issue or epic by name
akrogon next --all                  # inside a repo: this repo; outside a repo: every registered repo
```

You can also pass a folder path, such as `akrogon next issues/open/weekly-client-report/csv-export`. These forms cannot be combined (`--all`, `--resume`, `--wake`, and positional targets are mutually exclusive).

Two target lookup rules keep picks unambiguous:

- A target that exists as a folder from where you stand is always read as a path.
- A bare name must resolve to one set of leaves. If a name matches more than one target (for example, an issue and a leaf that share the same name and resolve to different leaf sets), nothing starts; Akrogon lists each match by kind and path so you can pass the folder path instead.

Outside a registered repository, plain `akrogon next` fails; use `akrogon next --all` to sweep every registered repository at once.

Each `akrogon next` call is a single pass. It checks every picked leaf, starts or prompts the seats needed for the leaf's current phase, runs the merge pass, cleans up finished worktrees, and exits. It does not stay running.

## Why a ready task may wait

![A picked leaf that cannot start usually prints one line saying why, while a leaf waiting on capacity prints nothing and records the wait in issues/timings.jsonl. It waits on blocked-by (waiting: scheduled-email on csv-export), a missing readiness.yaml input such as POSTMARK_API_KEY, a twin owner folder under issues/closed/ or issues/parked/, the max_active capacity limit, a paused repository, or a stopped or failed leaf.](../pictures/why-a-task-waits.svg)

When you run `akrogon next`, ready leaves start right away and a picked leaf that cannot start usually prints one line explaining why (a leaf waiting on capacity prints nothing, and the wait is recorded in `issues/timings.jsonl`):

- **Waiting on `blocked-by` dependencies**: A leaf starts only when every slug in its `blocked-by` list is `merged`. While `csv-export` is still in progress, `scheduled-email` waits. A typed `akrogon next` prints a normal status line (on standard output) and does not exit with an error:

  ```text
  waiting: scheduled-email on csv-export (implement)
  ```

  If a dependency is `failed`, `parked`, `missing`, or `unreadable`, `akrogon next` reports `Leaf dependencies are not merged` on standard error (`stderr`) and exits 1.
- **Missing `readiness.yaml` inputs**: Every required `env` variable or local `file` in `readiness.yaml` must be present and non-empty where the file specifies (for example, `POSTMARK_API_KEY` in `client-portal/.env`). When an input is absent, `akrogon status` prints a `Missing:` line naming its kind, variable name, holder, and setup steps (never its value), and `akrogon next` refuses to start the leaf with `Leaf inputs are missing` (exit 1). Dependencies are reported before missing inputs.
- **Twin owner folder clash**: If `issues/open/weekly-client-report` shares a name with a folder under `issues/closed/` or `issues/parked/`, every leaf under it is skipped with an error until the clash is removed.
- **Capacity limit (`max_active`)**: `max_active` in `~/.akrogon/config.yaml` (default `3`) caps how many leaves can hold live seats at once across all registered repositories. Because each leaf has two seats (three during a first review with a slot C attacker), this counts leaves rather than agent processes. Leaves that already have a live seat keep moving, and leaves waiting in `merge` do not count toward the machine limit. A repository can also set a lower `max_active` in `issues/config.yaml` (printed as `repo_max_active` by `akrogon config`); for a leaf that has never started, the repo's leaves waiting in `merge` behind the landing leaf count toward the repo cap too. A new leaf starts only when both limits have room.
- **Paused repository**: `akrogon pause` stops automatic passes for that repository, while a typed `akrogon next` still runs in full.
- **Stopped or failed leaf**: Automatic passes skip stopped and failed leaves quietly. A typed `akrogon next <slug>` on a stopped leaf exits 1 and tells you to run `akrogon start <slug>`; on a failed leaf it starts nothing, and usually exits 1 with `Leaf is failed and needs phase recovery`. See [When work stops](12-when-work-stops.md).

## Start order and capacity refill

![Akrogon has no priority field. Within a sweep, rule 1 starts merged leaves first and rule 2 starts leaves with the most unmerged dependents next, so csv-export (1 unmerged dependent) starts ahead of a leaf with none. On every automatic pass, free slots refill from capacity waiters, longest-waiting first.](../pictures/start-order.svg)

Akrogon has no priority field. Within a sweep, it orders leaves by two rules:

1. **Merged leaves first**, so finishing an owner and waking dependent leaves happens before new work takes slots.
2. **Most unmerged dependents next** (transitive count across `blocked-by` chains), up to `max_active`. In `weekly-client-report`, `csv-export` unblocks `scheduled-email` (1 unmerged dependent), so it starts ahead of unrelated leaves with no dependents.

If a `next` pass refuses a leaf because `max_active` (machine or repo) is full, that leaf is recorded as waiting on `capacity`. On every automatic pass (`akrogon next --wake` or `akrogon next --resume`), after seated and merged leaves are checked, Akrogon refills free slots from capacity waiters **longest-waiting first** across all unpaused repositories. If the oldest waiter's own repository is still at its repo `max_active`, it stays waiting and the next waiter is tried. A leaf that was never refused for capacity is not started by refill.

## What starts agent sessions and keeps them moving

![The first akrogon next for csv-export creates a git worktree, writes the declared .env keys, runs setup if configured, and opens the leaf tab with slot A, and later slot B (and slot C beside it at the first review when configured) when review begins. After that, akrogon-listener.service wakes the next pass whenever a seat ends a turn, and progress lives in files: state.yaml, plan.md, implementation/report.md and the reviews.](../pictures/leaf-start.svg)

When `akrogon next` starts `csv-export` for the first time, it prepares the workspace and launches the leaf's seats automatically:

1. **Creates an isolated git worktree** at `~/.akrogon/worktrees/client-portal/csv-export` (the default `worktree_store`, overridable outside the checkout via `worktree_root` in `issues/config.yaml`) on branch `csv-export` branched from `<remote>/<default_branch>`. The worktree leaves out the `issues/` folder (a sparse checkout, meaning Git fills in only part of the files), so issue records stay only in the registered `client-portal` checkout.
2. **Writes declared `.env` keys**: Copies only the variable names listed under `env` in `issues/config.yaml` from `client-portal/.env` into the worktree's git-ignored `.env` (refusing if `.env` is tracked or not git-ignored).
3. **Runs `setup` if configured**: Executes `issues/config.yaml`'s `setup` command under `flock` (a per-worktree file lock so two setups in the same worktree do not collide; different worktrees run independently), checks `akrogon guard own-modules`, and writes an `akrogon-setup` marker so setup runs once per checkout state.
4. **Opens the leaf tab and starts seats**: Allocates the leaf's herdr tab (`csv-export`) in the `client-portal` space and launches **slot A** (and later **slot B**, plus **slot C** at the first review when configured, when review begins) as hc terminals inside the leaf's own systemd user slice (`akrogon-l<hash>.slice`, an isolated Linux resource group), with its own private temp folder and `AKROGON_BASE` set to the commit on the default branch where `csv-export` branched off, which the seats compare their changes against.

After you start work with `akrogon next`, you do not copy prompts between panes. The background systemd user service **`akrogon-listener.service`** (running `akrogon listen`) subscribes to hc events for every live session's labelled `akrogon=1` terminals:

- On startup, it runs `akrogon pull --all` and `akrogon next --resume` (which resumes leaves that already have a tab or worktree, refills capacity waiters, and skips paused repositories); on each session subscription or resubscription, it runs `akrogon next --resume` to catch up.
- Whenever a seat ends a turn, becomes `blocked`, finishes, or is lost, it triggers `akrogon next --wake` (the same automatic sweep without self-update).
- Each committed `akrogon phase` transition also wakes the leaf and its repository's merge pass.

Because progress lives in plain-text files under `issues/open/weekly-client-report/csv-export/` (`state.yaml`, `plan.md`, `implementation/report.md`, `review-B.md`) rather than in an agent's chat memory, a closed terminal or full context window never loses progress. The next pass reads the files and picks up where the leaf left off.

## Lifecycle phases at a glance

![Every Lifecycle leaf moves from plan.synthesis to implement to check.review to merge to merged. A fix verdict sends it to check.repair, or straight to check.fix when every Fix is handed to A, Fixes handed to A go through check.fix and back to check.review, and any active phase can stop in failed. Slot C attacks beside slot B in the first review when a slots.c recipe is configured.](../pictures/lifecycle-phases.svg)

Every Lifecycle leaf moves through the same sequence of phases:

| Phase | Active seat(s) | Skill | Main artifact | Next phase(s) |
| --- | --- | --- | --- | --- |
| `plan.synthesis` | Slot A | `plan-issue` | `plan.md` + red-first tests | `implement`, `failed` |
| `implement` | Slot A | `implement-issue` | code + `implementation/report.md` | `check.review`, `failed` |
| `check.review` | Slot B, plus slot C at the first round when a `slots.c` recipe is recorded | `check-issue`, plus `attack-issue` for slot C | `review-B.md`, plus `review-C.md` for slot C | `merge`, `check.repair`, `check.fix`, `failed` |
| `check.repair` | Slot B | `check-issue` | repair commits + `review-B.md` | `merge`, `check.fix`, `failed` |
| `check.fix` | Slot A | `implement-issue` | repair commits + `implementation/report.md` | `check.review`, `failed` |
| `merge` | None (command-owned) | None (see [Merging](10-merging.md)) | land batch + push | `merged`, `check.repair`, `failed` |
| `merged` | None | None | closed owner when last leaf lands | Terminal |

Any active phase can also stop in `failed` when a seat hits a blocker only a person can resolve.

## Slot A (the builder)

![Slot A (the builder) plans with plan.md and red-first tests, builds the plan, has the docs checked as a step of its own, runs akrogon verify and writes implementation/report.md, then passes the work to slot B (the reviewer). Slot B reviews it in check.review, repairs most Fixes in check.repair, and the leaf moves to merge. Slot C attacks beside slot B in the first review when a slots.c recipe is configured.](../pictures/slot-a-and-b.svg)

**Slot A** is the fresh builder seat that plans `csv-export`, writes the code, proves every done-criterion, and handles any repair exceptions sent back from review. (Slot A is separate from the charting agent you talked to in `c-client-portal`.)

### Planning (`plan.synthesis`)

Akrogon starts slot A with [plan-issue](../../skills/plan-issue/SKILL.md). Each done-criterion's proof is picked in this order: a recorded run, then a kept small test that already catches the failure, then a step added to one, and a new small test file last. A recorded run is a run the leaf itself makes of the real product for any done-criterion or fixed bug, shown red first (red before the fix for a bug, red while the behavior is missing or deliberately broken for new behavior) and quoted in the report. A case, step or assertion joins the suite only with a keep reason: the later change that could pass green while a caller or a person gets a wrong result, and the nearest kept test that would still pass. A fixed bug gets no new test, case or step by default: its red-before and green-after run is the record.

Planning is a test step. Slot A reads `brief.md` and `design.md` in the leaf folder and:

1. Writes any new steps or test files in the `csv-export` worktree and runs them once, together, in one `akrogon run-check --name criteria-red` command.
2. Writes a short `plan.md` in the leaf folder: the choices that fill gaps in the brief or design (under `## Gap decisions`, each with its reason), each criterion's proof form, the criteria the tests cannot show, the read-first paths, and the red command with its log path. It holds no implementation steps.
3. Commits any new tests and moves the leaf to `implement` in one shell command, ending with `akrogon phase csv-export implement --slot A`.

At the `plan.synthesis` to `implement` transition, Akrogon snapshots every file changed on the branch into `state.yaml`'s `frozen` map. After that point, editing an existing test file, altering a planned test file, or adding a new test file requires a `Test-Change: <path> <source and reason>` commit trailer, so tests cannot be quietly weakened during building. The trailer reason for an added test file or case is its keep reason. Every move, planning included, also needs that trailer for an added test file, so a new test file always carries a reason.

### Building (`implement`)

Next, Akrogon prompts slot A with [implement-issue](../../skills/implement-issue/SKILL.md). Slot A refreshes branch `csv-export` onto `<remote>/<default_branch>`, then builds the plan itself: it reads the brief, design, `plan.md` and committed tests and decides the implementation once, in code, keeping every gap decision. Each kept test that never went red and each new test file gets one deliberate break of the real code, except a new test file whose planning run already showed it red for the real reason while the kept tests stayed green. Slot A may use read-only helper agents but never hands an edit or a commit to another agent. When `design.md` holds a tie block, slot A builds the preferred option first and the other only when its result can still change the winner, runs the design's check, keeps only the winner, and stops if neither passes. An older plan written in waves is implemented in wave order. Before the implement prompt, Akrogon clears slot A's planning session in the same terminal (`/clear` or `/new`), or reopens slot A in the same tab when the harness cannot show a fresh session, so building starts from the plan files rather than the planning conversation.

After the last implementation step, slot A refreshes the branch again. A separate docs check follows. One read-only helper on A's model gets only the worktree, the base-to-head diff and the task. A does the check itself in `check.fix` or if no helper returns a usable answer.

A corrects false claims the diff adds or changes, fixes older errors about what changed and adds missing entries to pages that list or describe it. This includes pages outside the leaf's files. If the design assigns a page to another named leaf or step, A names it in the report and leaves it for that work.

A then reruns affected done-criterion proofs through `akrogon run-check`, and runs **`akrogon verify`** in the leaf worktree on the latest committed tip (`HEAD`). `akrogon verify` checks out that commit fresh, runs `setup` and every configured `checks` command, and writes the leaf green receipt that entering review requires. Seats never run `merge_checks` (those belong to the command's merge run).

Finally, slot A writes `implementation/report.md` (changed files, pages left to another named leaf or step, commands and pasted results, proof commits, base and HEAD commits, known limitations) and moves the leaf forward with `akrogon phase csv-export check.review --slot A`.

Slot A never stops to ask chat questions; if it hits a human-only blocker (such as a missing credential or a conflict with a locked design decision), it writes the blocker and exact operator action into its pass artifact and stops the leaf in `failed`.

## Slot B (the reviewer)

![Slot B reviews and repairs. B reviews from the first check, beside a slot C attacker when one is configured. On a fix, B repairs most Fixes in check.repair. Fixes under Handed to A go to A in check.fix, then back to check.review, where B re-checks the repair diff before merge.](../pictures/slot-b-review.svg)

**Slot B** is the independent reviewer seat (fresh for each Lifecycle leaf, separate from any charting consultants). Because slot A wrote the code, slot A is never the sole judge of it.

### Initial review (`check.review`)

When `csv-export` enters `check.review`, Akrogon dispatches [check-issue](../../skills/check-issue/SKILL.md) to **slot B** at the first round and every later round. B reviews without reading or waiting for `review-C.md`. When a `slots.c` recipe resolves, Akrogon also dispatches [attack-issue](../../skills/attack-issue/SKILL.md) to **slot C** in the same pass on the same head, at this first round only: C attacks the change for ways it could hurt a normal user and writes `review-C.md`. Reviews after a repair round and every direct review stay with B alone, and a C that cannot finish is dropped instead of failing or holding the leaf. Slot B checks the diff against `brief.md`, `design.md`, `plan.md`, `implementation/report.md` and live contracts. It also checks every `Test-Change:` trailer.

B chooses its own terms from the diff, searches tracked text and pictures and records the terms in one line. It checks every new or changed factual claim, including picture labels, against the code, skill or output that decides it. False claims and missing entries in the scope of A's docs check are Fixes, including errors that predate the diff. The same exception applies to pages the design assigns to another named leaf or step.

B writes its findings to `review-B.md` and reports a verdict with `akrogon phase`:

- `ready`: no blocking defects.
- `nits`: only minor non-blocking notes (reusable Nits are recorded as lessons before moving on).
- `fix`: at least one concrete defect backed by a realistic source, a consequence today, and the criterion, check, or gap it breaks.

The leaf leaves this review only when every required reviewer has reported (a dropped C counts, with no verdict): any `fix` verdict sends it to `check.repair`, while `ready` or `nits` from both sends it to `merge`. In `check.repair`, B checks each Fix of `review-C.md` on the code first and records in `review-B.md` which it took and which it did not confirm; only `review-B.md` counts from then on. When B is the sole required reviewer of a non-direct leaf and every Fix in the latest reviewed head's review files goes under `Handed to A`, B writes the list at review and requests `check.fix` instead, skipping the repair turn; any Fix that is B's own keeps the `check.repair` path.

### Repair (`check.repair`) and exceptions (`check.fix`)

In `check.repair`, **slot B** reads every Fix from the review files for the latest reviewed head or its latest re-check entry and **repairs most Fixes itself** directly in the `csv-export` worktree, never mixing two Fixes in one commit (a behavior Fix may take several commits, with a red-before, green-after reproduction run kept as the record for proven bugs and no new test, case or step by default, while a correction that touches no branch file takes no commit and is recorded in `review-B.md`), rerunning affected proofs and `akrogon verify`, and recording its commits and evidence in `review-B.md`. If B repaired every Fix and no operator action is open, B moves the leaf straight to `merge` (`akrogon phase csv-export merge --slot B`).

Slot B hands a Fix back to slot A under a `Handed to A` heading in `review-B.md` for named exceptions (see [repair.md](../../skills/check-issue/repair.md) for the full rules):

- A Fix that needs a locked `brief.md` or `design.md` decision changed, or a new or widened live action.
- A recorded model choice that needs to be redone with the named harm as evidence.
- A test or proof-command correction with no source to cite.
- A refused land gate whose cause needs more than a mechanical fix.
- Removing an added test that was a criterion's only proof when B cannot run the recorded run that would replace it.

When any `Handed to A` item remains, slot B moves the leaf to `check.fix`, which increments `fix_rounds`. In `check.fix`, slot A repairs only the `Handed to A` list itself, refreshes, checks the docs itself as a step of its own, verifies, appends to `implementation/report.md`, and moves back to `check.review`.

On every re-check after a repair round (**`fix_rounds > 0`**), **only slot B** runs `check.review`, inspecting only the repair diff since the prior reviewed head. Once slot B reports `ready` or `nits`, `csv-export` moves to `merge`.

## Watching progress from `t-client-portal`

![Three commands run from t-client-portal. akrogon status shows the whole repository board: the listener live or down, Failed: and Missing: lines, a table of every open leaf and parked issue or epic, and any waiting check run line of this repo. akrogon status csv-export shows one leaf in detail: its state.yaml, flags, History: and the next harness, model and effort. akrogon log prints a saved run-check or verify log by its path. Slot C attacks beside slot B in the first review when a slots.c recipe is configured.](../pictures/watching-progress.svg)

Check the whole repository board at any time from `t-client-portal`:

```sh
akrogon status
```

This prints whether `akrogon-listener.service` is `live` or `down`, any `Failed:` or `Missing:` lines, a run line while any check run of this repository waits (including one held behind a land run), and a table showing every open leaf's `PHASE`, elapsed `TIME`, `BLOCKED BY`, `NOTE` (active busy timers, verdicts, fix rounds, `land`, `broadcast pending`), and merge `TURN`, plus a `parked` row for every parked issue or epic. `akrogon status --charts` here shows only this repository's chart table and run-line block, with no `waiting steps:` line. Outside a repository, `akrogon status` covers every registered repository.

Plain `akrogon status` also prints, per repository, one `waiting steps: <charts>` line naming every chart (in either layout, ended or open) whose `## Waiting steps` holds a step. Inside a registered repository these lines cover only that repository; outside one they cover every registered repository. Charts record work owed later there, while `## Off route` holds exclusions only. `akrogon prune` leaves a chart holding a waiting step untouched, so the owed work survives the records cut.

To inspect one leaf in detail:

```sh
akrogon status csv-export
```

This prints `csv-export`'s full `state.yaml`, pause/stop/land/broadcast flags, any `Missing:` lines, the last 10 `History:` phase transitions, the path to `plan.md`, and which `harness`, `model`, and `effort` will start next for seats A and B, plus C when configured. During review, the recorded recipe in `state.yaml` determines whether C appears and which model it uses.

Every `akrogon run-check` and `akrogon verify` run prints a saved log path. Print any recorded log from any directory with:

```sh
akrogon log <path>
```

For every state field, check rule, and command flag, see [State and phases](../reference/state-and-phases.md), [Checks](../reference/checks.md), [Settings](../reference/config.md), and [Commands](../reference/commands.md).

Previous: [Hand-off](08-hand-off.md) · Next: [Merging](10-merging.md)
