# Brief: land-leg-deadline

## What

Each leg of a land's merge pass gets a time bound: setup, each check command, each parallel member, each rerun leg and the base-compare pass. Seat run-checks and leaf-scope verifies get none.

- The bound per repo and check name is `max(20 min, 2 x the longest exit-0 check_end duration of that name)` in the repo's `issues/timings.jsonl`, over every phase and all retained rows. With no green row of that name it is 60 min. `AKROGON_CHECK_DEADLINE_MS`, when set, replaces it.
- When a leg runs past its bound, akrogon stops the leg's own systemd scope and records the leg red. The record holds the bound, its source and the stuck script's name, plus the scope's process command lines in the kept log.
- A stopped check command then reruns whole once. Its second leg's result is final.
- A stopped setup or base-compare leg is red with no rerun.
- A stopped leg is never main-red covered, never a known-red receipt and never counted in slow-merge numbers.

## Why

Operator 2026-12-06: "d1 - yes" to charting K2 from the framework door: land checks have no deadline. On 2026-12-05 a framework land held the repo for 282 min on one stuck script (`framework:core-lane-b | test:satellite-network`) until a person sent SIGTERM, and seats waited 9.16 h for it. The operator's values for this chart: speed and price first, no quality loss. Under the bound that hang stops at 43 min. Replaying every registered repo's history since 2026-11-01 shows no green leg past the bound, so no healthy check is stopped (forks/deadline.md P4).

## Done-criteria

1. A land merge pass whose check command never finishes, with the override at a few seconds, ends red after two legs, each ending within the override plus the scope's stop time (B,C). Afterwards:
   - the leg's scope cgroup is empty and the run's admission record is gone;
   - the run row has `end`;
   - the command row carries `deadline_ms` and `rerun.deadline_ms`;
   - a `check_end` row is written with a non-zero exit;
   - the kept log holds one akrogon line naming the bound, its source, the in-flight script names and the scope's process command lines.
2. A land merge pass whose command finishes within its bound has the same exit, rows and names as without this leaf, and no `deadline_ms`.
3. A seat run-check and a leaf-scope verify that run past the override are not stopped.
4. The bound for a check name equals `max(20 min, 2 x the longest exit-0 check_end duration of that name)` over every phase of the repo's timings file, or 60 min when no exit-0 row of that name exists. The override replaces it. The kept log line names which applied: history, the 60 min default when no green history was read, or the override.
5. After a check command is stopped, it reruns whole once under the same bound:
   - a green second leg makes the command green, with the stopped leg kept in `rerun` carrying `deadline_ms`;
   - a red or stopped second leg is final, and its own failure names are the final failures;
   - no third leg runs.
   A stopped setup leg is red with `setup_deadline_ms` on the run row and no rerun. A stopped base-compare leg is red with no rerun. When an ordinary red's named-unit rerun leg is stopped, it is final, and its failures are the first leg's failures plus the second leg's in-flight names, each once (C).
6. A stopped leg's command returned 0 as the stop landed: its `check_end` row and command row still record a non-zero exit (124).
7. A stopped leg's failure names are today's scan names without `(no test name)`, plus one `(script) <name>` for each innermost in-flight chain. A chain is in flight when it printed output and is not finished. It is finished by its own `Done in` line, its own `Exited with code` line, or an ancestor's `Done in` line. An ancestor's `Exited with code` line finishes nothing below it. An earlier `(fail)` line on the same chain does not hide its in-flight name. With no names at all the name is `(no test name)` (B,C).
8. A head or base command whose final leg was stopped is never main-red covered and never a known-red receipt. A run with one never serves as the landed run that resolves a main red, and `--known-red` never reuses it as the head verdict (B).
9. A run with any stopped leg (`deadline_ms`, `rerun.deadline_ms` or `setup_deadline_ms`) gets no slow-merge stamp and stays out of the slow-merge window.
10. A red attempt row whose head or base pass has a command with a stopped final leg, or a stopped setup, keeps cause `verify_red`. It lists those check names, each once, in a `timeout` field, omitted when none. A merged row carries no `timeout`. The reader `readAttempts` at akrogon commit 0e4f8aa9 parses such a row (B,C).
11. `AKROGON_CHECK_DEADLINE_MS` set for `akrogon next` reaches the land's pass, and is parsed exactly as `AKROGON_RESCUE_DEADLINE_MS` is. A repo config that declares it in `env` or `pass_env` is refused. The operator docs name it (B,C).
12. Elapsed time comes from a timer started with the leg, not from comparing wall-clock stamps.
13. `akrogon timing --suite` leaves runs with any stopped leg out of its first-leg wall and test counts, as slow-merge does (C).
