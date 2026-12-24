# State and phases

Each leaf has a `state.yaml` file in its folder. It says which phase the leaf is in and holds the records the commands keep while seats work. This page lists every phase, who moves it, and every field in the file. The exact shapes live in [src/state.ts](../../src/state.ts) and [src/routing.ts](../../src/routing.ts).

The commands write `state.yaml` read-only, so an agent's edit tool fails on it and the agent has to use the command. To edit it by hand on purpose, run `chmod u+w <path>` first.

A Lifecycle leaf starts at `plan.synthesis` and moves through `implement`, `check.review` and `merge` to `merged`; a direct leaf starts at `implement`. After a `fix` verdict on a Lifecycle leaf, seat B can finish the repair in `check.repair` and move straight to `merge`, or hand remaining work to seat A through `check.fix` and back to `check.review`. Seat B can also go straight from `check.review` to `check.fix` when every Fix belongs to A and B is the sole required reviewer (no recorded C recipe). After a `fix` verdict on a direct leaf, seat A moves it from `check.repair` to `check.fix`, repairs, and returns it to `check.review`. Any active phase can stop in `failed`.

## Phases

| Phase          | Skill                                                                                                                               | Seats that work                                     | Who moves it on                                                                  | Allowed next                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------ |
| plan.synthesis | [plan-issue](../../skills/plan-issue/SKILL.md)                                                                                      | A                                                   | A                                                                                | implement, failed              |
| implement      | [implement-issue](../../skills/implement-issue/SKILL.md)                                                                            | A                                                   | A                                                                                | check.review, failed           |
| check.review   | [check-issue](../../skills/check-issue/SKILL.md); [attack-issue](../../skills/attack-issue/SKILL.md) on a first visit with a recorded C recipe | B, plus C on that first visit when `c_recipe` is recorded | B and C, each with a verdict (`ready`, `nits` or `fix`); a C that cannot finish is dropped | merge, check.repair, check.fix, failed |
| check.repair   | [check-issue](../../skills/check-issue/SKILL.md) (Lifecycle); Direct route of [chart-issues](../../skills/chart-issues/SKILL.md) (direct leaf) | B (Lifecycle); A, the charting agent (direct leaf) | B (Lifecycle); A, the charting agent (direct leaf)                               | merge, check.fix, failed       |
| check.fix      | [implement-issue](../../skills/implement-issue/SKILL.md)                                                                            | A                                                   | A                                                                                | check.review, failed           |
| merge          | none (see [merge-issue](../../skills/merge-issue/SKILL.md))                                                                         | none                                                | the command's merge turn and land run, or the operator's slot-less `merged` call | merged, check.repair, failed   |
| merged         | none                                                                                                                                | none                                                | terminal                                                                         | none                           |
| failed         | none                                                                                                                                | none                                                | the operator, with no `--slot`                                                   | any active phase except merged |

Every Lifecycle leaf starts at `plan.synthesis`; a direct leaf starts at `implement`.

## How a phase moves

A seat reports its work with one call:

```sh
akrogon phase <slug> <next-phase> --slot <A|B|C> [--verdict <ready|nits|fix>] [--reason <text>] [--check] [--attempt <id>]
```

- Most phases that require a seat have exactly one; if you omit `--slot`, Akrogon infers that seat. A first `check.review` visit with a recorded slot C recipe requires B and C, so each `--slot` is required there.
- check.review needs `--verdict`, and every other phase refuses it. The leaf leaves `check.review` only when every required reviewer has reported (a dropped C counts as reported, with no verdict): any recorded `fix` sends it to check.repair, otherwise to merge. B can request `check.fix` directly only with a `fix` verdict, B as the sole required reviewer, on a non-direct leaf.
- `--check` runs the same gates and moves nothing. It prints `ok` when the move would pass. A merge leaf refuses it, as the merge rule below states.
- The gates refuse a move when the worktree has uncommitted work, the branch changes files under `issues/`, or a changed, deleted or added test file has no `Test-Change:` trailer. The move into check.review also needs a non-empty branch and a green `akrogon verify` receipt for HEAD. The move from check.repair to merge needs the same receipt, skipped only for a leaf returning unedited from a red merge exit as `merge_exit` below states.
- A merge leaf holds no seat: a `phase` call on it carrying `--slot` or `--attempt` is refused, and `merged --check` is refused as the seat protocol. `check.fix` is refused there at all; a leaf-caused red takes check.fix from check.repair. A slot-less `merged` call on the leaf holding the turn lands an applied batch; on a non-holder it is refused naming the holder. See [merge-issue](../../skills/merge-issue/SKILL.md).
- Every completed move clears the pass records: `done`, `verdict`, `prompted`, `prompted_at`, `delivery_error`, `attempts`, `lost` and `errored`.

The required seat can stop the leaf with this command.

```sh
akrogon phase <slug> failed --slot <A|B|C> --reason "<what blocks the work>"
```

`--reason` is only allowed with failed, and failed needs it. The command records the reason in `failure`, shows a desktop notice and renames the leaf's tab, when it has one, to `<slug> failed`. The one exception is slot C while C is required in the current visit: its `failed` call drops C and records the reason in a `seat_drop` timing event. If B has already reported, its verdict immediately sends the leaf to `check.repair` or `merge`. Otherwise the same visit continues until B reports.

A call with `--slot` cannot move a failed leaf. After the blocker is fixed, the operator recovers it with no `--slot`, picking the active phase that fits the remaining work:

```sh
akrogon phase <slug> implement
akrogon next <slug>
```

Recovery keeps `fix_rounds`. Slot B reviews every round; slot C joins only a first review visit, so recovery into `check.review` before any `check.fix` records a C recipe anew when one resolves. A review after `check.fix` always runs with B alone, even if recovery kept `fix_rounds` at zero. A merged leaf never moves again.

## State fields

### Fields a person sets

The chart door ([chart-issues](../../skills/chart-issues/SKILL.md)) writes these when it creates a leaf. You write them yourself when you create a leaf by hand.

```yaml
slug: export-csv
phase: plan.synthesis
created: <date>
repo: widgets
blocked-by: []
sources: []
```

| Field        | Meaning                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slug`       | The leaf's name. It must match the leaf folder name. Lowercase words joined by `-`.                                                              |
| `phase`      | The current phase. You set the start phase. After that only akrogon commands change it: `akrogon phase` and the command's own land run at merge. |
| `created`    | The creation date.                                                                                                                               |
| `repo`       | The registered repo key. A leaf whose key does not match the repo it sits in is reported and skipped.                                            |
| `blocked-by` | Slugs of leaves that must be merged before this leaf gets work.                                                                                  |
| `sources`    | GitHub reports this leaf delivers, as `owner/repo#n`. The command closes them when the leaf's issue or epic completes.                           |

### Fields the command owns

Leave these to the commands. Editing them by hand makes the file disagree with the running seats. "Per seat" means the value holds an `A` and a `B` entry, plus a `C` entry only where the leaf charges slot C.

| Field              | Meaning                                                                                                                                                                                            | Written by                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `busy_since`       | Per seat, when the seat was first seen busy. Cleared when the seat goes idle.                                                                                                                      | `akrogon next`                                       |
| `busy_notified`    | Per seat, `pending` once the busy-over-an-hour notice file is written, `shown` once it is gone (old timestamps read as shown). The seat going idle or a move to failed or merged removes the file. | `akrogon next`                                       |
| `blocked_notified` | Per seat, `pending` once the blocked-seat notice file is written, `shown` once it is gone. The seat leaving blocked, that seat's replacement or any phase move removes the file.                   | `akrogon next`, `akrogon phase`                      |
| `attempts`         | Per seat, how many prompted turns in a row ended without a report. Counted only at a seen silent turn end; starts and deliveries cost none. Reset on every move.                                   | `akrogon next`, `akrogon phase`                      |
| `lost`             | Per seat, how many recorded seats were replaced because their terminal finished or vanished before ending a turn. Reset on a seen turn end and on every move.                                      | `akrogon next`, `akrogon phase`                      |
| `errored`          | Per seat, how many times hc reported the seat in `error` and it was restarted. A second error in one phase visit fails the leaf, or drops slot C. Charges no `lost` or `attempts`. Reset on every move. | `akrogon next`, `akrogon phase`                      |
| `c_recipe`         | Slot C's recorded `harness`, `model` and `effort` for a first `check.review` visit, set on the move into that visit when a recipe resolves and cleared on leaving it. Every C start, restart and display in the visit uses it, so changing the config mid-visit changes nothing for the leaf. Absent on direct leaves and at later rounds. | `akrogon phase`                                      |
| `direct`           | `true` on a leaf `akrogon direct` created.                                                                                                                                                         | `akrogon direct`                                     |
| `done`             | Seats that finished the current phase.                                                                                                                                                             | `akrogon phase`                                      |
| `fix_rounds`       | How many times the leaf went to check.fix from check.review or check.repair. Kept across recovery.                                                                                                 | `akrogon phase`                                      |
| `verdict`          | Per seat, the review verdict in check.review.                                                                                                                                                      | `akrogon phase`                                      |
| `tab`              | The herdr-app tab that holds the leaf's seat terminals. Each seat carries its id in the `herdr.tab` label.                                                                                         | `akrogon next`                                       |
| `worktree`         | Path of the leaf's git worktree. Removed when the worktree is cleaned up after merge or is gone from disk.                                                                                         | `akrogon next`                                       |
| `env_names`        | Names of the env values written into the worktree's `.env`.                                                                                                                                        | `akrogon next`                                       |
| `env_generation`   | How many times the `.env` of an existing worktree was rewritten.                                                                                                                                   | `akrogon next`                                       |
| `seat`             | Per seat, the hc session and terminal address the seat runs in. A `pane` field is pre-hc state: dispatch refuses it with `state predates hc` unless the leaf is merged, done or closed.            | `akrogon next`                                       |
| `prompted`         | Per seat, the hc terminal address and the turn the current phase prompt went in at.                                                                                                                | `akrogon next`                                       |
| `prompted_at`      | Per seat, when that prompt was delivered.                                                                                                                                                          | `akrogon next`                                       |
| `delivery_error`   | Per seat, the last failed prompt delivery. See below.                                                                                                                                              | `akrogon next`                                       |
| `failure`          | Why the leaf stopped in failed. See below. Cleared when the leaf leaves failed.                                                                                                                    | `akrogon phase`, `akrogon next`, land run            |
| `merge_stamp`      | When the leaf entered merge. Orders leaves waiting for the merge turn. The first return to merge keeps it; a second mints a new one.                                                               | `akrogon phase`                                      |
| `merge_exit`       | Why a command-run merge moved the leaf to check.repair. See below. Written on that move and cleared on any other.                                                                                  | merge turn, land run                                 |
| `batch`            | The record of the current merge attempt. See below.                                                                                                                                                | `akrogon next` merge turn, land run, `akrogon phase` |
| `broadcast`        | The completion update waiting for a broadcast seat after a command-run merge when the repository configures a webhook target. See below.                                                           | land run, `akrogon next`                             |
| `frozen`           | Every path the branch changed at the plan.synthesis to implement move, with its git blob id. Later changes to them need a `Test-Change:` trailer.                                                  | `akrogon phase`                                      |
| `frozen_cited`     | `Test-Change:` trailers already on empty commits at that move, so they do not count for later changes.                                                                                             | `akrogon phase`                                      |
| `reset`            | Slot A's session reset record set at the plan.synthesis to implement move on a non-direct leaf. See below. Cleared once the implement prompt is delivered and logged, or on any move to another phase. | `akrogon phase`, `akrogon next`                      |

### Nested records

Exact shapes are in [src/state.ts](../../src/state.ts).

`failure` (`failureSchema`) is written when a seat, the operator or a command moves the leaf to failed:

- `cause` is `blocked` (a stop by a seat, the operator or a command) or `attempts` (written by `akrogon next` when silent turns, lost seats or seat errors pass their limit).
- `phase` names where the leaf stopped. `slot` names the seat when one was involved, and is absent when no seat was involved.
- `reason` is the `--reason` text, or the command's own text, such as Git's error after a failed push or the limit hit on `attempts`.
- `delivery` is `pending` while the failed notice file waits, `shown` once it is gone, or `error` when the write failed. A value written before hc seats stays as written. A pending file is removed when the leaf leaves `failed`.

`delivery_error` (`deliveryErrorSchema`) is one entry per seat, written when a prompt cannot be delivered and cleared when one is:

- `code` is `not_confirmed` when a new seat's first task was not seen to start, or `not_started` when an `hc send` to a running seat started no turn.
- `address` and `turn` are the hc terminal it targeted and its turn at that send. A later pass that sees the turn move counts the prompt as delivered.
- `screen` and `status`, when present, are the seat's screen text and hc status at the failure.
- `at` is when it failed.
- An entry written before hc seats keeps its old shape (`command`, `code`, `message`, `pane`, `session`, `offset`) and still parses.

`merge_exit` (`mergeExitSchema`) is written when the merge turn or land run moves the leaf to check.repair and is cleared on any other move, so it survives only inside check.repair:

- `reason` is `red`, `gate`, `conflict` or `dirty`: the verify run went red, a land gate refused, the rebase or restack failed, or the worktree was dirty.
- `top` is the candidate head the exit rejected, present on `red`, `gate` and a land-side `conflict` or `dirty`.
- `run` is the red merge-scope verify run, on `red`.
- `refusal` is the gate's refusal text on `gate`, and what git printed for the first commit that stopped on `conflict`.
- `base` is the remote base the leaf rebased onto, on `conflict` and `dirty`.
- `base_verdict` is the run land used to prove the base, present on `red` when the base pass ran. Its green verdict means the head red is the leaf's own.

The repair seat's prompt carries `merge-exit=<reason>` plus each present field. A `check.repair → merge` move skips the leaf green-receipt requirement exactly when `reason` is `red` and `top` still equals the worktree HEAD.

`batch` (`batchSchema`) belongs to the leaf holding the merge turn. The merge turn creates it, and the reconcile step in `akrogon next` removes it once the push is settled. A record with no `candidate` is dropped when the leaf leaves `failed`, so the merge turn rebuilds on the current base:

- `attempt` is the id the land unit `akrogon-land-<id>` and `akrogon verify --attempt <id>` run under.
- `started` and `pressure_start` are the start time and a CPU, memory and IO pressure reading.
- `built_on` is the remote base the holder is rebased onto. `holder` is the branch's merge-base and head before the rebase.
- `tools` lists the configured tools with their path and version.
- `applied` is true once the rebase step ran. `top` is the rebased top the command applied.
- `tested_top` and `tested_main` are the head the land gates passed and the remote base under it.
- `candidate` is the head sent to the push.
- `recorded` is true once the attempt's outcome is in the attempts log. `notified` is `pending` while the notice that a failed holder's push landed waits as a file and `shown` once it is gone, absent before it is written or when the write failed. It is dropped, and a pending file removed, when the leaf leaves `failed`.

`broadcast` (`broadcastSchema`) is written when the command's own merge completes an issue or epic and the repository configures a webhook target:

- `kind` is `issue` or `epic`, and `name` is its folder name.
- `destination` is its new folder under `issues/closed/`.
- `pushed` is the pushed commit.
- `sources` are the GitHub reports it delivered.

`akrogon next` then prompts seat B with [broadcast-issue](../../skills/broadcast-issue/SKILL.md). A set `prompted.B` marks that prompt as sent.

`reset` (`resetSchema`) is written for slot A at the `plan.synthesis` to `implement` move on a non-direct leaf, and cleared once the post-reset implement prompt is delivered and logged (or on any move to another phase):

- `address` is the hc terminal of slot A that the reset applies to.
- `stage` tracks dispatch progress: `due` (set by the move), `keys` (reset keys typed in place), `confirmed` (fresh session seen), or `fallback` (same-pane restart in slot A's tab).
- `retired` is the planning transcript path retired by the reset, or null if none was read.
- `turn`, present once `stage` is `confirmed`, is slot A's hc turn just before the implement prompt is sent.

Once slot A is idle, `akrogon next` types `/clear` for `claude` and `agy` or `/new` for `pi` through `hc keys`, waiting up to `AKROGON_RESET_CONFIRM_MS` (default 30 s) for a new transcript (or `New session started` on `pi`'s screen), then sends the implement prompt into the same terminal. `codex`, an unknown harness, or an unconfirmed reset reopens slot A in its tab with the implement prompt instead. Neither path charges `lost` or `attempts`.
