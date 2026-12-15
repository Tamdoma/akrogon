# Intake: leftover-core

## Scope

One leftover hc core no longer turns later test runs red. One of two charts of this door session (leftover-core, fix-rounds-key).

## Provenance

- GitHub: Tamdoma/akrogon#217
- Operator: door t65r, 2026-12-15

## Source: Tamdoma/akrogon#217

# One hc core left by an interrupted test run makes every later real-core test fail with 'hc daemon still running after server stop'

Source: Tamdoma/akrogon#217
URL: https://github.com/Tamdoma/akrogon/issues/217

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

After a `bun test` run of `tests/watch-timer.test.ts` was interrupted, one hc core (session `aktc0dz-3`) kept running with `XDG_RUNTIME_DIR=/run/user/<uid>/aktc0dz-3`, not the `core` folder under it. Every later test that starts a real core then failed after 90 seconds with `hc daemon still running after server stop`, naming that old session. 18 tests failed in `hold-retired.test.ts` and `watch-timer.test.ts`, on a documentation branch and on main alike.

## Location

`tests/hc-fixture.ts`, `sweepAbandoned` and `stopDaemon`

## Reproduction

Seen once on 2026-12-15 at d7be566b, hc 0.1.23, bun 1.4.5. The failing state repeated in three runs until the core was stopped. `HC_SESSION=aktc0dz-3 XDG_RUNTIME_DIR=/run/user/<uid>/aktc0dz-3 hc server stop` stopped it at once, and the same twelve test files then went from 18 fail to 218 pass, 0 fail. How the core came to start in the outer folder was not reproduced.

## Expected behavior

A core left by a dead test process does not block later test runs.

## Urgency

Medium. It turns every verify and land run on the machine red until someone stops that core by hand. Workaround: the stop command above, with the session named in the error.

## Suspected cause

Supported hypothesis: `sweepAbandoned` finds the dead owner's folder and calls `stopDaemon` with the `core` folder as runtime. A core that listens in the outer folder is found by its `HC_SESSION`, but `hc server stop` looks in `core`, reaches nothing and answers `stopped:false`, so the sweep waits its 90 seconds and throws before the test starts.
Contributing condition, not proven: an hc call on the outer folder's socket link after the real core had died started a new core there, as the `discard` comment in the same file warns.
View: agent.
Files read: tests/hc-fixture.ts, the environment and socket folder of the leftover process, the three red logs.
Not inspected: the hc source, and the exact moment of the interruption.
Related reports: none found. Searched Tamdoma/akrogon, all states, "hc daemon server stop" and "sweepAbandoned leftover core" limit 8, and this account's reports since 2026-12-13 limit 20.

## Source: operator 2026-12-15

"chart them on autopilot. Use only slot b consultant, delete the rest."

Earlier in the same door session, on the two issues before these: "We need to fix the 2 Issues that just came in use the same consultants and do it on full autopilot mode."

## Agent findings

Premise holds at 2bfbb594. The report's suspected cause is confirmed and its unproven condition reproduced: forks/own-folder.md `## Charting proofs`.
