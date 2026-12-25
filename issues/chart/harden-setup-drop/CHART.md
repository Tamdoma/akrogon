# Chart: harden-setup-drop

## Destination

A passing error on a later pass leaves a working slot D and its commits in place; the drop for a failed worktree setup applies to setup failing.

Route: lifecycle
Checked: 2026-12-24T17:15Z akrogon@cf1a567cf2d559de870903f860c4842e9437a4df

## Forks taken

- [signposts](forks/signposts.md): A's picks Q1 a, Q2 a, Q3 a, Q4 a (full autopilot)
- [setup-failure](forks/setup-failure.md): A's picks Q1 O1, Q2 O1, Q3 O1, Q4 O1, one leaf

## Open forks

- none

## Fog

- none

## Off route

- A failed start of slot D, also when it comes from one failed hc read inside `startSeat`: the harden contract drops D there, and no work exists yet.
- The exit code of a follow-up dispatch (`phaseWake`), which stays 0 after a printed error: the same in every phase, and nothing is lost by it.

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-24T16:43:49Z t108j /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/399b48fc-de44-482a-83dd-5b1b9dfa8b93.jsonl: on full autopilot; handed stalled-next-pass (Tamdoma/akrogon#228), harden-setup-drop (Tamdoma/akrogon#229), repair-by-substance (Tamdoma/akrogon#230, Tamdoma/akrogon#231); consultants B (door-created, pi openai/gpt-6.3-astra high)
- mode 2026-12-24T17:05:24Z t108j /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/399b48fc-de44-482a-83dd-5b1b9dfa8b93.jsonl: handover 2026-12-24T17:05:24Z /home/ivan/Work/infra/akrogon/issues/chart/harden-setup-drop/door-reset.log: handed harden-setup-drop (Tamdoma/akrogon#229), repair-by-substance (Tamdoma/akrogon#230, Tamdoma/akrogon#231); consultants B t108q (door-created, pi openai/gpt-6.3-astra high, name ak-slot-b-t108j); signposts issues/chart/stalled-next-pass/forks/signposts.md; instructions: operator 2026-12-24 message 1, session scope, verbatim: "4 issues pulled. Full autopilot mode. Slot b consultant: pi gpt 6.3 astra high effort."; the opening map is done and covers this chart: issues/chart/stalled-next-pass/slots/merged/map.md (its last section is this chart's state) and slots/map-rebuttal-B.md
- mode 2026-12-24T17:05:53Z t108j /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/7e46bdfc-b4c4-4531-86f5-910b6b85707e.jsonl: continue full autopilot (handover 2026-12-24T17:05:24Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-24 message 1`
- signposts: A (original in issues/chart/stalled-next-pass/forks/signposts.md)
- route: lifecycle
- handed off: setup-failure-drop
- usage: [USAGE.md](USAGE.md)

## Left open

- none

Handed off 2026-12-24
