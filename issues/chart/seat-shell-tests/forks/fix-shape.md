# Fix shape: where the seat wiring is removed for direct test runs

## Question

1. Which seat names does the test preload remove? 1a the PATH entry and BASH_ENV, the two channels #165 shows (C). 1b also CLAUDE_CODE_SHELL, CLAUDE_CODE_TOOL_MEMORY_LIMIT, AKROGON_SEAT_PID, AKROGON_SEAT_CGROUP and AKROGON_TOOL_CGROUP (A,B).
2. How is a tool-entry PATH entry recognised? 2a by home: homePath() read before the preload overwrites HOME (A,C), plus `homedir()/.akrogon` (B). 2b (A, after rebuttals) by name: any PATH entry whose folder name, or real path's folder name, is `tool-entry`. Akrogon owns that name. One predicate serves the preload, realBash and run-check, and the home argument goes away.
3. realBash (second #165 symptom)? 3a no change (A,C). 3b skip candidates whose first bytes hold `__akrogon_tool_entry()` (B). 3c (A) use the name predicate of 2b on the candidate's real path.
4. Spawns without env (B, verified by A): tests/tool-entry-tracing.test.ts:18 must pass `env: process.env`.

## Findings

- better-than-training · A scratch probe, Bun 1.4.5, 2026-11-28: a preload's process.env plus libc edits reach a child only when the spawn passes `env`. `Bun.spawnSync` without env hands the child the startup environ (B's finding, slots/map-b.md). tests/tool-entry.test.ts:124 passes env. tests/tool-entry-tracing.test.ts:18 does not.
- C rebuttal (slots/rebuttal-c.md D2): once PATH and BASH_ENV are gone, the marker names are inert. The placement code runs only when bash sources bash-env or runs the wrapper (src/tool-cgroup.ts:27-51). ownToolCgroup keys on the kernel cgroup first.
- B rebuttal (slots/rebuttal-b.md 1-2): homePath() honours AKROGON_HOME, so a home-based filter misses the host entry whenever HOME and AKROGON_HOME are both redirected (tests/helpers.ts cli(), tests/e2e tiers). realBash then still renders the host wrapper. Leaving realBash alone leaves lock 3a unfixed outside the preload.
- B rebuttal 3: a `#!` assertion only fails under an externally wired shell. A self-contained case with a foreign `<other>/tool-entry` first on PATH is red on base inside clean verify.
- tests/run-check.test.ts "run-check drops the seat tool-entry folder…" uses `<home>/tool-entry` names, so it holds under the name rule.

## Taken

A's picks (semi-autopilot), 2026-11-28:

1. 1a. Signpost 1a (less code). C's evidence shows the other names are inert without PATH and BASH_ENV. Rejected 1b: five unsets guard nothing a test can observe. B and A dissent is answered by that evidence. If a seat name later changes suite results, the strip list extends then.
2. 2b. Signpost 2a (remove the fragile part): the name rule removes the home-capture order trap and the AKROGON_HOME miss together, and drops a parameter. isToolEntryDir becomes `isToolEntryDir(dir)`, used by the preload, realBash and src/run-check.ts. Rejected 2a: it needs the right home at the right moment, and B showed it misses redirected homes.
3. 3c. Signpost 3a (whole class): the same predicate on each candidate's real path stops any akrogon wrapper, for any home. Rejected 3a: B's rebuttal 1 shows the e2e and cli() paths. Rejected 3b: reading file headers is more code than a name check and needs a bounded read.
4. Taken as the planned change to that test.

Pitfalls removed:
- The name rule needs no home, so the strip order around the HOME overwrite stops mattering.
- Use the existing setEnv and unsetenv pair.
- The proof cases are self-contained (a scratch `tool-entry` on PATH), red on base inside clean verify.
- learnings/LESSONS.md:61 retires in this leaf.

Correction (A, 2026-11-28, from slots/leaf-review-b.md and leaf-review-c.md):
- 3c applies the predicate to the folder holding each candidate's real path: realBash skips a candidate when `isToolEntryDir(dirname(realpathSync(candidate)))`. This covers an entry folder reached through a symlinked folder or a symlinked bash file (B, C). The `home` parameter of realBash goes.
- 4 is dropped (B): under a wired BASH_ENV, tests/tool-entry-tracing.test.ts passes on base, because its outer bash has no AKROGON_SEAT_CGROUP and its env is overwritten at the next spawn. No observable failure means no change (signpost 1a).
- tests/tool-entry.test.ts's fixed `tentry.scope` unit name collides when a child run of that file overlaps the outer suite's run (B reproduced it: "Unit tentry.scope was already loaded"). The unit name becomes unique per run, as tests/AREA.md asks of shared resources.
- The child run in criterion 1 is `-t "exactly once"` only. The `Applied` line uses `<path:line>`, as src/lessons.ts expects.
