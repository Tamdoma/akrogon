# Signposts: leftover-core

Copy of issues/chart/leftover-core/forks/signposts.md (original), verbatim.

Original. Session charts: leftover-core, fix-rounds-key. Copy in the other chart.

## Question

Decision record under Full autopilot (A answers). Research: slots/merged/signposts-research.md, read 2026-12-15. Proposed answers: issues/chart/docs-refresh/forks/signposts.md.

### 1 · What ranks first, and in what order do the charts run?

Research: better-than-training · tests/hc-fixture.ts `hcCore` (the first core of each worker sweeps before anything else) and Tamdoma/akrogon#217, 2026-12-15 · one leftover core turns every verify and land run on the machine red, while #216 reports no leaf that went wrong · it put the test fault first.
- 1a: leftover-core, then fix-rounds-key. Cost: the config key stays a little longer.
- 1b: fix-rounds-key first. Cost: its own verify can be turned red by the open fault.

### 2 · What may the cleanup touch?

Research: better-than-training · tests/hc-fixture.ts `sweepAbandoned`, `daemons`, `link`; tests/hc-fixture-retry.test.ts · daemons are found by exact session name and the owner pid is checked dead first, so neighbours are told apart by name, not by folder · it made the boundary the dead worker's own session in whichever folder its core runs.
- 2a: only processes of the dead worker's own session, wherever that core listens; a core that cannot be stopped still fails loudly and keeps its folder. Cost: an unreachable core still blocks.
- 2b: kill by pid whatever remains. Cost: skips hc's own shutdown of its terminals and hides a core that does not stop.

### 3 · Does #216 restore the limit or retire the setting, and what must keep working?

Research: better-than-training · commit 57e6523c (2026-10-11), tests/phase.test.ts case `cap`, src/config.ts `parseRepoConfig` · the limit was removed on purpose and a kept test requires going past it; two retired keys are already dropped on read while unknown keys stay refused · it closed "restore the limit" and made old files loading a hard limit.
- 3a: retire the setting; every config file that still holds it loads. Cost: a file can carry a dead line until init rewrites it.
- 3b: restore the limit. Cost: reverses the operator's change.

### 4 · What proof is enough?

Research: better-than-training · forks/own-folder.md `## Charting proofs`, a free run on hc 0.1.23 · the bad state can be built directly in under a second · it made recreating the interruption unnecessary.
- 4a: free recorded runs, red before and green after; a kept test only under the keep rule. Cost: the exact moment of the interruption stays unobserved.
- 4b: recreate the interrupted run. Cost: a race, repeated runs, no better evidence.

## Findings

B returned questions, not picks; no standing dissent.

## Taken

A's picks (Full autopilot), 2026-12-15:
1. 1a. Rejected 1b: the fault can stop the other chart's own landing.
2. 2a. Rejected 2b: it trades a loud failure for a hidden one.
3. 3a. Rejected 3b: reverses commit 57e6523c.
4. 4a. Rejected 4b: a race proves nothing more than the built state.

Standing from the earlier record, unchanged: a test fault is fixed in test code, and undocumented tool behaviour is used only as observed by a probe.

Account: the session removes a fault that blocks every run, then removes a setting that promises something false. Traps avoided: cleanup that reaches a neighbour or hides a stuck core (2a), old config files that stop loading (3a).

## Needs

- none (free local proofs only)
