# Merged: runtime-final-check-1 (fork runtime, 2026-12-14)

Returns: b6, i2, v1 (key slots/keys/runtime-final-check-1.b64). Base origin/main 155e3b83. Shape checked: forks/runtime.md O1 + W1.

## Points

- O1 removes #210, #211, #213 in all eight startTier callers; no break found [b6 v1 i2]. b6 probe PA: the repo's own `spawnCaptured(['hc','wait','--children','any',...])` inside a tier-runtime terminal returns t1's children; with a link runtime it returns code 7 `needs_target`, #210's stderr word for word. v1: 19/21-char names give 70/74 B sockets, 86/90 B holder sockets, under 92. v1: the omarchy dispatcher keeps AKROGON_HOME, XDG_RUNTIME_DIR, HC_TERMINAL_* .
- Why #210's direct call worked: the removed clean-start tier exported the link runtime in its `bun` shim only (commit 48d12d25) [b6].
- C1: the tier runtime and its links exist before `openOnce` (tier.ts:154 runs before :161-163 today) [b6 v1].
- C2: `absent` (tier.ts:92-94) checks the runtime folder; a leftover folder with no socket passes today's check and then hits EEXIST [b6 v1].
- Display: tests/isolation.ts:119-122 clears WAYLAND_DISPLAY, DISPLAY and XAUTHORITY under `bun test`, so startTier has no display value; only notices.e2e recovers one (desktopEnv, :20-36) [i2 v1 b6]. i2 probe: libwayland with both unset in a runtime holding a `wayland-1` link: ENOENT; `WAYLAND_DISPLAY=/run/user/1000/wayland-1` connects.
- Audio: libpulse refuses a symlinked `pulse` folder (ELOOP) and a `pipewire-0` link alone; `PULSE_SERVER=unix:/run/user/1000/pulse/native` works (pactl info exit 0) [v1 probe].
- Simpler display and audio shape: tier.ts keeps only `bus` and `systemd` links; notices.e2e passes absolute `WAYLAND_DISPLAY` and `PULSE_SERVER` to its window [v1 i2].
- D3: herdr-app CLI helpers (window.e2e.ts:62-64, notices.e2e.ts:38-42) reach the window through the app home and need no env change; only the `herdr` launcher calls change (tier.ts:101, :109, :243, :247; window.e2e.ts:125; notices.e2e.ts:160, :191) [b6].
- D4: `Tier.env` loses its readers with the shims (consultant-launch.e2e.ts:140, door-reads.e2e.ts:166) [b6].
- brake: pass the plain claude harness line to startTier and delete the config rewrite at brake.e2e.ts:65-78 [v1].
- W1 holds for the watcher's own calls after launchEnvFor drops XDG_RUNTIME_DIR [b6 v1 i2]; two runtimes stay the minimum in the watch tier, since systemctl fails in a runtime with no `systemd` link [b6 v1 probes].
- W1 defect: "beside coreRuntime" leaks the link runtime (stopAndRemove and absent cover only coreRuntime and coreState, watch-tier.ts:102-105, :132); watch-consults teardown and the deadline proof's killed owners then hit EEXIST, and private sessions collide. Fix: `resolve(coreRuntime, 'rt')` [b6 i2 v1; b6 and v1 probed: 61 B, one rmSync removes both].
- W1 missed site: watch-consults-body.ts:230 and :233 pass the link runtime and its bus to the pi watcher; drop both [b6 i2 v1].
- Audio entry unproven at charting; the free notices run decides [b6].

## A's leaning

Carry every point. Final shape in forks/runtime.md `## Taken`.

## Not carried

- A display link and an audio entry in tier.ts's runtime (fork O1 text) [A]: ground: duplicate of the carried simpler notices-only shape; the other seven callers have no display value under the preload.

## Open questions

- none

## Where positions differ

- none
