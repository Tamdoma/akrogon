# Brief: rule-split

## What

The chart-issues skill text is split by phase and by reader, so the door reads each rule at the step that uses it: handoff-only rules at handoff, rules for rounds the operator answers (drawings, plain-words rewrite, challenge check) only when a round goes to the operator, and late autopilot-only rules (the tie block) only under autopilot at their step. No sentence's meaning changes, no rule is loaded by trigger, and No autopilot reads every rule it reads today, at its phase.

## Why

A fresh door loads 55,000 to 60,000 tokens of skill text at open and carries handoff, operator-round and autopilot rules through every later call; the existing phase rule (SKILL.md `## Shared context`) is not followed because the files read at open hold handoff-only text (slots/merged/map.md L3 and rebuttal lines; signposts 2a and 6a).

## Done-criteria

1. Handoff-only rules (the handoff tree, leaf files, readiness shape, preflight and audit, the whole `## Direct route` section) live in files the door reads at its handoff step; operator-round formatting (drawings, plain-words rewrite, challenge check, reply key layout) lives in a file read when a round goes to the operator; the tie block lives in the autopilot file; under No autopilot nothing the door reads before its first consultant exchange holds handoff-only or autopilot-only text, and under autopilot the rules autopilot needs at entry stay where it reads them at open. Proof: the reviewing seat's reading with a section map, old location to new, showing every sentence kept.
2. No rule is loaded by trigger in any mode, and No autopilot reads every rule it reads today, at its phase. Proof: the reviewing seat's reading of the section map against forks/no-autopilot-reach.md Taken.
3. Every link, anchor and section reference in the chart-issues skill text, and every section the reading rule or a brief rule in questions.md names, resolves to an existing file and heading; tests/chart-shapes.test.ts reads the readiness example from its new single home. Proof: tests/docs-links.test.ts and tests/chart-shapes.test.ts, extended by the leaf.
4. Fresh start: a real door under No autopilot opening a fixture chart reads no handoff-only, operator-round-only or autopilot-only file before its first consultant exchange, read from its transcript; the run stops at that exchange. Proof: one narrow live run under the isolation in the design.
