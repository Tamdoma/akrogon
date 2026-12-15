# Intake: tier-runtime

## Scope

The e2e tier runtime and its harness shim: the tier runtime folder path length (#211), the claude shim exec target looping with the omarchy agent-account dispatcher (#213), and hc calls inside the shimmed door failing to name their caller, which crashes exchange.ts collect (#210). Grouped by A at Open: all three are faults of the tier runtime folder and the shim startTier and the paid drivers build, in Tamdoma/akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#210
- GitHub: Tamdoma/akrogon#211
- GitHub: Tamdoma/akrogon#213
- Operator: door session 2026-12-14, switch-on words below

## Source: Tamdoma/akrogon#210

# chart-issues exchange.ts collect crashes with JSON Parse error: its spawned hc wait --children any gets no terminal identity (needs_target)

Source: Tamdoma/akrogon#210
URL: https://github.com/Tamdoma/akrogon/issues/210

Origin repo: akre2e (registered akrogon e2e repo; origin is a local path, `/var/tmp/akr-1000/5d20/d816db4a/s/akr-e2e-clean-start-fresh-home/remote.git`, no GitHub identity)

Unverified intake.

## Observation

In the chart-issues door (akrogon worktree `clean-start`), `bun skills/chart-issues/scripts/exchange.ts collect --chart <chart> --batch signposts-research --mode no --deadline 560`, run from the door terminal t1 (`HC_TERMINAL_ID=t1`) with cwd at the registered root, exits 1 immediately (same second) while a door-created consultant (t2) is outstanding:

```
SyntaxError: JSON Parse error: Unexpected EOF
      at collect (skills/chart-issues/scripts/exchange.ts:620:40)
```

The `run` form fails the same way right after a successful `start:claude,claude-haiku-5-5,high` seat start (consultant started at t2). Three collect reruns failed identically.

`hc wait --children any --json --timeout 3` spawned through `spawnCaptured` from `src/shell.ts` (a one-off bun script run from the same door shell) returned:

```
{"code":7,"killed":true,"stdout":"","stderr":"{\"error\":{\"hint\":\"run it inside a terminal, or name the parent\",\"kind\":\"needs_target\",\"message\":\"whose children?\"}}\n"}
```

The same `hc wait --children any --json --timeout 5` run directly in the door's shell returned valid JSON listing child t2. `hc wait --children any --json` run directly later returned t2's `done` message normally, so the exchange was finished by hand.

## Location

`skills/chart-issues/scripts/exchange.ts` collect loop (line 610-620), `src/shell.ts` `spawnCaptured`/`spawnFiles`. Chart readme-checks in akre2e, 2026-12-13.

## Reproduction

1. From a door terminal inside hc, start a consultant with `exchange.ts run ... --seat B=start:claude,<model>,high`.
2. While it is working, run `exchange.ts collect` for the batch.
3. collect exits 1 at exchange.ts:620 every time.

## Expected behavior

collect waits on the door's children and returns a `collected` receipt when the consultant reports.

## Urgency

Every door exchange with a door-created consultant fails at collect, so the exchange runner cannot be used for any consultant batch. Workaround: run `hc wait --children any --json` directly in the door's shell, read the return file, and update the batch state and `seats.yaml` by hand.

## Suspected cause

No supported hypothesis on why hc cannot resolve the caller. Agent view: `hc wait` spawned via `Bun.spawn` in `spawnFiles` (stdin `ignore`, stdout and stderr to files, env inherited) does not resolve the calling terminal and exits 7 with `needs_target`, while the same command in the door's shell resolves it. exchange.ts:620 then parses the empty stdout without checking the exit code, which turns the hc error into the `Unexpected EOF` crash. `hc wait --help` says the TERMINAL argument names whose children to wait on (default: the caller); exchange.ts does not pass the door address it already holds (`door`, from `HC_TERMINAL_ID`).
Whose view: agent.
Files read: `skills/chart-issues/scripts/exchange.ts` (header, lines 590-625), `src/shell.ts` (`spawnFiles`, `spawnCaptured`), in worktree `/home/ivan/.akrogon/worktrees/akrogon/clean-start` (a worktree of this repo, revision not recorded).
Not inspected: how hc resolves its caller (tty, parent process chain or env); whether stdin `ignore` or file-backed stdout is the trigger. Passing the door address as the TERMINAL argument, or running with an inherited stdin, would confirm or disprove.
Related reports: none found (searched Tamdoma/akrogon, all states: own reports since 2026-12-11, limit 30; "exchange.ts hc wait", limit 10; "needs_target", limit 10).

## Source: Tamdoma/akrogon#211

# e2e tier case fails every hc call when its runtime under the seat TMPDIR pushes the herdr-core socket path past 107 bytes

Source: Tamdoma/akrogon#211
URL: https://github.com/Tamdoma/akrogon/issues/211

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-12-13-tier-root-socket-length.md

Unverified intake.

## Observation

In the clean-start tier (`tests/e2e/clean-start.e2e.ts`), run with `AKROGON_E2E_ROOT=$(mktemp -d "$TMPDIR/cs-XXXX")` and the seat's `TMPDIR` at `/var/tmp/akr-1000/5d20/d816db4a`, the `fresh` case passed and the `superseded` case failed. Every hc call through the case's scratch runtime returned `the socket path for session "akr-e2e-clean-start" is too long here (112 bytes; this system allows 107)`. The paid claude door could not start its consultant (`akrogon seat` refused with `uniqueness unknown`), stopped before its signposts round, and the case ran 40 minutes to its `until` bound (`superseded-round not reached in 2400000 ms`).

## Location

`tests/e2e/tier.ts` `startTier` (scratch runtime at `resolve(leafTemp, 'akre2e-rt-${kind}')`, line 133, the session socket linked at `<runtime>/herdr-core/<session>.sock`, line 161). Observed in leaf autopilot-lean/clean-start, run-check `clean-start-tier` run 0a13e4b3 on head 9e2ea150.

## Reproduction

`XDG_RUNTIME_DIR=$TMPDIR/cs-NNcY/akre2e-rt-superseded HC_SESSION=akr-e2e-clean-start hc ls` refused at 112 bytes. The same with `$TMPDIR/s/akre2e-rt-superseded` was accepted. Every time, for a root this long and this kind name.

## Expected behavior

Not provided.

## Urgency

A paid live case burns its whole bound (40 minutes here) before failing on a cause visible before any paid start. Workaround: a shorter `AKROGON_E2E_ROOT` (`$TMPDIR/s` passed both cases).

## Suspected cause

Supported hypothesis (agent): the socket path length is `<root>/akre2e-rt-<kind>/herdr-core/<session>.sock`, so the longest kind name in a tier file sets the bound, and a `mktemp` root under a long per-session `TMPDIR` leaves little room. The tier's run comment only says `<short temp>`, and nothing in `startTier` measures the path before the paid door starts.
Whose view: agent.
Files read: `tests/e2e/tier.ts` (startTier, lines 118-196), `tests/e2e/clean-start.e2e.ts`, the run's kept log and screen.
Not inspected: herdr-core's exact path composition (the 112-byte figure is its own message).
Related reports: none found (Tamdoma/akrogon, all states, "socket path too long" and "tier socket", limit 10; own reports since 2026-12-11, limit 50).

## Source: Tamdoma/akrogon#213

# e2e tier claude shim loops with omarchy agent-account dispatcher, so the paid door never starts (door-reads, consultant-launch)

Source: Tamdoma/akrogon#213
URL: https://github.com/Tamdoma/akrogon/issues/213

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-12-13-tier-shim-account-dispatcher-loop.md

Unverified intake.

## Observation

In leaf lean-fixes/exchange-fixes (criterion 5 live run, 2026-12-13), a throwaway driver wrote a `claude` shim into a tier bin folder placed first on the tier core's PATH, exec'ing the path `Bun.which('claude')` returned: `~/.local/state/omarchy/agent-accounts/bin/claude`. That dispatcher runs `omarchy-agent-account-exec claude`, which execs the first `claude` on PATH whose path does not contain `/omarchy/agent-accounts/bin/`, which is the shim again. The door terminal's foreground stayed `/bin/bash /usr/bin/omarchy-agent-account-exec claude ...`, its screen stayed empty, no transcript was written, and the driver failed its transcript lookup after 2 minutes. With the shim folder moved under a path containing `/omarchy/agent-accounts/bin/`, the same door showed the claude folder-trust dialog (foreground `/usr/lib/claude-code/claude`).

The kept paid e2e drivers write the same shim pattern: `tests/e2e/door-reads.e2e.ts:140-144` and `tests/e2e/consultant-launch.e2e.ts:140-144` write `#!/bin/sh ... exec <Bun.which('claude', { PATH: tier.env.PATH })> "$@"` into `bin/claude`, where `bin` is a plain tier folder that `startTier` puts first on the core's PATH.

## Location

tests/e2e/door-reads.e2e.ts, tests/e2e/consultant-launch.e2e.ts (tier `claude` shim), on a machine with omarchy agent accounts.

## Reproduction

The exchange-fixes driver reproduced it on every start (evidence below). door-reads and consultant-launch were not run in this pass. Their shim has the same shape, so they are expected to hang the same way on this machine.

## Expected behavior

The tier's claude door and consultants start, with the shim's environment applied.

## Urgency

The paid tier runs spend their minute bound on a door that never starts. Known workaround: put the shim folder under a path containing `/omarchy/agent-accounts/bin/` (the dispatcher then skips it and finds the real CLI), or exec the real CLI directly.

## Suspected cause

Supported hypothesis (agent): `omarchy-agent-account-exec` (`/usr/bin/omarchy-agent-account-exec`) runs `type -aP "$provider" | grep -vF /omarchy/agent-accounts/bin/` to find the real CLI. A shim named `claude` earlier on PATH, outside that path, is found first, and the shim execs the dispatcher again. The contributing condition is that `Bun.which('claude')` returns the dispatcher, not the real CLI, on this machine.
Whose view: agent.
Files read: /usr/bin/omarchy-agent-account-exec, ~/.local/state/omarchy/agent-accounts/bin/claude, tests/e2e/tier.ts (startTier PATH), tests/e2e/door-reads.e2e.ts, tests/e2e/consultant-launch.e2e.ts.
Evidence: issues/open/lean-fixes/exchange-fixes/implementation/check-exchange-live-1797178153914-944369.log (transcript null); free door probes check-exchange-live-door-probe-1797178231797-1146590.log (foreground in the dispatcher, empty screens) and check-exchange-live-door-probe-1797178281082-1180714.log (trust dialog after the move).
Not inspected: door-reads and consultant-launch were not run; machines without omarchy agent accounts are unaffected.
Related reports: Tamdoma/akrogon#211 (another tier setup fault: socket path length, different mechanism). Searched Tamdoma/akrogon all states: "tier shim claude" and "agent-account dispatcher" (limit 10 each, none found), plus this account's reports since 2026-12-11.

## Source: operator 2026-12-14 switch-on

Okay, I want you to chart all six. Slot B consultant will be GPT-6.3 Astra inside of the Pi harness with high effort, and slot C will be Claude Fable 5.2 high effort in Claude code. Slot D should be AGY Neon X High. Full autopilot mode. Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it. When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent

## Agent findings


Shared opening map (2026-12-14, all five session charts, consultants B C D plus A): issues/chart/collect-wake/slots/merged/map.md, this chart's section plus `## Rebuttal: map-rebuttal`, whose outcomes supersede the first pass where they differ. Signposts research: issues/chart/tier-runtime/slots/merged/signposts-research.md.
