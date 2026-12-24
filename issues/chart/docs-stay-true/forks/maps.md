# What is an AREA.md for?

## Question

1. a) where to look only. b) as today, 40 lines. c) a byte limit. d) no AREA files.
2. Are akrogon's maps rewritten now? a) yes, once. b) only as touched.

Research: better-than-training · AREA files and their git history, read 2026-12-17 · src/AREA.md grew from 1 KB to 33 KB inside the line limit · the limit became part of the question

### Carries

The operator's words in INTAKE.md: more reliable, not more complicated, few new tokens. Three surfaces: AREA files, doc references, documentation. Every repo that uses akrogon.

## Findings

Merged maps: slots/merged/map.md C5, P5, P6. Standing dissent: x3 would keep a 40-line aim.

## Taken

A's pick, 2026-12-17, under Semi-autopilot. Decided by simplicity and fewer tokens.

1. An AREA.md is a map. The rule, in implement-issue and init-akrogon:

> An `AREA.md` keeps its four sections (Commands, Key files, Non-obvious patterns, See also) and says where to look, one short line per real entry point, with no inventory and nothing on how it behaves. Its Non-obvious patterns name only what sends a reader to the wrong place.

2. The 40-line limit goes. It was met by joining lines: src/AREA.md holds 33 KB in 40 lines, one of them over 5,300 characters, and leaves out run-check.ts and status.ts.
3. akrogon's three AREA files and docs/reference-index.md are rewritten once to that rule. A removed statement about behavior is first found in its reference page or in the code. What is written nowhere else and still matters moves to the page that owns it. The rules for writing tests that stand only in tests/AREA.md (wait on an event and never on a fixed sleep, unique host-wide names, `test.serial` for shared state, clean up what a test starts) move to a short section of docs/reference/checks.md, and the map points there.
4. Counts leave the index and the maps.
5. Other repos keep their maps as they are. No repo is forced to have one.

Rejected: a byte limit (it measures form again), no AREA files (framework has 30,000 tracked files and uses them), trimming only as touched (33 KB stays in front of every planner until then).
