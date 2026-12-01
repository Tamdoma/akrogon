# Map merged: seat-shell-tests

Locks: signposts 1a, 2a, 3a, 4a (one leaf).

## Verified by A, 2026-11-28 (Bun 1.4.5, scratch probe)
B's finding holds (B, A): edits made in a preload (process.env plus libc setenv/unsetenv) reach a child only when the spawn passes `env` (`env: process.env` or `{...process.env}`). `Bun.spawnSync([...])` with no `env` still hands the child the startup PATH and variables. tests/tool-entry.test.ts:124 passes env, so the preload strip fixes the reported failure. tests/tool-entry-tracing.test.ts:18 does not.

## Forks
- M1 Preload strip set.
  - (A,B) Drop the host tool-entry PATH entry plus every seat-added name: BASH_ENV, CLAUDE_CODE_SHELL, CLAUDE_CODE_TOOL_MEMORY_LIMIT, AKROGON_SEAT_PID, AKROGON_SEAT_CGROUP, AKROGON_TOOL_CGROUP. This matches 3a, the whole class, for all four seat kinds. (A) The names could be one exported list that src/tool-cgroup.ts spawnHelper (:240) also uses.
  - (C) Drop only the PATH entry and BASH_ENV, the two channels #165 shows.
- M2 Which home the PATH filter checks.
  - (A) homePath() read before the HOME overwrite at tests/isolation.ts.
  - (B) homePath() plus `homedir()/.akrogon`, which also covers an agy seat running `AKROGON_HOME=<scratch> bun test`.
  - (C) The caller's HOME plus AKROGON_HOME captured first.
- M3 realBash.
  - (A,C) No change. The preload strip removes the only way a host wrapper reaches it in tests, and production calls refreshToolEntry only with the host home (src/seat.ts:312).
  - (B) Also skip any candidate whose first bytes hold `__akrogon_tool_entry()`.
- M4 Spawns without env (B). tests/tool-entry-tracing.test.ts:18 passes `env: process.env` so the preload strip reaches it. src/shell.ts stays unchanged in production.
- M5 Checked runs (B). Also filter `homedir()/.akrogon` in src/run-check.ts:97. (A,C) Leave it, since #164 is closed.

## Proof (A,B,C)
- The two #165 repro commands are red on base and green on head.
- (B,C) One assertion that the rendered wrapper's `#!` line is not inside any tool-entry dir, red on base under a wired shell. It goes in the existing tests/tool-entry-tracing.test.ts (C) or a new unit (B).
- (C) Full suite identical across clean, agy PATH and pi BASH_ENV launches.
- (B) A subprocess test in tests/isolation.test.ts.

## Pitfalls (A,B,C)
- Strip before the HOME overwrite.
- Use setEnv/unsetenv as the display names do.
- Retire learnings/LESSONS.md:61 with `Applied` in its history file.
- (B) Update tests/AREA.md for the preload.

## Fog
- (B) A direct run inside a live seat's tools/t-* cgroup: ownToolCgroup reads /proc/self/cgroup, which an env strip cannot change.
- (B,C) tests/e2e and suites outside the preload are not inspected.
- (B) The preload also drops a non-akrogon BASH_ENV.
