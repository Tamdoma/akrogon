# Design: one-runtime

## Binding decisions, verbatim

### Where the tier's runtime lives and how harness terminals get the tier's values (issues/chart/tier-runtime/forks/runtime.md)


A's picks (Full autopilot), 2026-12-14:

Q1: O1. Reason: one runtime removes the split behind #210, the long path behind #211 and the shim behind #213 at once, for every harness, and deletes code (two shims, a settings env, the per-kind link folder and its socket link); signposts 3a, 5a, 7a and the operator's less-code instruction. The window-tier finding is handled inside O1 by giving herdr calls the tier runtime (P3). Rejected O2: keeps two views and lets a door's akrogon list the operator's sessions. Rejected O3, O4: claude-only, keep the split.

Q2: W1. Reason: the same triggers reach the watch tier (signposts 3a); each edit removes code or moves a path. Rejected W2: leaves known faults.

Final shape after runtime-final-check-1 (slots/merged/runtime-final-check-1.md, all points carried, 2026-12-14):

- TierSession gains `runtime = <real runtime>/<session name>`, its socket under it, and `absent` checks the runtime folder.
- startTier creates the runtime with `bus` and `systemd` links before `openOnce`, starts the core in it with AKROGON_HOME = the tier home, and the controller uses the same runtime; the per-kind link folder and its socket link go.
- The `herdr` launcher calls on a tier session (tier.ts openOnce and stopTier, window.e2e.ts:125, notices.e2e.ts:160 and :191) run with the tier runtime; herdr-app CLI helpers stay as they are.
- notices.e2e passes its window an absolute `WAYLAND_DISPLAY` and `PULSE_SERVER=unix:<real runtime>/pulse/native`; tier.ts links no display or audio entry.
- Both claude shims, `Tier.env` if it has no reader left, and brake's settings env and config rewrite go.
- watch-tier's link runtime moves to `<coreRuntime>/rt`; the guards at watch-tier.ts:182 and watch-live.e2e.ts:778 go; launchEnvFor and watch-consults-body.ts:230, :233 drop their runtime and bus entries.

The corrections narrow O1 (display and audio leave tier.ts) and fix W1's placement; the next check of this shape is the leaf review.

### Session signposts (A, issues/chart/tier-runtime/forks/signposts.md), the picks that bind this leaf

- 3a: fix at the cause and every site the same trigger reaches. Remove the problem class by construction where an existing pattern in the repo already does (short runtime under the real runtime dir, no harness shim). Touch nothing the trigger does not reach.
- 4a: free reproduction and recorded evidence first. Run a paid tier only for a criterion whose property no free run shows. This leaf has none.
- 5a: fix each cause where it lives. Test-only causes stay in test code.
- 7a: prefer the route that avoids depending on third-party behaviour, here the omarchy dispatcher. Otherwise depend only on behaviour a recorded probe observed.

### Operator instruction (2026-12-14, every handed chart)

"Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it."

### Exclusions

- exchange.ts collect's `hc wait --children any` parse (#210's crash site) was replaced by collect-wake/event-wake, merged 2026-12-14. It is not this leaf's.
- tier.ts `rpc` and other hc stdout parses that skip the exit check: no reported trigger reaches them. Not this leaf's.
- Merging `startTier` and `startWatchTier`: adjacent refactor. Not this leaf's.
- The lesson "Tier shim and agent-account dispatcher" (learnings/LESSONS.md) stays. A throwaway driver can still write such a shim, so this leaf does not stop it on every reachable path.
- The lesson "hc wait under a tier runtime" (learnings/LESSONS.md, history 2026-12-13-tier-runtime-hc-wait-caller.md, report #210) stays. The split stays reachable in the watch tier's akrogon shim and in throwaway drivers.
- The notices tier run (`AKROGON_E2E=notices`). It opens a visible window and plays a sound on the operator's desktop, and this leaf carries no operator grant for that. Its display and audio connections are proven at charting (readiness proof 3). The full run is the operator's waiting step in issues/chart/tier-runtime/CHART.md. notices.e2e's edits are read in the diff.
- watch-consults-body.ts's two dropped env entries are read in the diff. Its run starts a pi watcher, which is paid.

## Standing design

Installed path: /home/ivan/.akrogon/releases/11ef3972442a0a185ae34344ccf31fd6666987d4/skills/chart-issues/assets/standing-design.md

How its rules apply here:

- Criteria 1, 2 and 4 are fixed bugs or new behaviour in tier setup. The setup needs a real core, so the proof is a recorded run. It is a throwaway `bun test` file kept outside the worktree. It imports the worktree's `tests/e2e/tier.ts` (and `watch-tier.ts` for criterion 1) by absolute path, runs from the worktree through `akrogon run-check`, and is never committed. Running it as a `bun test` file loads the `tests/isolation.ts` preload. The preload clears `DISPLAY`, `WAYLAND_DISPLAY` and `XAUTHORITY`, so `openOnce`'s window runs headless. A plain `bun` script would carry the caller's relative `WAYLAND_DISPLAY` through run-check's `displayEnv`, and herdr-app panics on the tier runtime. The base run uses a base checkout of the same files. The file starts each tier with a free fake harness. For criterion 4 it runs only `claude --version` (no session, no prompt). On the base it also writes the base's `claude` shim text into the tier bin itself, and the stated bound (for example 20 s with `timeout`) ends the loop. Following the fixed-bug line, no kept test is added. The red-before and green-after quotes are the record.
- Criterion 3 is a recorded run of the existing free stand-in watch cell, on the base and after, with criterion 1's watch root. The cell runs `launchEnvFor` and the watch-issues scripts for real. Real-harness watchers are paid and not run. Their raw `hc wait` rests on criterion 2's property: a terminal inherits the core's runtime.
- Criterion 5 is a recorded run of the existing free window tier: `AKROGON_E2E=window` with `AKROGON_E2E_ROOT` and `AKROGON_E2E_OUT` under the seat's TMPDIR, run by `bun test` so the preload makes the window headless. Its throwaway session `akr-e2e-engine` is removed by `stopTier`, and `absent` reads that back. No paid tier runs. brake, codex-placement, consultant-launch, door-reads, kinds and seat-reset are not run. Their changed lines are covered by criteria 2 and 4, and by typecheck and format.
- Criterion 6 is read in the diff.
- Each test the change makes false or outdated is updated in the same diff. No new machinery.

## Leaf architecture

Owned surfaces: tests/e2e/tier.ts, tests/e2e/window.e2e.ts, tests/e2e/notices.e2e.ts, tests/e2e/door-reads.e2e.ts, tests/e2e/consultant-launch.e2e.ts, tests/e2e/brake.e2e.ts, tests/e2e/watch-tier.ts, tests/e2e/watch-live.e2e.ts, tests/e2e/watch-consults-body.ts, learnings/LESSONS.md, learnings/history/2026-12-13-tier-root-socket-length.md.

States this change alters, and who relies on them:

- `TierSession.socket` moves under the session runtime, and `TierSession` gains `runtime`. Consumers in tier.ts are `absent`, `openOnce` (its listening check after `herdr session stop`) and `stopTier` (its listening check before `hc server stop`). b6 found no reader outside tier.ts.
- Core runtime. `coreEnv` sets `XDG_RUNTIME_DIR` to the session runtime, and the core env carries `AKROGON_HOME`. Consumers are `tier.hc`, `tier.rpc` and every terminal the core starts. hc puts `HC_TERMINAL_SOCKET` on its terminals itself.
- Order. The runtime folder and its `bus` and `systemd` links exist before `openOnce`, because the first `herdr --session` starts its core from `XDG_RUNTIME_DIR` (herdr-setup bin/herdr `runtime_dir`). `stopTier` removes the runtime last, and `absent` reports a leftover folder.
- Every caller's `process.env.XDG_RUNTIME_DIR = tier.runtime` keeps working, because `tier.runtime` is now the core's own runtime.
- notices: `desktopEnv` (notices.e2e.ts) still reads the user manager. Only the window launch gets the absolute `WAYLAND_DISPLAY` and `PULSE_SERVER`. `pactl subscribe` and `systemctl --user show-environment` keep the real runtime. libpulse refuses a symlinked `pulse` folder (ELOOP), so the runtime gets no `pulse` link.
- watch tier: `runtime = resolve(coreRuntime, 'rt')`. `stopAndRemove`, `absent` and `holdSession` already remove and check `coreRuntime`. The akrogon shim in `shimBin` still sets `XDG_RUNTIME_DIR` to the link runtime. It needs `systemd` for akrogon's systemctl calls, which fail in a runtime with no `systemd` link (b6 and v1 probes). The watcher's direct hc and observe calls need only the core socket.
- `Tier.env`: its only readers are the two deleted shims (leaf review j1), so the field goes.
- Open for the plan: the long-root values for criterion 1. Each tier's base link socket path must be 92 to 106 bytes, and every other path the tier writes must stay valid. The two link paths have different shapes (`<root>/akre2e-rt-<kind>/herdr-core/<session>.sock` and `<root>/<name>-rt/herdr-core/<session>.sock`), so one root can land them at different lengths. At 107 bytes or more, `startWatchTier`'s guard throws, and at 108 or more node's connect fails with EINVAL before hc runs. Neither is the bug's red.
- `openOnce` and every `startTier` caller run under `bun test`, whose preload clears the display variables. That is why tier.ts needs no display link.

Dependencies: none open. collect-wake/event-wake is merged.
