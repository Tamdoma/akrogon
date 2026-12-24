# Selection: how status keeps to the current repo

## Question

### Q1 · Where does the current-repo boundary apply?
Research: better-than-training · src/status.ts:853-861, 966-995, src/admission.ts:183-248, src/config.ts:298-371, read at origin/main 3e553a1a on 2026-12-19 · `current` already exists and is right; two output paths ignore it · made the boundary a single predicate.
- O1. One predicate, `current === null || name === current.name`, applied to the registered entries before scanning (every selected entry is scanned, so "not selected" and "failed" stay distinct) and to the text run list before the "any run waits" test. `lineRuns`, `lineText`, `currentRepo` and the `--json` branch are unchanged. Reason: one rule, applied where the choice is made; foreign charts are never read from inside a repo. Cost: none found.
- O2. Keep every board and hide foreign rows after lookup. Cost: still reads foreign charts (a foreign read error can break local status), and a foreign wait still prints a stray run-line header or local holders.
- O3. Make `lineRuns` cwd-aware. Cost: the scheduler's same-repo reads (src/admission.ts:219-248) would depend on the caller's folder.

### Q2 · How is each outcome proven?
Research: better-than-training · tests/status.test.ts:902-919, 1139-1210, tests/status-fixture.ts:115, tests/helpers.ts:114 (`cli` takes a cwd), tests/status-json.test.ts:96-112, 201 · charting proof below · existing helpers reach every case.
- O1. Steps added to kept tests in tests/status.test.ts and tests/status-json.test.ts, under the keep rule: inside and outside calls on two registered fixture repos (waiting lines and pause), the run-line test's multi-repo assertions moved to an outside call plus inside calls (foreign-only wait prints no run line in plain or `--charts`; with local waiters only local runs show), the invalid-readiness case gains a local live waiting step, a foreign unreadable chart leaves local status green, and `--json` from inside still shows a foreign-only wait. Reason: proof order, no new machinery. Cost: none found.
- O2. A new test file. Cost: duplicates fixture setup the kept tests already have.

### Q3 · Which text changes with the code?
Research: better-than-training · docs/reference/commands.md:44, docs/guide/02-set-up-a-repo.md:112, docs/guide/09-lifecycle.md:176-178, docs/reference/checks.md:20; skills/chart-issues/assets/shapes.md:96 and skills/prune-issues/SKILL.md:18 · the four docs state the all-repo behaviour; the two skill lines stay true.
- O1. Correct the four docs to the new scope and say that the all-repo text view is plain status outside a registered repo; no skill text changes. Cost: none found.

### Carries

- forks/signposts.md `## Taken` (1a, 2a, 3a, 4a).
- issues/chart/deferred-triggers/forks/deferral-carrier.md `## Taken` correction 2026-12-12 "Item 3 scope" (A's autopilot pick, all-repo waiting line), replaced by the operator's note of 2026-12-19.

## Findings

- Map: slots/merged/map.md (skipped batch, seat B), every point carried; the map-rebuttal section there (three precision points, all carried: Destination wording that promises no name redaction, the config-match distinction, the failed-scan proof).
- `currentRepo` (src/config.ts:361-371): a matching checkout without issues/config.yaml is skipped (null when no other match); a present but malformed matching config throws; several matches throw. Unchanged by this chart.
- No program parses plain status text: the watcher reads skills/watch-issues/scripts/observe.ts, mining uses `--json` and `--charts` (skills/mine-issues/SKILL.md:28), the door judges door-open.ts output for its own repo.

## Charting proofs

- 2026-12-19, free, A's shell at /home/ivan/Work/infra/akrogon (origin/main 3e553a1a, installed release 3e553a1a): `akrogon run-check --holder <chart>/direct --name status-scope -- bun test ./tests/status.test.ts -t "run line only while|names charts with waiting steps|invalid"`. Result: `check status-scope: 0`, 7 pass, 0 fail (log direct/check-status-scope-1797708308138-41441.log). Shows the kept tests the leaf extends run green today, `register`, `seedRunRecord` and `cli` with a cwd work, and the invalid-readiness case runs inside the fixture repo. Cleanup: none (fixtures self-clean). Limits: does not show the new behaviour; inside-repo filtering is the leaf's own proof.

## Taken

A's picks, full autopilot, 2026-12-19, decided by signposts 1a and 3a (fewest moving parts) and the standing value removing over adding:
- Q1 O1. Rejected O2 (reads foreign charts, stray header) and O3 (moves scheduler behaviour with the caller's folder).
- Q2 O1. Rejected O2 (duplicate setup).
- Q3 O1.

Binding avoidance mechanisms: select by name before scanning, never by scan success; filter runs before the wait test; `--json` keeps `current = null`; readiness and `--reports` owner lookup keep reading every repo.
