# Brief: keyring-launch-rule

## What

Edit skills/lifecycle-rules.md only, in three places:

1. `## Grant reuse and paid sessions`, beside "Every covered launch runs through `akrogon run-check`": run-check cuts the session bus so test browsers stay in the run's cgroup, so a login kept in the keyring (agy, gh) is unreachable inside a checked command. A core or other process that must outlive the command starts outside run-check, from the seat's own shell, which keeps the real bus. Before a paid launch of a harness that keeps its login in the keyring, the seat runs that harness's free sign-in read (agy: `agy models`) in the exact form and place the launch will use, and pays only when the read passes. When the cut bus is the cause, that one launch carries the seat's bus inside its command, `env DBUS_SESSION_BUS_ADDRESS="${DBUS_SESSION_BUS_ADDRESS:-unix:path=${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/bus}" <launch>`, expanded by the seat's shell, and the read is re-run in that same form before paying; if it still fails, the seat takes its operator-blocker stop before the launch. The inline bus assignment is never added to a browser or Playwright check, and a persistent core (such as `hc server start`) is never started under run-check; a test that starts and ends its own throwaway core inside one run is not a persistent core. (A,B,C,D; throwaway-core clause B)
2. `## Unattended commands`, the line that begins "A command line names no env file path": it names the two inline forms this file prescribes as its exceptions, the paid-test budget form (`env AKROGON_SESSIONS=<n> AKROGON_SESSION_MINUTES=<m>`) and the bus form from item 1.
3. `## Kept command output`: every process still in the scope of a run-check that was not started inside another run when the command exits is stopped, a `setsid` or `&` child included; a process started outside the scope (for example an hc core's own service) is not; start what must outlive the command outside run-check and keep only the read under it.

## Why

Tamdoma/akrogon#174: an agy launch under run-check opened signed out on 2026-11-07 because run-check cuts the session bus (src/run-check.ts `constructedEnv`), and the paid session was spent before anyone saw it. The text that explained the cut was deleted with the old guide (942e2020). The seat rule that sends every paid launch through run-check is the place a seat reads before it pays.

## Done-criteria

1. `## Grant reuse and paid sessions` states the cut and its reason, the unreachable keyring login, the persistent-core-outside rule, the free sign-in read in the launch's exact form as the gate before paying, the one-launch inline bus form with its fallback for an unset or empty variable, the re-run read and the stop when it still fails, the never-on-browser-checks limit and the throwaway-core clause, consistent with the charting proofs in readiness.yaml (the cut read failing, the prescribed form passing with the variable set, unset, and with XDG_RUNTIME_DIR also unset, and gh failing under the cut). Proof: the reviewing seat reads the section against the proof records in readiness.yaml.
2. The `## Unattended commands` line beginning "A command line names no env file path" names exactly the budget form and the bus form as its inline exceptions, and skills/implement-issue/brief-template.md is unchanged. Proof: the reviewing seat reads both files in the diff.
3. `## Kept command output` holds the scope sentence of What item 3. Proof: the reviewing seat reads it.
4. The destination's configured `checks` pass in the leaf's verify and the diff holds no test file. (B,C,D)
