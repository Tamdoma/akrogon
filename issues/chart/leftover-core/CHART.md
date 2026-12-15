# Chart: One leftover hc core no longer turns later test runs red

## Destination

A core left by a dead or interrupted test run is stopped wherever it listens, so it no longer blocks later test runs; a core that cannot be stopped still fails loudly.

Route: lifecycle

## Forks taken

- [signposts](forks/signposts.md): #217 first, then #216; fix inside the session's own processes; retire the setting; free proofs
- [own-folder](forks/own-folder.md): ask each core to stop in the folder it runs on, all at the same time

## Open forks

## Fog

## Off route

- hc starting a new core when a read call meets a dead socket: hc's own behaviour, another program.
- Finding which caller started the stray core on 2026-12-15: the state is reproduced directly, and the cleanup holds whoever starts it.

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-15T11:27:10Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/bcb09ff0-9ebd-455c-92fa-03c2e2e4e6a6.jsonl: on full autopilot; handed leftover-core (#217), fix-rounds-key (#216); consultants B

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-15`; "autopilot" read as Full autopilot, the mode this door session already ran
- consultant: B t6dc (door-created, pi openai/gpt-6.3-astra high), restarted before the first exchange (t6fp) and before the leaf review (t6fq); C and D ended by the operator's words
- signposts: A, original in issues/chart/leftover-core/forks/signposts.md
- route: lifecycle
- handed off: stop-own-folder
- usage: USAGE.md

## Left open

- Tamdoma/akrogon#217  leaf akrogon/stop-own-folder

Handed off 2026-12-15
