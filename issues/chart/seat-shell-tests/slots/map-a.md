# Map A: seat-shell-tests

## Surfaces (inspected 2026-11-28)

- tests/isolation.ts is the suite preload (bunfig.toml `preload`). It sets HOME, TMPDIR, XDG_RUNTIME_DIR, GIT_TEMPLATE_DIR through libc setenv and unsets DISPLAY, XAUTHORITY and WAYLAND_DISPLAY. It does nothing to PATH, BASH_ENV or the seat markers.
- src/seat.ts:313-325 wiring per harness: claude gets `CLAUDE_CODE_SHELL=<home>/tool-entry/bash`, agy gets `<home>/tool-entry` prepended to PATH, pi and codex get `BASH_ENV=<home>/tool-entry/bash-env`. All seats export `AKROGON_SEAT_PID`. The wrapper exports `AKROGON_TOOL_CGROUP` (src/tool-cgroup.ts:44).
- src/run-check.ts:57 `copied` is an allowlist, so checked runs never see BASH_ENV, CLAUDE_CODE_SHELL or the AKROGON_SEAT_*/AKROGON_TOOL_* markers. Only PATH needed the #164 filter (:94-98, `isToolEntryDir(dir, homePath())`).
- src/tool-cgroup.ts:99 `realBash(home)` reads `process.env.PATH`. Once the preload drops the host entry from PATH, a test calling refreshToolEntry(<scratch home>) can no longer pick the host wrapper. Symptom 2 needs no change in realBash.
- src/tool-cgroup.ts:240 spawnHelper already drops AKROGON_TOOL_CGROUP, AKROGON_SEAT_CGROUP and AKROGON_SEAT_PID by name. That is a second hand-written list of the same seat markers.

## Fork 1: what the preload removes (material)

- 1a Only what #165 reports: the host `<home>/tool-entry` PATH entry (via isToolEntryDir with the real HOME, read before the preload overwrites HOME) and BASH_ENV. Smallest change. A claude seat (CLAUDE_CODE_SHELL) and AKROGON_TOOL_CGROUP stay in the test env. Today no test reads CLAUDE_CODE_SHELL from the env. A test that calls ownToolCgroup() under an inherited AKROGON_TOOL_CGROUP could still differ, which is unproven.
- 1b Everything a seat adds that checked runs never see: the PATH entry, BASH_ENV, CLAUDE_CODE_SHELL, AKROGON_SEAT_PID, AKROGON_SEAT_CGROUP and AKROGON_TOOL_CGROUP. This matches signpost 3a (the whole class) and makes direct equal checked for seat wiring. Cost: four more names. If the names live in one exported list reused by spawnHelper and the preload, the second list goes away (signpost 2a).
- 1c Apply run-check's allowlist in the preload. A direct run would then see exactly the checked env. But it needs `repo.config.env/pass_env` read in a preload, would cut env that tests legitimately get from the shell (e.g. hc vars that tests set themselves anyway), and is a wider behavior change than the class. Rejected by 1a/3a scope.
- Pick: 1b, with one exported name list.

## Fork 2: where the host home comes from

The preload overwrites HOME at its top. It has to read the real HOME (or homePath(), which honours AKROGON_HOME) before that. An AKROGON_HOME seat puts the entry under that home, so homePath() is right. Importing src/config.ts into the preload loads zod and the config module. The cost is a few ms, and it is already loaded by most tests.

## Pitfalls

- P1 Order: strip PATH before setEnv('HOME'), or isToolEntryDir resolves the scratch home and strips nothing. Removed by a done-criterion run under a wired env.
- P2 libc: process.env writes do not reach getenv, and spawned children inherit through Bun's env from process.env. Use the existing setEnv/unsetenv pair, as the display names do.
- P3 The tool-entry tests set AKROGON_SEAT_CGROUP themselves (tests/tool-entry.test.ts scopeScript). Dropping the inherited one must not touch per-test env, which it does not, because the preload runs first.
- P4 The lesson at learnings/LESSONS.md:61 is lesson-traced. This leaf completes its stop (direct runs), so it needs a retirement criterion naming learnings/history/2026-11-27-agy-tool-entry-path-verify.md.

## Done-criteria with cheapest proof

1. `PATH="$HOME/.akrogon/tool-entry:$PATH" bun test tests/tool-entry.test.ts` and the same with `BASH_ENV=$HOME/.akrogon/tool-entry/bash-env`, plus `CLAUDE_CODE_SHELL` and `AKROGON_TOOL_CGROUP` set, pass, and fail on the base. Proof: the commands in the report, red on base and green on head. No new test file is needed, because the existing tests are the proof under a wired env. A small case in an existing test that spawns `bun test` with a wired env is optional and costs a nested suite run.
2. Under a wired PATH, refreshToolEntry(<scratch home>) renders a wrapper whose real bash is not under the host tool-entry. Proof: an existing tool-entry test asserting the rendered `#!` line, or the report showing the rendered line.
3. The lesson line is removed and its history gets `Applied`.
4. Checks pass.

## Fog

None. Practitioner angle: this is the "hermetic test env" rule (Bazel's `--incompatible_strict_action_env`, Nix `env -i`). Strip ambient wiring at one boundary, not per test. That backs 2a.
