# Design: clean-test-env

## Binding decisions, verbatim

### Signposts (forks/signposts.md)

Operator, 2026-11-28, verbatim: "1a | 2a | 3a | 4a | consultant b slot (ask them): agy neon high and consultant c: pi swe-2-1-max. | autopilot mode | manual route."

1. 1a, 2. 2a, 3. 3a, 4. 4a.

Account: the session prefers less code and reuse of tests/isolation.ts and isToolEntryDir over new guards, fixes both #165 symptoms (direct runs and the realBash-rendered test wrapper) in one leaf, and gives up per-test guards and a wider sweep beyond the bug class.

### Fix shape (forks/fix-shape.md)

A's picks (semi-autopilot), 2026-11-28:

1. 1a. Signpost 1a (less code). C's evidence shows the other names are inert without PATH and BASH_ENV. Rejected 1b: five unsets guard nothing a test can observe. B and A dissent is answered by that evidence. If a seat name later changes suite results, the strip list extends then.
2. 2b. Signpost 2a (remove the fragile part): the name rule removes the home-capture order trap and the AKROGON_HOME miss together, and drops a parameter. isToolEntryDir becomes `isToolEntryDir(dir)`, used by the preload, realBash and src/run-check.ts. Rejected 2a: it needs the right home at the right moment, and B showed it misses redirected homes.
3. 3c. Signpost 3a (whole class): the same predicate on each candidate's real path stops any akrogon wrapper, for any home. Rejected 3a: B's rebuttal 1 shows the e2e and cli() paths. Rejected 3b: reading file headers is more code than a name check and needs a bounded read.
4. Taken as the planned change to that test.
Correction (A, 2026-11-28, from slots/leaf-review-b.md and leaf-review-c.md):
- 3c applies the predicate to the folder holding each candidate's real path: realBash skips a candidate when `isToolEntryDir(dirname(realpathSync(candidate)))`. This covers an entry folder reached through a symlinked folder or a symlinked bash file (B, C). The `home` parameter of realBash goes.
- 4 is dropped (B): under a wired BASH_ENV, tests/tool-entry-tracing.test.ts passes on base, because its outer bash has no AKROGON_SEAT_CGROUP and its env is overwritten at the next spawn. No observable failure means no change (signpost 1a).
- tests/tool-entry.test.ts's fixed `tentry.scope` unit name collides when a child run of that file overlaps the outer suite's run (B reproduced it: "Unit tentry.scope was already loaded"). The unit name becomes unique per run, as tests/AREA.md asks of shared resources.
- The child run in criterion 1 is `-t "exactly once"` only. The `Applied` line uses `<path:line>`, as src/lessons.ts expects.


Pitfalls removed:
- The name rule needs no home, so the strip order around the HOME overwrite stops mattering.
- Use the existing setEnv and unsetenv pair.
- The proof cases are self-contained (a scratch `tool-entry` on PATH), red on base inside clean verify.
- learnings/LESSONS.md:61 retires in this leaf.

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md (installed path). Interpretation for this leaf:
- Each criterion is proven by a case in an existing test file, with tests/isolation.test.ts and tests/tool-entry.test.ts the natural homes. The cases use temporary directories inside the test and no new machinery.
- Criterion 1's child run is a real `bun test` invocation, because only a child process shows what the preload does to inherited env. That is the smallest boundary that catches it.
- Bug fixes show red on base and green on head.

## Leaf architecture

Owned surfaces:
- src/tool-cgroup.ts: isToolEntryDir becomes name-based with no home argument. realBash, with no home argument, skips a candidate when `isToolEntryDir(dirname(realpathSync(candidate)))`.
- src/run-check.ts: constructedEnv calls the new signature.
- tests/isolation.ts: drop tool-entry PATH entries (keeping empty entries, as src/run-check.ts does) and unset BASH_ENV with the existing setEnv/unsetenv helpers.
- tests/tool-entry.test.ts: the `tentry.scope` unit name becomes unique per run, so a child run of the file cannot collide with the outer suite.
- New cases in existing test files.
- tests/AREA.md: the preload line.
- learnings/LESSONS.md and the named history file.

Literal interface: `isToolEntryDir(dir: string): boolean` is true when `basename(resolve(dir)) === 'tool-entry'`, or when dir exists and its real path's basename is `tool-entry`.

Consumers of the changed state:
- tests/run-check.test.ts "run-check drops the seat tool-entry folder…" passes `<home>/tool-entry` names and must stay green unchanged.
- Every test that builds a child env from `process.env.PATH` (for example tests/batch.test.ts, tests/green-merge.test.ts) now starts from the stripped PATH. Tests that prepend their own folders are unaffected.
- A spawn with no `env` still gets Bun's startup environ (Bun 1.4.5, verified 2026-11-28). No such spawn shows a different result under seat wiring today (tests/tool-entry-tracing.test.ts passes on base under a wired BASH_ENV), so none changes.

Exclusions:
- CLAUDE_CODE_SHELL, CLAUDE_CODE_TOOL_MEMORY_LIMIT and the AKROGON_SEAT_*/AKROGON_TOOL_CGROUP markers stay (fix-shape 1a).
- src/shell.ts spawn defaults stay.
- A direct run inside a live seat's tools/t-* cgroup, which the kernel cgroup decides and no env strip changes (map-b fog), is off route.
- Suites outside the preload (tests/e2e) gain only what the realBash change gives them.

