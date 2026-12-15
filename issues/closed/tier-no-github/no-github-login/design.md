# Design: no-github-login

## Binding decisions, verbatim

### How a tier's programs are refused by GitHub (issues/chart/tier-no-github/forks/block.md)

A's picks (Full autopilot), 2026-12-15:

Q1: B1. Reason: the smallest entry that removes the login from everything the core starts, gh and git alike (signpost 2a, standing value: less code). Rejected B2: leaves git open and adds a file. Rejected B3: code with no gap to cover. l9's dissent is dropped on a verified ground: the paths it names are akrogon's own calls, and they reach GitHub only for a leaf with `sources` or a repo with a GitHub destination, which no tier fixture has (grep of tests/e2e, src/rescue-seeds.ts `fileSeeds`).

Q2: L1. Reason: the defect is one rule with two copies, so one copy goes. The shared function takes the session name and runtime, not a whole TierSession (l9 1.2, x6 R1). The watch core getting AKROGON_HOME closes a fallback to the real ~/.akrogon. Rejected L2: a third tier could miss it.

No kept test: the entry is one constant, and the tiers are outside `test`.

### Session signposts (A, issues/chart/tier-no-github/forks/signposts.md), the picks that bind this leaf

- 2a: fix at the shared cause, for agents that follow their normal instructions. No sandbox against deliberate evasion.
- 3a: keep recorded guarantees.
- 4a: free proofs. No paid run.

### Exclusions

- A refusing `gh` on PATH, an attempt log, a GitHub check in `stopTier` or `stopWatchTier`: rejected in the fork above.
- ssh to GitHub, Discord, connectors and Chrome stay reachable from a tier. Nobody owns closing them.
- The land service, the verify service and akrogon calls nested in run-check drop `GH_TOKEN` and can reach the login (`src/land.ts`, `src/verify.ts`, `src/shell.ts` `credentialEnv`). They call `gh` only for a leaf with `sources` or a repo with a GitHub destination. No tier fixture has either. Production code is not changed, and the report must not claim these are blocked.
- `tests/hc-fixture.ts` and `tests/isolation.ts`: they start stand-ins only.
- The lesson "Live tier review (2026-12-13)" in learnings/LESSONS.md stays. It asks a reviewer to check the effects of nested workflows, and the routes above stay open, so this leaf is not its complete stop.

## Standing design

Installed path: /home/ivan/.akrogon/releases/6a0adadb51586c622efaa8e855f0ed77b4c4bde3/skills/chart-issues/assets/standing-design.md

How its rules apply here:

- Criteria 1 to 3 need a real core, so the proof is a recorded run: a throwaway `bun test` file kept outside the worktree, run from the worktree through `akrogon run-check`, never committed. It imports the worktree's `tests/e2e/tier.ts` and `tests/e2e/watch-tier.ts` by absolute path, starts each tier with a free fake harness, runs the commands in a terminal of that tier's core (`tier.hc(['run', ...])`) and stops the tier. It runs as a `bun test` file because the `tests/isolation.ts` preload makes the tier's window headless. The base run uses a base checkout of the same files.
- The commands must run in the core's terminal. The test process itself has another environment, so a result there proves nothing.
- Session ownership. `startWatchTier` takes no lock, so the throwaway file calls `await holdSession()` at module level, as `watch-live.e2e.ts` does, and keeps it through teardown. Without it, `stopWatchTier` can kill another run's slice. Each tier is stopped in a `finally`, and the returned leftovers are checked to be empty. The watch session `akr-e2e-watch` and each `startTier` session name are shared resources, so the base run, the changed run and the criterion 4 cell run one after another. `AKROGON_E2E_SESSION` accepts only `akr-e2e-watch` or `akr-d<digits>`. Both start functions need `AKROGON_E2E_ROOT` (an existing folder) and `AKROGON_E2E_OUT`.
- No token may be printed or kept. For `gh api user`, keep only the exit code and, on failure, the HTTP status from its error line. For the credential lookup, print inside the terminal only one of: lookup failed, empty, same as the fixed word, different and non-empty. A failed or empty lookup on the base is not the red.
- `gh api user` is a read. Run no command that writes to GitHub, on the base either.
- Criterion 4 is a recorded run of the existing free cell. Its usage is in the header of `tests/e2e/watch-live.e2e.ts`. Shape `shell` covers the launch script, the shim and the paused start. The session's lock file `/run/user/<uid>/akr-e2e-watch.lock` stays by design and is never deleted.
- No kept test. The entry is one constant, and these files are outside the `test` check.
- No paid tier runs (brake, consultant-launch, door-reads, kinds, seat-reset, codex-placement, watch-stop, watch-consults, real watch-live cells). They get the entry through the same two functions.

## Leaf architecture

Owned surfaces: tests/e2e/tier.ts, tests/e2e/watch-tier.ts.

States this change alters, and who relies on them:

- `coreEnv` in tier.ts. Consumers: the server start, `hc`, `rpc` and the `akrogon` env in `startTier`. `HOME` and `DBUS_SESSION_BUS_ADDRESS` keep their values, because agy's login and the user scopes need them.
- `coreEnv` in watch-tier.ts. Consumers: the server start, `hc`, `rpc`, and `akrogonEnv`, which spreads it and then sets its own `HOME`, `PATH`, `AKROGON_HOME` and `XDG_RUNTIME_DIR`. The `akrogon` shim writes `akrogonEnv` out in single quotes, so the fixed word holds no quote.
- `XDG_RUNTIME_DIR` of the watch core stays `coreRuntime`. The watch tier's `runtime` (`<coreRuntime>/rt`) is the client's and is not passed to `coreEnv`.
- `AKROGON_HOME` in the watch core. `launchEnvFor` (watch-live.e2e.ts), `watcherEnv` (watch-consults-body.ts) and the shim already set the same value, so only terminals without an override change.
- `launchEnvFor` and `watcherEnv` add variables through `env` and clear none, so a watcher inherits `GH_TOKEN` from the core.

Dependencies: none.
