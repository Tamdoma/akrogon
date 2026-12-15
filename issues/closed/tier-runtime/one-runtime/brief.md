# Brief: one-runtime

## What

Give each e2e tier session one hc runtime and start its core in it.

- `tests/e2e/tier.ts`: `tierSession` gives a session `runtime = <real runtime>/<session name>` with its socket under it, and `absent` checks that folder. `startTier` creates the runtime with `bus` and `systemd` links to the real runtime before `openOnce`, starts the core in it with `AKROGON_HOME` set to the tier home, and uses the same runtime for the controller. The per-kind link folder under `AKROGON_E2E_ROOT` and its socket link go. `openOnce` and `stopTier` run their `herdr` launcher calls with the session's runtime.
- `tests/e2e/window.e2e.ts` and `tests/e2e/notices.e2e.ts`: their `herdr` launcher calls on the tier session (open, stop, delete) run with the tier runtime. The `herdr-app` CLI helpers stay as they are. notices passes its window an absolute `WAYLAND_DISPLAY` (the real runtime joined with the desktop value it already reads) and `PULSE_SERVER=unix:<real runtime>/pulse/native`. tier.ts links no display or audio entry.
- `tests/e2e/door-reads.e2e.ts` and `tests/e2e/consultant-launch.e2e.ts`: the `claude` shim goes. The `akrogon` shim stays. `Tier.env` goes, since those shims are its only readers.
- `tests/e2e/brake.e2e.ts`: the `--settings` env and the `<tier home>/config.yaml` rewrite it needed go. The plain claude harness line goes straight to `startTier`. The `<root>/issues/config.yaml` write stays.
- `tests/e2e/watch-tier.ts`: the link runtime moves to `<coreRuntime>/rt`, so the session's existing cleanup and `absent` cover it. The 107-byte guard goes. The core runtime keeps no `systemd` link.
- `tests/e2e/watch-live.e2e.ts`: `launchEnvFor` drops its `XDG_RUNTIME_DIR` entry, and `tmpdirGuard` drops its socket-length check. `tests/e2e/watch-consults-body.ts`: the watcher env drops its `XDG_RUNTIME_DIR` and `DBUS_SESSION_BUS_ADDRESS` entries. In both, the watcher inherits the core's values, and its akrogon calls keep going through the akrogon shim.
- `learnings/LESSONS.md`: the "Tier root socket length" line goes. `learnings/history/2026-12-13-tier-root-socket-length.md` gets its `Applied` line.

## Why

startTier starts the tier core in the real runtime and hands harness processes a second link runtime under `AKROGON_E2E_ROOT`. That split causes three faults. hc inside a door connects through a path that is not its `HC_TERMINAL_SOCKET`, so caller-aware calls answer `needs_target` (#210). The link path grows with the root and passes hc's limit, so a paid case runs to its bound (#211). The tier's values reach claude only through a `claude` shim, and that shim loops with the omarchy agent-account dispatcher (#213). One runtime per session removes all three for every harness, and it deletes code.

## Done-criteria

1. A tier's akrogon calls reach its core when `AKROGON_E2E_ROOT` is long. For each of `startTier` and `startWatchTier`, the root makes that tier's base link socket path 92 to 106 bytes. Separate roots are allowed. Red on the base (hc refuses the socket path as too long) and green after with the same roots.
2. A program the `startTier` core starts sees the tier's `XDG_RUNTIME_DIR`, `AKROGON_HOME` and a matching `HC_TERMINAL_SOCKET`, with no harness shim or settings env. Inside it, `hc wait --children any --json` names its own terminal, and `hc run --bg` makes a child of that terminal. Red on the base (the program sees the real runtime and no tier home) and green after.
3. The free stand-in watch cell (`AKROGON_E2E=watch-live AKROGON_E2E_KIND=standin`) passes on the new layout with criterion 1's watch root, which makes the base red. The cell goes through `launchEnvFor`, the watcher's start, timer and observe scripts, and the akrogon shim. After its teardown, `absent` finds nothing, and a second run on the same session name starts.
4. No kept e2e file writes a forwarding shim named after a real harness CLI (claude, codex, pi, agy, grok). Test doubles such as the `fake` stand-in and watch-consults-deadline's fake `pi` and `agy` stay. In a terminal the `startTier` core starts, with no shim, `claude --version` exits 0 through the machine's dispatcher, and the terminal shows the tier's `AKROGON_HOME`. Red on the base has two parts. With no shim the terminal shows no tier home. With the base's `claude` shim text written into the tier bin, `claude --version` does not exit within a stated bound and its foreground stays in the dispatcher.
5. The free window tier (`AKROGON_E2E=window`) passes on the new runtime under the test preload, which runs the window headless. It leaves none of its session's paths behind.
6. The "Tier root socket length" line is gone from `learnings/LESSONS.md`. `learnings/history/2026-12-13-tier-root-socket-length.md` ends with `Applied <date> by <file:line or commit>: <what stops it>`.
