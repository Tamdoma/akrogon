# Where the tier's runtime lives and how harness terminals get the tier's values

## Question

Q1 · Where does a tier's hc runtime live, and how do the programs the tier core starts get the tier's AKROGON_HOME, XDG_RUNTIME_DIR and a matching HC_TERMINAL_SOCKET?

Research: better-than-training · tests/e2e/tier.ts:66-75 (coreEnv), :120-196 (startTier), :234-254 (stopTier); tests/e2e/watch-tier.ts:13-15, :47-53, :166, :181-182, :226-268; tests/e2e/watch-live.e2e.ts:533-545, :775-779; tests/e2e/brake.e2e.ts:63-78; tests/e2e/door-reads.e2e.ts:166-175; tests/e2e/consultant-launch.e2e.ts:140-149; tests/e2e/window.e2e.ts:63, :125, :173; tests/e2e/notices.e2e.ts:22, :39-40, :160-191; tests/hc-fixture.ts:312-317; src/hc.ts:160-176 (sessions() lists `<XDG_RUNTIME_DIR>/herdr-core/*.sock`); /home/ivan/Work/infra/herdr-setup/bin/herdr:13; all at origin/main 155e3b83, read 2026-12-14 · one cause behind #210, #211 and #213: startTier starts the core in the real runtime and hands harness processes a second, link runtime under the leaf temp, so hc in a terminal connects through a path that is not its HC_TERMINAL_SOCKET (needs_target, #210), the link path is long (#211), and the values reach claude only through a PATH shim that loops with the omarchy dispatcher (#213) or a settings env (brake) · it turned three guards into one question about one runtime.

- O1: one short runtime per tier session at `<real runtime>/<session name>` holding links to the real runtime's `bus`, `systemd` and `$WAYLAND_DISPLAY` socket (plus the audio entry the notices window needs); the tier core starts in it with AKROGON_HOME = the tier home, so every terminal inherits matching XDG_RUNTIME_DIR, HC_TERMINAL_SOCKET and AKROGON_HOME; the controller uses the same runtime; every herdr and herdr-app call on a tier session runs with that runtime; both claude shims and brake's settings env are deleted. Reason: removes the split that causes all three, works for every harness, mirrors watch-tier.ts:47 and hc-fixture.ts:312. Cost: TierSession gains its runtime; window and notices herdr calls change env.
- O2: keep the core in the real runtime, move the link runtime under the real runtime, start the core with AKROGON_HOME. Reason: window tiers untouched. Cost: terminals keep the real runtime, so a door's akrogon lists the operator's live sessions (src/hc.ts:160), against brake.e2e.ts:65-66's intent; the controller and terminals keep two views.
- O3 (map T2a): pass the values through claude's `--settings` env. Cost: claude-only; keeps the split behind #210.
- O4 (map T2b): a shim that drops its own folder from PATH. Cost: keeps a harness-named shim and the split.

Q2 · Which other sites does the same trigger reach?

Research: better-than-training · same files · watch-tier builds its own link runtime under the leaf temp (watch-tier.ts:166) with a 107-byte guard (:182) that passes 92-106 although hc refuses from 92 (map h0 z8 probe); watch-live.e2e.ts:778 repeats the guard; watch-live.e2e.ts:535 launches the watcher terminal with `XDG_RUNTIME_DIR=<link runtime>` while the core's socket is in coreRuntime, the #210 split; its akrogon shim (watch-tier.ts:271-277) already carries the link runtime for akrogon calls · it set the watch sites in scope.

- W1: watch-tier's link runtime moves under the real runtime beside coreRuntime, both 107 guards go, and launchEnvFor drops its XDG_RUNTIME_DIR entry so the watcher inherits the core's. The core runtime keeps no systemd link (watch-tier.ts:13-15). Cost: three small edits.
- W2: leave watch sites. Cost: the same #211 and #210 faults stay in the watch tiers.

### Carries

- Signposts (A, forks/signposts.md): 1a, 2a, 3a, 4a, 5a, 6a, 7a.
- Operator instruction (2026-12-14, every handed chart): "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it."
- Shared map: issues/chart/collect-wake/slots/merged/map.md `## tier-runtime` and `## Rebuttal: map-rebuttal`.
- Related: issues/open/collect-wake/event-wake replaces exchange.ts collect's `hc wait --children any` (the #210 crash site, exchange.ts:610-620) with the hc event stream.

## Findings

- Map (chart collect-wake, batch map, h0 l6 x2 z8): one cause; T1a placement under the real runtime; T2a/T2b routes. Rebuttal map-rebuttal (v5 1): start the core itself in the short tier runtime with AKROGON_HOME, delete both shims and brake's settings env; carried as O1. q4 R3 and v5 2: watch-tier placement, both guards and launchEnvFor; carried as W1. v5 2: the `hc ls` proof runs against the started core; carried.
- New at this chart (A): window.e2e and notices.e2e open a real herdr window on the tier session with the real runtime (window.e2e:125, notices.e2e:160), and stopTier stops and deletes the session the same way (tier.ts:243-247). Moving the core alone would leave those windows starting a second core in the real runtime. herdr locates the core from XDG_RUNTIME_DIR (herdr-setup bin/herdr:13), so O1 gives every herdr and herdr-app call on a tier session the tier runtime, and the runtime links the display socket the window needs. Probe P3 shows the window works this way.
- Not linked: the real runtime's `hc-serve-*`, `hc-hold-*` and `herdr-core` entries are hc's own; a whole-runtime mirror would hand them to the tier core. Only named entries are linked.
- Side effect of O1, intended: tiers whose seats call akrogon (codex-placement, kinds, seat-reset) reach the tier home and runtime instead of the operator's, by construction.
- #210's exchange.ts symptom: removed by collect-wake/event-wake; this chart removes the tier cause.

## Charting proofs

- P1 (free, 2026-12-14, hc 0.1.23, operator account): `env -i HOME PATH LANG TERM XDG_RUNTIME_DIR=/run/user/1000/akp-tr1 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus HC_SESSION=akp-tr1 AKROGON_HOME=<scratch> hc server start`, runtime holding `bus` and `systemd` links. Result: core started, socket `/run/user/1000/akp-tr1/herdr-core/akp-tr1.sock` (46 bytes); `hc run` terminal env shows XDG_RUNTIME_DIR, HC_TERMINAL_SOCKET and AKROGON_HOME all matching the tier; inside it `hc run --bg` made child t2 and `hc wait --children any --json --timeout 2` returned t1's children (caller named); `hc ls` from the controller env exit 0. Cleanup: `hc server stop`, runtime and `~/.local/state/herdr-core/akp-tr1` removed, absence read back. Limits: a throwaway session name, not a tier file; no harness started; the longest real name (`akr-e2e-launch-claude`) gives 74 bytes by arithmetic, not run.
- P2 (free, same core, red control): the same terminal with `XDG_RUNTIME_DIR` set to a link folder whose socket links to the real one: `hc run --bg` exit 0, `hc wait --children any` answered `needs_target` "whose children?". Reproduces #210's error from the split alone. Limits: shell, not claude.
- P3 (free, 2026-12-14): `env XDG_RUNTIME_DIR=/run/user/1000/akp-tw herdr --session akp-tw`, runtime holding `bus`, `systemd` and `wayland-1` links. Result: window opened, `.herdrapp-ready` written, core socket in the tier runtime only (none in `/run/user/1000/herdr-core`); `herdr session stop` and `herdr session delete` with the same env exit 0. Cleanup: runtime, core state, app home and window log absent on read-back. Limits: no notices sound played (audio link not exercised); window.e2e's own steps not run.
- P4 (free, consultant probes in runtime-final-check-1, 2026-12-14, cleaned and read back by each seat; slots/merged/runtime-final-check-1.md): b6 PA, the repo's `spawnCaptured` hc wait inside a tier-runtime terminal names its caller and the link-runtime control returns `needs_target`; v1, 21-char names give 74 B sockets and 90 B holder sockets; i2, libwayland connects with an absolute `WAYLAND_DISPLAY` and fails with none; v1, `pactl info` connects with `PULSE_SERVER=unix:/run/user/1000/pulse/native` and fails through a symlinked `pulse` folder or a `pipewire-0` link; b6 and v1, a link runtime at `<coreRuntime>/rt` serves `hc ls` and systemctl, the watcher's caller-aware calls work from coreRuntime, and one rmSync removes both. Limits: shells, bun and pactl only; no harness, window or sound.
- Not probed at charting, left to the leaf's free runs: the notices window's sound and the window tier's steps on the tier runtime; claude starting as a seat with no shim (map v5 probe 2026-12-14 saw `claude --version` run through the dispatcher with no loop).

## Taken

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
