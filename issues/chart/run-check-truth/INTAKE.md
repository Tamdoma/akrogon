# Intake: run-check-truth

## Scope

run-check's result tells the truth about what ran: no green on an empty log from a stdin-reading command (#176), no silent signed-out paid launch from the cut session bus (#174), no silent success after it stopped processes in its scope (#171). Code leaf held behind seat-suite-fence (consolidation P2.4). Consolidated in issues/chart/lean-proofs/forks/consolidation.md.

## Provenance

- GitHub: Tamdoma/akrogon#176
- GitHub: Tamdoma/akrogon#174
- GitHub: Tamdoma/akrogon#171
- Operator: 2026-12-06 door t57w switch-on, verbatim in issues/chart/lean-proofs/INTAKE.md

## Source: Tamdoma/akrogon#176

# run-check exits green with an empty log when the command reads its script from stdin (bash -s with a here-document)

Source: Tamdoma/akrogon#176
URL: https://github.com/Tamdoma/akrogon/issues/176

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-11-27-run-check-discards-stdin.md

Unverified intake.

## Observation

On 2026-11-27, slot B reviewing pi-extensions leaf `subagents-command-removal` ran two probes through `akrogon run-check`, each supplying a shell body through a here-document to `bash -s`. Both exited zero and left empty logs:

- `implementation/check-review-b-removal-surfaces-1795818251761-3110767.log`
- `implementation/check-review-b-typecheck-scope-1795818263795-3113087.log`

run-check printed no warning and did not refuse. Repeating the same probes with `bash -c '<script>'` produced the expected grep results and compiler file list.

## Location

`akrogon run-check -- bash -s <<'EOF' ... EOF` (any command that reads its input from stdin). Source: `src/run-check.ts:128` (`spawnLogged` spawns with `stdin: 'ignore'`), reached from both admission paths at `src/run-check.ts:461` (nested) and `:476` (held).

## Reproduction

1. `akrogon run-check --name probe -- bash -s <<'EOF'`, a script that prints something, `EOF`.
2. run-check exits 0 and the capture log is empty. The script never ran.

Frequency: 2 of 2 in the lesson case.

## Expected behavior

Not provided.

## Urgency

A green run-check is used as evidence for review verdicts. A here-document probe yields a false green with no output, so a reviewer who does not read the log back can support a verdict with a check that never ran. Workaround: pass the script as an argument (`bash -c`) or a file, and read the log back before using a green result.

## Suspected cause

Supported hypothesis (agent, from the lesson and inspected source). `spawnLogged` spawns the child with `stdin: 'ignore'`, so `bash -s` reads an empty stdin, runs nothing and exits 0. Both spawn paths go through `spawnLogged`, and nothing in run-check detects or refuses a command that expects stdin, or warns that stdin supplied to run-check is dropped.

Files read: learnings/history/2026-11-27-run-check-discards-stdin.md, src/run-check.ts:110-135 and :455-480, `grep -n stdin src/run-check.ts`.

Not inspected: whether `verify` or land runs spawn checks the same way, other stdin-reading commands (`sh -s`, `python -`), and the pi-extensions leaf logs themselves. A here-document `bash -s` run under run-check that produces output would disprove this.

Related reports: none found. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50, #166-#173 unrelated; #171 is a run-check window kill, a different defect), "run-check stdin" (limit 10, one hit on host reconcile stopping foreign leaf slices, unrelated), "heredoc bash -s" (limit 10, none).

## Source: Tamdoma/akrogon#174

# agy launched under run-check opened signed out because its keyring login was unreachable

Source: Tamdoma/akrogon#174
URL: https://github.com/Tamdoma/akrogon/issues/174

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-11-07-run-check-hides-keyring.md

Unverified intake.

## Observation

herdr-setup leaf herdr-skill, implement pass, 2026-11-07, criterion 2 discovery runs. The throwaway hc core `hs-e2e-skill` was started with `akrogon run-check --name e2e-server-start -- hc server start`, and each harness was launched with `akrogon run-check -- hc run --bg ...`. claude, codex and pi started signed in. agy 1.5.3 opened on "You are currently not signed in. Select login method", while `agy models` in the seat's own shell worked.

- agy's log `~/.gemini/antigravity-cli/log/cli-20261107_153332.log`: `Failed to load stored token from keyring, falling back to file: dial unix /nonexistent: connect: no such file or directory` and `You are not logged into Antigravity.`
- `akrogon run-check --name e2e-dbus-probe -- sh -c 'echo "$DBUS_SESSION_BUS_ADDRESS"'` printed `unix:path=/nonexistent`. The seat's shell has `unix:path=/run/user/1000/bus`.
- After the core was restarted and agy relaunched with `DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus` set inside the run-check command, agy opened signed in.

Nothing reported the signed-out state at launch. It was seen only on the agy screen.

## Location

`akrogon run-check` env: `src/run-check.ts:99` (`env.DBUS_SESSION_BUS_ADDRESS = 'unix:path=/nonexistent'` in `constructedEnv`), passed into the scope at `src/scope.ts:78`. The name is reserved in config (`src/config.ts:117`, rejected for `env`/`pass_env` at `src/config.ts:129-130`). Affected path: harness launches and `hc server start` run under run-check during live checks.

## Reproduction

1. Log agy in with keyring token storage.
2. `akrogon run-check -- hc server start` for a throwaway core, then `akrogon run-check -- hc run --bg ...` launching agy.
3. agy opens signed out.

Seen once with agy 1.5.3. Any program that keeps its login in the Secret Service is expected to behave the same (agent inference, only agy and earlier gh observed).

## Expected behavior

Not provided.

## Urgency

Each signed-out harness launch costs a counted paid session (the relaunch was session 5/8 of the leaf grant). A core started under run-check passes the dead bus to every terminal it later runs, so the whole core is affected until restarted. Known workaround: set the real `DBUS_SESSION_BUS_ADDRESS` inside the run-check command itself (lesson `learnings/LESSONS.md`). `pass_env` cannot carry it because config rejects the name.

## Suspected cause

Agent view, supported by code: `constructedEnv` cuts the session bus for every run-check child on purpose (`src/run-check.ts:99`), and `runUnitArgv` re-applies that cut value inside the systemd scope (`src/scope.ts:78`, `env ... DBUS_SESSION_BUS_ADDRESS=${cutBus} ...`). agy reads its stored token from the keyring over that bus, so the dial to `/nonexistent` fails and it falls back to signed out. Contributing conditions: the bus name is reserved in config (`src/config.ts:117,129-130`), so a repo cannot opt the bus back in, and nothing checks or reports a harness's sign-in state at launch, so the cost appears only after the paid session is spent.

Files read: `learnings/history/2026-11-07-run-check-hides-keyring.md`, `src/run-check.ts:90-105,470-496`, `src/scope.ts:40-81`, `src/config.ts:110-135`.

Not inspected: `hc` and agy source, how other harnesses store credentials (they started signed in, so presumably file storage). Would disprove: agy opening signed in under run-check with the cut bus.

Related reports: Tamdoma/akrogon#110 (closed, completed by docs bd996a7a "gh token storage under the cut session bus") is the same cut-bus mechanism hitting gh's keyring token. Its delivered fix was documentation for gh only, so it does not cover agy or harness launches. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50), `DBUS_SESSION_BUS_ADDRESS`, `keyring signed out`, `run-check dbus` (limit 10 each).

## Source: Tamdoma/akrogon#171

# run-check silently killed a herdr-app window its command detached with setsid -f

Source: Tamdoma/akrogon#171
URL: https://github.com/Tamdoma/akrogon/issues/171

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-11-07-run-check-ends-detached-window.md

Unverified intake.

## Observation

herdr-setup leaf update-check, implement pass, 2026-11-07, akrogon release 67f0b262. Slot A ran `akrogon run-check --name c1-probe-open -- herdrapp --session uc-probe`. `herdrapp` starts the window with `setsid -f herdr-app`, waits until `herdr-app status` answers, then runs `space.new`.

run-check printed `check c1-probe-open: 0`. Straight after, `HERDR_APP_HOME=~/.config/herdr-app-sessions/uc-probe herdr-app status` gave `Connection refused`, `pgrep -x herdr-app` listed only the operator's infra window, and `~/.local/state/herdrapp/uc-probe.log` was empty. The session's core (`herdr-core serve`, started through the window) and its socket were still there. run-check printed nothing naming the process it ended.

The same window opened from the plain Bash tool (`herdrapp session attach uc-probe`) stayed up, and a later `akrogon run-check --name c1-pass -- bin/herdr-update-check uc-probe` passed against it.

## Location

`akrogon run-check` on a held run: `src/run-check.ts:481` (command launched through `runUnitArgv`), `src/scope.ts:48-81` (`systemd-run --user --scope`), `src/run-check.ts:495` (`admission.end()` in `finally`), `src/admission.ts:374` (`stopRunUnits` on the run's units), `src/scope.ts:115` (guard that stops the scope when the wrapper pid dies). Logs: herdr-setup `issues/open/herdr-app/update-check/implementation/` (`check-c1-probe-open-*`, `check-c1-pass-*`).

## Reproduction

1. `akrogon run-check --name probe -- sh -c 'setsid -f sleep 600'`
2. After it exits 0, look for the `sleep` process.

Reported once with `herdrapp`. The minimal command above is agent-derived from the code, not run.

## Expected behavior

Not provided.

## Urgency

A step whose product is a process that must outlive the command (a window, a server) reports success while the process is already gone. The seat only finds out by probing afterwards, and the failure looks like a broken product rather than a wrapper effect. Known workaround: start that step outside run-check, then run the observation under run-check (lesson `learnings/LESSONS.md`).

## Suspected cause

Agent view, supported by code: a held run-check puts the command in its own transient systemd scope (`runUnitArgv`, `src/scope.ts:48-81`). `setsid -f` leaves the process group and session but not the cgroup, so the detached child stays in the scope. On exit the `finally` at `src/run-check.ts:493-496` calls `admission.end()`, which runs `stopRunUnits(...recordUnits(record))` (`src/admission.ts:374`), and `stopRunUnits` (`src/scope.ts:132-141`) runs `systemctl --user stop <unit>` with only a failure path, so every process left in the scope is killed with no message listing it. The guard (`src/scope.ts:115`) does the same if the wrapper dies. The comment at `src/run-check.ts:493-494` treats leftover processes as "work left draining", not as intended survivors.

Contributing: the history notes `herdr-core serve` survived while the window did not. Not checked why. A likely reason is that the core was started into a different cgroup through the window's own launch path, but this was not inspected.

Files read: `learnings/history/2026-11-07-run-check-ends-detached-window.md`, `src/run-check.ts:90-105,470-505`, `src/scope.ts:40-175`, `src/admission.ts:360-380`.

Not inspected: `herdrapp` and `herdr-core` launch code, the run's journal for the scope stop. Would disprove: a detached child surviving a held run-check's exit.

Related reports: none found. Tamdoma/akrogon#120 and #124 involve run-check killing work but describe timeouts and live-run cleanup, not detached children. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50), `run-check detached`, `run-check setsid`, `run-check scope kill` (limit 10 each).

## Agent findings

- 2026-12-06, akrogon door t126: run-check-truth takes src/run-check.ts before land-light-runs; land-light-runs may be cut tonight if its CPUWeight 10 load test fails (verbatim in issues/chart/seat-suite-fence/INTAKE.md `## Agent findings`).

## Source: operator 2026-12-07 (door t57w, full-autopilot switch-on and mid-pass instruction, verbatim; original in issues/chart/test-keep-reason/INTAKE.md)

OK, chart it all with consultants on full autopilot (active consultants in this tab), and close everything that needs to be closed

when you're done with each chart, run akrogon next
