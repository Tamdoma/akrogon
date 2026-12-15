# Implementation report: one-runtime

Base: 31464a4c (origin/main at pass start and at every refresh; branch never moved, no rebase needed).
Commits: 32634652 (one runtime per tier session), 31ebc512 (stale watch-live comment), 5b2480a9 (trailer-only empty commit citing the e2e test-file changes; no code change).
Head at handoff: 5b2480a92a7835a08306cefc137beee7d6fa5972 (tree identical to the verified 31ebc512).

## Changed files and reasons

- `tests/e2e/tier.ts`: `TierSession` gains `runtime = <real runtime>/<session name>` with its socket under it; `absent` checks the runtime folder. `startTier` creates the runtime with `bus` and `systemd` links before `openOnce`, starts the core in it (`coreEnv` sets `XDG_RUNTIME_DIR` to the session runtime and carries `AKROGON_HOME` = tier home), and `tier.runtime` is the session runtime. The per-kind link folder under `AKROGON_E2E_ROOT` and its socket link are gone. `openOnce` and `stopTier` run their `herdr` calls with the session runtime. `Tier.env` is gone (its only readers were the two deleted claude shims).
- `tests/e2e/window.e2e.ts`: the window `herdr --session` spawn runs with `engine.runtime`.
- `tests/e2e/notices.e2e.ts`: the window spawn runs with `notices.runtime` and gets an absolute `WAYLAND_DISPLAY` (real runtime joined with the desktop value) and `PULSE_SERVER=unix:<real runtime>/pulse/native`; the session stop runs with `notices.runtime`. `desktopEnv`, `pactl` and the herdr-app helpers keep the real runtime.
- `tests/e2e/door-reads.e2e.ts`, `tests/e2e/consultant-launch.e2e.ts`: the `claude` shim writes are gone; the `akrogon` shim stays.
- `tests/e2e/brake.e2e.ts`: the `--settings` env and the `<tier home>/config.yaml` rewrite are gone; the plain claude harness line goes straight to `startTier`. The `<root>/issues/config.yaml` write stays.
- `tests/e2e/watch-tier.ts`: the link runtime is `<coreRuntime>/rt`, covered by the existing cleanup and `absent`. The 107-byte guard is gone. The core runtime keeps no `systemd` link.
- `tests/e2e/watch-live.e2e.ts`: `launchEnvFor` drops its `XDG_RUNTIME_DIR` entry; `tmpdirGuard` drops its socket-length check; the stale socket-length comment over `AKROGON_E2E_ROOT` is updated (31ebc512).
- `tests/e2e/watch-consults-body.ts`: the watcher env drops its `XDG_RUNTIME_DIR` and `DBUS_SESSION_BUS_ADDRESS` entries; the watcher inherits the core's values.
- `learnings/LESSONS.md`: the "Tier root socket length" line is removed.
- `learnings/history/2026-12-13-tier-root-socket-length.md`: gains its closing `Applied 2026-12-14 by tests/e2e/tier.ts:28: ...` line.

## Refresh

Fetched `origin` before the first step and again before verify. Prior base 31464a4c, new base 31464a4c (unchanged); prior head 31464a4c, new head 31ebc512 after the two commits. No rebase was needed and no refresh moved the branch.

## Proof results

Base reds are quoted in plan.md (Red run, log `check-criteria-red-...952511.log`). Green runs:

- Criteria 1, 2, 4 (recorded driver, commit 32634652): `check criteria-green: 0 /home/ivan/Work/infra/akrogon/issues/open/tier-runtime/one-runtime/implementation/check-criteria-green-1797284736188-1003260.log`. Quotes: `crit2-xdg: OK XDG_RUNTIME_DIR=/run/user/1000/akr-e2e-onert`, `crit2-akrogon-home: OK`, `crit2-wait-names: OK`, `crit4a-exit0: OK exit=0` with version `2.1.346 (Claude Code)`, `CRIT4B skipped: Tier.env gone (post-fix era)`, `CRIT1-TIER akrogon notice code=0` at the 100-byte paper link path, `CRIT1-WATCH akrogon notice code=0`, all `stopTier`/`stopWatchTier` leftovers `[]`.
- Criterion 3 (stand-in watch cell, commit 32634652, watch root 39 bytes, shape `shell`, `WATCH_TICK_SECONDS=10`): first attempt `check watch-standin-green: 1 .../check-watch-standin-green-1797284742114-1006132.log` failed before any test because the root directory did not exist (`ENOENT ... lstat` at module load); root recreated empty and rerun green: `check watch-standin-green2: 0 /home/ivan/Work/infra/akrogon/issues/open/tier-runtime/one-runtime/implementation/check-watch-standin-green2-1797284843010-1006397.log`, wall time 90.38s, `(pass) watch standin cell: criteria 1-9 and 12 end to end`. The cell's teardown asserts `absent` empty; the driver watch case on the same session `akr-e2e-watch` ran before it and left `[]`, so a second start on the same session name is shown.
- Criterion 5 (window tier): deliberate break first (G8) — the window spawn's `XDG_RUNTIME_DIR: engine.runtime` override reverted to the real runtime, uncommitted on 32634652: `check window-break-red: 1 .../check-window-break-red-1797285003125-1009960.log`, wall time 137.11s, red at `expect(opened).toBe(true)` (`app(['ls'])` never succeeded). Break reverted with `git checkout`, leftovers checked absent. Green on the final head 31ebc512: `check window-green: 0 .../check-window-green-1797285031588-1014437.log`, `(pass) window tier: tabs by labels, names, focus kept, closed-window adoption, app home, tab close, consultant placement`; the tier's own teardown asserts no session paths remain.
- Criterion 4, kept-files sentence: grepped kept e2e files after the edits — no shim is written under a real harness name; the only harness-named writes left are watch-consults-deadline's fake `pi`/`agy` (stated exception). No `akre2e-rt` or `tier.env` reference remains in `tests/e2e/`.
- Criterion 6: read in the diff (above).

## Checks and the inconsistent test

`akrogon verify` on 31ebc512 (verified head; 5b2480a9 adds only trailers), first run red: `check-test-1797285203352-1015907.log`, 1705 pass / 1 fail, wall time 158.22s for the test command. The one failure, `criterion 2: a dirty refusal lists the first 20 files with the total count` in `tests/first-allocation.test.ts` (expected 20 `u\d\d` matches in stderr, received 24), touches no file in this diff. Retry of that single test through run-check: `check first-alloc-retry: 0 .../check-first-alloc-retry-1797285225146-1381680.log`. Marked inconsistent (both logs kept). `akrogon verify` rerun on the same head: green — `verify format: 0 .../check-format-1797285230224-1382048.log`, `verify typecheck: 0 .../check-typecheck-1797285233249-1382048.log`, `verify test: 0 .../check-test-1797285391457-1382048.log`, `verify leaf 31ebc512...: green`.

## Known limitations

- Paid tiers were not run (door-reads, consultant-launch, brake, real-harness watch cells, the notices tier run): per the design, criteria 1, 2 and 4 cover their changed lines through the free recorded runs, and the rest rests on typecheck and format. notices.e2e's edits and watch-consults-body's dropped env entries are read in the diff.
- Criterion 4b's base shim-loop red is quoted at plan time (plan.md); after the fix the case is skipped inside the driver because `Tier.env` no longer exists.
