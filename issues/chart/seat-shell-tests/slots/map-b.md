# Map B: seat-shell-tests

One leaf (4a), reusing `tests/isolation.ts` (`bunfig.toml:3`) and `isToolEntryDir` (`src/tool-cgroup.ts:90`) (1a/2a/3a). Verified today on Bun 1.4.5: `tests/tool-entry.test.ts:141` fails deterministically under both `PATH="$HOME/.akrogon/tool-entry:$PATH"` and `BASH_ENV="$HOME/.akrogon/tool-entry/bash-env"`, and `realBash` (`src/tool-cgroup.ts:99`) renders `#!/home/ivan/.akrogon/tool-entry/bash` into scratch wrappers.

## Material forks

- **F1 — Preload PATH filter homes (`tests/isolation.ts:61`, `src/config.ts:247`)**
  - *1A (rec)*: Before `setEnv('HOME', ...)` (`tests/isolation.ts:61`), snapshot `[homePath(), resolve(homedir(), '.akrogon')]`, drop PATH entries matching `isToolEntryDir(dir, h)` (`src/tool-cgroup.ts:90`), write via `setEnv('PATH', ...)`. Covers default host seat + custom `AKROGON_HOME` runs; misses a third unrelated `<other>/tool-entry` (handled by F3 for wrappers).
  - *1B*: Snapshot `homePath()` alone before `:61`. Shorter by one expr, but leaks `~/.akrogon/tool-entry` when an agy seat runs `AKROGON_HOME=<scratch> bun test`.
  - *1C*: Content-sniff every PATH dir's `bash` in preload. Catches any foreign entry dir, but adds per-entry disk reads on every test worker and departs from 2a reuse of `isToolEntryDir`.
- **F2 — Seat env vars unset in preload (`tests/isolation.ts:75`, `src/seat.ts:316-328,368`, `src/tool-cgroup.ts:44`)**
  - *2A (rec)*: Extend the `unsetenv` list (`tests/isolation.ts:75`) with all six seat-wiring vars: `BASH_ENV`, `CLAUDE_CODE_SHELL`, `CLAUDE_CODE_TOOL_MEMORY_LIMIT`, `AKROGON_SEAT_CGROUP`, `AKROGON_SEAT_PID`, `AKROGON_TOOL_CGROUP`. Zero new mechanism; normalizes all four seat kinds (`agy`, `pi`, `codex`, `claude`) and prevents stale `AKROGON_SEAT_PID` (`tests/tool-entry.test.ts:50`) or future leakage.
  - *2B*: Unset `BASH_ENV` only. Fixes #165's direct failure, but leaves Claude wiring and `AKROGON_SEAT_*`/`AKROGON_TOOL_CGROUP` caller-dependent.
- **F3 — Stopping foreign wrapper chaining in `realBash(home)` (`src/tool-cgroup.ts:99-114`)**
  - *3A (rec)*: Keep `isToolEntryDir(dir, home)` (`src/tool-cgroup.ts:102`) and skip any resolved candidate whose first ~256 bytes start with `#!` and contain `__akrogon_tool_entry()` (`src/tool-cgroup.ts:29,71`). Works even after `HOME` and `AKROGON_HOME` are both redirected (`tests/isolation.ts:61`, `tests/helpers.ts:126-128`), for symlinked entry dirs, and for arbitrary second homes; skips ELF `/usr/bin/bash` on 2 bytes. Only breaks if a user wraps `bash` with a script containing `__akrogon_tool_entry()`.
  - *3B*: Skip `isToolEntryDir(dir, home)` plus `homePath()` and `resolve(homedir(), '.akrogon')`. Fails whenever both `HOME` and `AKROGON_HOME` point to scratch dirs (e.g. `cli()` at `tests/helpers.ts:126-128` or a unit test passing a foreign entry dir on `PATH`), leaving wrapper chaining unprovable in isolation.
- **F4 — `Bun.spawnSync` with `env: undefined` (`tests/tool-entry-tracing.test.ts:18`, `src/shell.ts:41`)**
  - *4A (rec)*: Pass `{ env: process.env }` to `Bun.spawnSync` at `tests/tool-entry-tracing.test.ts:18` (same pattern as `src/install.ts:139-142`). Fixes the one tool-entry test whose outer `bash` ignores preload `unsetenv` without changing production `src/shell.ts:41`.
  - *4B*: Default `env: options.env ?? process.env` in `src/shell.ts:41`. Reaches `command()`/`run()` calls in tests, but shifts production spawn semantics outside #165 and still misses direct `Bun.spawnSync` calls.
- **F5 — Sibling `constructedEnv` under overridden `AKROGON_HOME` (`src/run-check.ts:95-98`)**
  - *5A (rec)*: Also filter `resolve(homedir(), '.akrogon')` alongside `homePath()` at `src/run-check.ts:97` (1-line reuse of `isToolEntryDir`), closing the same `AKROGON_HOME`-override hole in checked runs.
  - *5B*: Leave `src/run-check.ts:97` untouched; stays strictly on direct runs, leaving `AKROGON_HOME=<scratch> akrogon run-check` exposed from an `agy` seat.

## Practitioner questions

1. Take F2-2A (unset all six seat-wiring vars at `tests/isolation.ts:75`) or F2-2B (`BASH_ENV` only)?
2. Take F3-3A (`realBash` `#!`/`__akrogon_tool_entry()` check alongside `isToolEntryDir`) so foreign wrappers are skipped even under redirected `HOME`+`AKROGON_HOME`?
3. Retire `learnings/LESSONS.md:61` (and stamp `Applied` in `learnings/history/2026-11-27-agy-tool-entry-path-verify.md`) in this leaf now that both `constructedEnv` (#164) and `tests/isolation.ts` are fixed?
4. Include F5-5A (1-line `homedir()/.akrogon` filter in `src/run-check.ts:97`) or keep `src/run-check.ts` untouched?

## Pitfalls & removals

- **Mutating `HOME` before reading caller home (`tests/isolation.ts:61`)**: `homePath()` after `:61` resolves `<suiteRoot>/home/.akrogon`, missing `~/.akrogon/tool-entry`. *Removal*: snapshot caller homes before `:61`.
- **Bun caches startup `environ` (`learnings/LESSONS.md:38`, `src/install.ts:139-141`)**: Verified on Bun 1.4.5 — even with `libc.setenv`/`unsetenv`, `Bun.spawn(Sync)` without `env` and `Bun.which('bash')` keep startup `PATH`/`BASH_ENV`; only explicit `env: process.env` / `{ ...process.env }` sees preload edits (`tests/tool-entry.test.ts:124,210` pass `env`; `tests/tool-entry-tracing.test.ts:18` does not). *Removal*: pass `env: process.env` at `tests/tool-entry-tracing.test.ts:18`; never use `Bun.which('bash')` to prove preload `PATH` stripping.
- **Non-existent `tool-entry` dirs (`tests/run-check.test.ts:308-309`)**: `isToolEntryDir` must still match paths absent on disk. *Removal*: keep `isToolEntryDir` path-based (`src/tool-cgroup.ts:90-94`); confine header inspection to existing resolved candidates in `realBash` with a bounded ~256-byte read (avoid reading whole ELF `/usr/bin/bash`).
- **False-green wrapper chaining (`tests/tool-entry.test.ts:86`, `tests/tool-entry-tracing.test.ts:10`)**: Both pass today even when `$ENTRY/bash` execs `~/.akrogon/tool-entry/bash`. *Removal*: assert directly on the rendered wrapper's shebang and `exec` target.
- **Preload import safety & doc drift**: Verified importing `src/tool-cgroup.ts` has no top-level `HOME`/`TMPDIR` reads; update `tests/AREA.md:12` alongside `tests/isolation.ts` so preload docs stay accurate.

## Done-criteria & cheapest sufficient proof

- **DC1 — Direct & boxed seat-shell runs match clean runs**: Under caller `PATH="$HOME/.akrogon/tool-entry:$PATH"`, `BASH_ENV="$HOME/.akrogon/tool-entry/bash-env"`, both, and `AKROGON_HOME` override (plus `bun run test` `-E PATH` at `package.json:6`), `tests/isolation.ts` strips the caller's `tool-entry` dir from `PATH` and unsets seat wiring; `tests/tool-entry.test.ts` and `tests/tool-entry-tracing.test.ts` pass. *Proof*: subprocess test in `tests/isolation.test.ts` spawning `bun test` with synthetic `<home>/tool-entry` on `PATH` and `BASH_ENV` set asserting cleaned `PATH` + unset vars, plus running `tests/tool-entry.test.ts -t "exactly once"` under both env shapes (red on base at `:141`).
- **DC2 — `realBash` never chains through any `tool-entry/bash`**: `refreshToolEntry(scratch)` with another home's existing `tool-entry` (and a symlink to it) first on `PATH` renders a real bash shebang/`exec`, never the foreign wrapper, even under redirected `HOME` and `AKROGON_HOME`. *Proof*: unit test rendering `other/tool-entry/bash`, prepending `other/tool-entry` + symlink to `PATH`, calling `refreshToolEntry(scratch)`, asserting shebang/`exec` != foreign wrapper and resolves to real bash (red on base).
- **DC3 — Outer tracing spawn & regressions**: `tests/tool-entry-tracing.test.ts:18` passes `env: process.env` so a caller `BASH_ENV` never runs in outer `bash`; `tests/run-check.test.ts:304`, `tests/isolation.test.ts`, and `akrogon verify` stay green. *Proof*: run `BASH_ENV=<failing script> bun test tests/tool-entry-tracing.test.ts` + `tests/run-check.test.ts` + full verify.
- **DC4 — Lesson & doc hygiene (if Q3 taken)**: `tests/AREA.md:12` updated and `learnings/LESSONS.md:61` retired cleanly (`tests/lessons.test.ts` green).

## Still fog

- **Live seat `tools/t-*` cgroup relocation during direct `bun test`**: Inside a real seat's `tools/t-*` cgroup, `cli()` (`tests/helpers.ts:122`) hits `src/akrogon.ts:78` `relocateFromToolCgroup()` (`src/tool-cgroup.ts:133-169`), moving test subprocesses into the live seat's real `akrogon/<t>` — and at `tests/tool-entry.test.ts:358-366` (`AKROGON_CGROUP_ROOT: fakeRoot` with `0o444` file `user.slice`) relocation throws *before* `startSeat` runs (false-green `code !== 0`). Unprobed inside a live delegated seat scope; decide whether out-of-scope or worth addressing.
- **Non-preload entrypoints (`INTAKE.md:58`)**: `tests/e2e/` (e.g. `tests/e2e/watch-live.e2e.ts:568`) and standalone `bun` scripts outside `bunfig.toml:3` remain uninspected for seat-env sensitivity.
- **Operator-owned `BASH_ENV`**: Unconditional `unsetenv('BASH_ENV')` in `tests/isolation.ts` also drops non-akrogon `BASH_ENV` (matching `DISPLAY` at `tests/isolation.ts:71-78` and `constructedEnv`); confirm no test/workflow relies on inheriting it.
