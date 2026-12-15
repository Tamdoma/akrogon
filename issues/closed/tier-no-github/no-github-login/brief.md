# Brief: no-github-login

## What

Both e2e tier setups start their core with one shared environment, and that environment makes GitHub refuse a program that inherits it, through `gh` and through git's `gh` login helper for github.com. The design's exclusions name the routes this leaves open.

- `tests/e2e/tier.ts`: `coreEnv` gets `GH_TOKEN: 'akrogon-e2e-no-github'`. It is exported, and its session parameter needs only `name` and `runtime`.
- `tests/e2e/watch-tier.ts`: the local environment (renamed, or the import aliased, since both are called `coreEnv`) spreads the exported one (session name, `coreRuntime`, `corePath`, `home`) and keeps only its own entries, `STANDIN_DIR` and `AKROGON_RUN_SLICE`. Its seven repeated entries go. The watch core gains `AKROGON_HOME` this way.

## Why

A live door in the `startTier` tier followed its normal filing instructions and opened a real issue in Tamdoma/akrogon (#210, reported as #214). Both tiers give their core the operator's real home and session bus, because the model logins need them. `gh` reads its token from the keyring over that same bus. `gh` ranks a non-empty `GH_TOKEN` above the keyring, and git's `gh` helper does too, so a fixed invalid word blocks both. The rule exists in two copies today, so one copy goes.

## Done-criteria

1. In a terminal that the `startTier` core starts, `gh api user` fails with HTTP 401, and git's credential lookup for github.com succeeds and gives back the fixed word. Red on the base: `gh api user` exits 0, and the lookup succeeds with a non-empty value that is not the fixed word.
2. The same holds in a terminal that the `startWatchTier` core starts, with the same red on the base. That terminal also shows the tier's `AKROGON_HOME`, which is unset on the base.
3. In the criterion 1 terminal, `agy models` and `systemd-run --user --scope true` both exit 0.
4. The free stand-in watch cell in shape `shell` (`AKROGON_E2E=watch-live AKROGON_E2E_KIND=standin AKROGON_E2E_SHAPE=shell WATCH_TICK_SECONDS=10`) passes, and afterwards the session's core runtime and core state are gone. It passes on the base too.
