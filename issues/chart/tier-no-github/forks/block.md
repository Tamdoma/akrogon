# How a tier's programs are refused by GitHub

## Question

Q1. What stops a program started by a live e2e tier from using the operator's GitHub login?

Research: tier 2, own code and a probe, tests/e2e/tier.ts and tests/e2e/watch-tier.ts at 6a0adadb, gh 2.107.0, read 2026-12-15. Both cores get the real home and the real session bus, and gh reads its token from the keyring over that bus. gh ranks a non-empty GH_TOKEN above the keyring (https://github.com/cli/cli/blob/v2.107.0/internal/config/config.go#L344-L376). It removed the empty config folder as an option, because git's helper still got a working token.

- B1. Set `GH_TOKEN` to a fixed invalid word. Reason: one entry, covers gh by any path and git over https. Cost: the refusal comes from GitHub as a 401, and a program can unset it.
- B2. Put a refusing `gh` first on PATH. Reason: no network call. Cost: a new executable and PATH wiring at three places, and git's helper calls /usr/bin/gh by absolute path, so git stays open.
- B3. Both, with an attempt log that fails the tier. Cost: the most code, and a refused filing fails an unrelated run.

Q2. Where does the entry live?

Research: same files. The watch tier repeats the seven entries of `coreEnv` in tier.ts and already imports from it.

- L1. Export `coreEnv` from tier.ts and have the watch tier spread it. Reason: one definition, less code. Cost: the watch core also gets AKROGON_HOME.
- L2. One line in each copy. Cost: the rule lives twice.

### Carries

Session signposts (signposts.md `## Taken`): 2a fix the shared cause and no sandbox, 4a free proofs.

## Findings

- Both tiers are reached by the trigger, production code and the unit fixture are not (map d6, p6, v5, w1; slots/merged/map.md).
- The land and verify services drop GH_TOKEN and reach the real bus. They call gh only for a leaf with `sources` or a repo with a GitHub destination, and no tier fixture has either (map-rebuttal a5 P1, x6 R3).
- Both watcher launches and the watch akrogon shim already set the same AKROGON_HOME, and the stand-in reads none (map-rebuttal a5 P2).
- Standing dissent, map-rebuttal l9 1.1: also put a refusing gh on PATH, because land, verify and nested akrogon calls drop the variable.

## Charting proofs

- 2026-12-15, hc 0.1.23, gh 2.107.0, throwaway hc session akrprobe214 started with the `coreEnv` shape, operator's own login, no credential value printed. Commands in a terminal of that core: `gh api user`, `gh issue list -R Tamdoma/akrogon`, and `git credential fill` for github.com with the returned value sent to api.github.com/user. Without the variable: exit 0, exit 0, HTTP 200. With `GH_TOKEN=akrogon-e2e-no-github`: exit 1 (HTTP 401), exit 1, HTTP 401. Cleanup: core stopped, runtime and core state absent on read-back. Limits: not run through `startTier` or `startWatchTier`, no harness started.

- 2026-12-15, same versions, agy 1.5.30, same throwaway session with `GH_TOKEN=akrogon-e2e-no-github` and the runtime's `bus` and `systemd` links: `agy models` exit 0, `systemd-run --user --scope true` exit 0, `gh api user` exit 1, git's helper gives back the fixed word. Cleanup: core stopped, runtime and core state absent on read-back. Limits: no claude, codex or pi login tried, no paid call.

- 2026-12-15, 6a0adadb, the free stand-in watch cell (`AKROGON_E2E=watch-live`, kind standin, shape shell, tick 10) through `akrogon run-check`: `1 pass, 0 fail, 46 expect() calls`, 90 s. Core runtime and core state absent on read-back. Limits: shape root and the changed environment not run.

## Taken

A's picks (Full autopilot), 2026-12-15:

Q1: B1. Reason: the smallest entry that removes the login from everything the core starts, gh and git alike (signpost 2a, standing value: less code). Rejected B2: leaves git open and adds a file. Rejected B3: code with no gap to cover. l9's dissent is dropped on a verified ground: the paths it names are akrogon's own calls, and they reach GitHub only for a leaf with `sources` or a repo with a GitHub destination, which no tier fixture has (grep of tests/e2e, src/rescue-seeds.ts `fileSeeds`).

Q2: L1. Reason: the defect is one rule with two copies, so one copy goes. The shared function takes the session name and runtime, not a whole TierSession (l9 1.2, x6 R1). The watch core getting AKROGON_HOME closes a fallback to the real ~/.akrogon. Rejected L2: a third tier could miss it.

No kept test: the entry is one constant, and the tiers are outside `test`.
