# Brief: clean-test-env

## What

The akrogon suite gives the same result whoever launches it. A direct `bun test` from an agy seat (akrogon tool-entry folder on PATH) or a pi or codex seat (BASH_ENV naming tool-entry/bash-env) behaves like a clean shell. A tool-entry PATH entry is recognised by name: a folder named `tool-entry`, or one whose real path is. Akrogon owns that name. The one predicate in src/tool-cgroup.ts serves:
- the test preload tests/isolation.ts, which removes such entries from PATH and unsets BASH_ENV;
- realBash, which never picks a bash whose real path sits inside such a folder, for any home;
- src/run-check.ts, which keeps its #164 behaviour through the same predicate.

## Why

Tamdoma/akrogon#165: an agent that runs `bun test` directly from its seat sees tests/tool-entry.test.ts fail at the unwired run, and test-rendered wrappers chain through the host wrapper. Checked runs were fixed by #164 (5d425ea8); direct runs were not. Lesson learnings/LESSONS.md:61 tracks the leak.

## Done-criteria

1. A direct `bun test tests/tool-entry.test.ts -t "exactly once"` launched with a `tool-entry` folder first on PATH, or with BASH_ENV set to a tool-entry/bash-env, passes as it does from a clean shell. Proof: a case in an existing test file that launches that child run with a scratch-rendered entry folder (refreshToolEntry on a scratch home), red on the base and green on the head, inside the destination's `checks`.
2. With a foreign home's `tool-entry` folder (directly, through a symlinked folder, and through a symlinked bash file) first on PATH, refreshToolEntry(<scratch home>) renders a wrapper whose `#!` line and exec target are a real bash outside any `tool-entry` folder. Proof: a case in the existing tool-entry tests, red on the base.
3. src/run-check.ts still drops tool-entry folders from a checked run's PATH and keeps the other entries in order. Proof: the existing run-check test, unchanged.
4. learnings/LESSONS.md no longer holds the agy tool-entry PATH line, and learnings/history/2026-11-27-agy-tool-entry-path-verify.md ends with an `Applied <date> by <path:line>: <what stops it>` line naming the preload and predicate change.
5. The destination's `checks` pass.
