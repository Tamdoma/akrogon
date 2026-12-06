# Intake: watch-unstick

## Scope

The watcher recovers a visibly stuck seat itself (#166 seed decision), in a way that also keeps #157's decision (no watch-side kill permission; fix in akrogon/hc). Held for handoff until suite-waits lands. Consolidated in issues/chart/lean-proofs/forks/consolidation.md.

## Provenance

- GitHub: Tamdoma/akrogon#166
- Operator: 2026-12-06 door t57w switch-on, verbatim in issues/chart/lean-proofs/INTAKE.md

## Source: Tamdoma/akrogon#166

# watch-issues only notifies when a seat hangs on a self-matching background wait loop (1h36m+), never unsticking it itself

Source: Tamdoma/akrogon#166
URL: https://github.com/Tamdoma/akrogon/issues/166

Origin repo: Gospodnja-Obnova/himne

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-01)

- Unsticking a seat that is visibly stuck is the watcher's job. When `watch-issues` sees a seat hung with concrete evidence, it acts on its own instead of notifying and waiting for the operator.
- Done when: a watch that meets this case (a seat idle at its prompt, held `working` by a background shell that can never finish) recovers the seat without operator action.

## Observation

Himne leaf `chord-fill-button`, phase `check.fix`, seat A (claude, hc `t9j`, session `personal`).

At 14:18Z the seat hit the host e2e lock (`another himne e2e run is in progress on this host`, from Himne `playwright.config.ts:9-16`) and queued this background shell to wait for it:

```
until ! pgrep -f "node .*playwright test" >/dev/null; do sleep 2; done; <run e2e>
```

It then ended its turn. The screen read `done 3:18 PM · 1 shell still running` with an empty prompt. `pgrep -af "node .*playwright test"` matched the loop's own bash (pid 741321, a child of the claude process 3285145) and no real Playwright process, so the loop could never end. The output file stayed at 0 bytes.

hc kept the seat `working` (observe: `A=t9j/working busy=0h36m`, then 0h56m, 1h16m, 1h36m). The transcript showed no new records after 14:18:46Z.

What the watcher did, following `skills/watch-issues/SKILL.md`:
- Fire 6: it found the self-match and ran `hc interrupt t9j --json`, which printed `{"key":"esc","outcome":"still_working"}`. Under the Busy rule a failed stop confirmation means notify instead of prompting, so it sent `akrogon notice`.
- Fire 7: it notified again, because the same seat still looping is "notified with the evidence, never stopped a second time".
- Fires 8 and 9: it reported only.

The leaf and its dependents (`chord-fill-bulk`, `editor-plain-words`) stayed stalled until the operator stepped in.

## Location

`skills/watch-issues/SKILL.md`: the `## Judge` Busy rule (stop keys, the confirmation step, "notify instead of prompting", "never stopped a second time") and `## Never` ("Kill an agent process.").

## Reproduction

1. A claude leaf seat starts a background shell whose exit condition is never met, here a `pgrep -f` pattern that matches its own command line, then ends its turn inside the same phase.
2. hc reports the seat `working` because of the live background shell.
3. The watch's `hc interrupt` returns `still_working`, so its confirmation fails. It notifies, and on later fires only reports.

Frequency: observed once, 2026-12-01.

## Expected behavior

The watcher recovers the seat by itself once it has concrete evidence: the child process is alive, the transcript has made no progress, and the wait condition can never become true. It does not leave the leaf stalled waiting for the operator.

## Urgency

High for unattended runs. One hung seat blocks its leaf and every leaf that depends on it for as long as nobody looks (1h36m+ here, with two downstream leaves). Workaround: the operator kills the hung child shell by hand (`kill 741321`). The claude seat then gets the shell's exit and resumes.

## Suspected cause

Agent view. The Busy rule only offers stop-then-prompt, and its confirmation needs hc status `idle` or `done`. A background shell keeps hc at `working`, so the confirmation can never pass. Every outcome then falls to "notify", and a repeat fire may not stop the seat again. `## Never` rules out the one action that would work, ending the hung child shell, which is not the agent. Contributing condition: the Himne e2e lock fails fast instead of waiting, which pushed the seat to write its own wait loop.

This differs from #157. #157 covered a seat whose phase had already advanced and was waiting for a prompt, and its fix makes a turn-ended seat idle for prompt delivery. Here the seat is still inside `check.fix` waiting for its own shell's exit notice, so prompt delivery does not help. #157's decision listed "watch permission to kill seat shells" as not in scope. The decision above reverses that for the watcher.

Files read: `/home/ivan/Work/infra/akrogon/skills/watch-issues/SKILL.md` (lines 47, 68), the installed copy `~/.akrogon/releases/0ca5d16934a828c8b7e261e742166e298192439c/skills/watch-issues/SKILL.md` (the installed release, not the destination source), Himne `playwright.config.ts:1-17`.

Not inspected: whether a second `esc`, or `hc keys` to the claude background-shell manager, would kill the shell from the seat's own UI. If one does, a steer without a process kill would also work.

Related reports: #157 (same `working`-while-shell-runs signal, different phase position and fix), #32 (watch cannot clear a seat stuck in herdr `blocked`, a different stuck state). Searched Tamdoma/akrogon, all states: `@me` reports since 2026-11-29 (limit 30, none), "watch-issues stuck seat" and "watch background shell" (limit 10 each).

## Agent findings

- The decision section counts (forks/seat-unstick-decision.md).
