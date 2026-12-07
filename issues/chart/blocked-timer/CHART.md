# Chart: blocked-timer

## Destination

`akrogon status` shows no running TIME and no busy note for a leaf while it waits on an unmerged blocker.

Route: direct (operator 2026-12-07: "This is a small fix. Fix it now."; reviewer slot B)

## Forks taken

- [Session signposts](../pair-repair/forks/signposts.md): same door session, operator 2026-12-07

## Open forks

- none

## Fog

## Off route

- The timer after unblock still counts from the leaf's first delivered prompt. For a leaf blocked from creation that is the first prompt after unblock. Only a leaf prompted before its blocker was added (pair-repair-rule) keeps its earlier start. Not changed: the operator asked about the waiting period.

## Pending steps

none

## Mode record

- mode 2026-12-07T10:35:22Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: no autopilot (pair-repair autopilot ended at its handoff); chart blocked-timer; consultant B t5pw (door-created, claude-fable-5-2 high) as reviewer

## Direct attempt

- slug: blocked-leaf-timer (owner issues/closed/blocked-timer/)
- landed SHA: b75f828d52f90003fe08b1a97fa81c0b1f180aca (release b75f828d live)
- review: B nits, no Fix (N1 seat still working when a blocker is added, N2 prompt-error note on a waiting leaf; both deferred with evidence to promote)
- trigger: none

## Left open

- none

Closed 2026-12-07
