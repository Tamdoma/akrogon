# Brief: clean-start

## What

The door starts a fresh A session after the signposts round in every mode, by the existing handover. This also clears a used session's earlier history before any map, so no separate reset at entry is added. Fresh A reads `## Taken` and `## Needs` of the signposts record and `## Taken` of every fork answered in the session, opening a `## Question` only when a follow-up names a printed option absent from Taken.

## Why

The signposts round leaves about 90,000 tokens per later call that the map does not use (this session 214,223 context before its map; a fresh door near 111,779), and a used session started codex-worktree-guard at 301,961 (forks/no-autopilot-reach.md, slots/merged/map.md L2, L2b, L9).

## Done-criteria

1. SKILL.md `## Handover`, `## Open` and assets/handover.md, autopilot.md and shapes.md `## Mode record` state the boundary: once every signposts question is recorded (answered, or unanswered where questions.md allows it under Semi-autopilot) and the summary is printed, the door copies an operator's reply into INTAKE.md (only when the operator answered) and chat-only instructions into the handover entry, closes its open span, appends the handover entry naming the same chart, and queues the reset; the only printed line is the existing handover footer; fresh A continues the same chart under the recorded mode, opens a new span, does not restart consultants (a same-chart handover is not a chart entry), and reads only what the What names. Proof: the reviewing seat's reading.
2. When operator input arrives at the boundary and the reset does not happen (door-reset.ts `superseded`), the old session, on its next turn, appends `continue <mode> (handover <time> superseded)` to the Mode record, which consumes the entry, and continues the chart; no entry is left unconsumed. Proof: the reviewing seat's reading of the rule, and the live run of criterion 3 sending input at the boundary once.
3. Fresh start: a real door under No autopilot that prints the signposts round and receives a reply typed into its terminal resets, and the fresh session's transcript shows it read only Taken and Needs and continued to the map, with its context at the first map brief recorded; a second run with input typed during the reset window shows the superseded path. Proof: one narrow live run per case under the isolation in the design.
