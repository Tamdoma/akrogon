# Chart: The repo config offers no repair-round limit that does not exist

## Destination

The repo config no longer offers a repair-round limit that does not exist; every config file that still holds the key keeps loading. Map done, shared: issues/chart/leftover-core/slots/merged/map.md, M9 to M14, rebuttal without disagreement.

Route: lifecycle

## Forks taken

- [signposts](forks/signposts.md): 3a, retire the setting; no open fork after the map

## Open forks

## Fog

## Off route

- Rewriting the 12 other registered repos' config files: the key is ignored on read, and `akrogon init` drops it when it next writes a file.
- The leaf counter `state.fix_rounds`: a different value with live readers.

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-15T11:27:10Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/bcb09ff0-9ebd-455c-92fa-03c2e2e4e6a6.jsonl: on full autopilot; handed leftover-core (#217), fix-rounds-key (#216); consultants B
- mode 2026-12-15T11:37:12Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/bcb09ff0-9ebd-455c-92fa-03c2e2e4e6a6.jsonl: handover 2026-12-15T11:37:12Z /home/ivan/Work/infra/akrogon/issues/chart/fix-rounds-key/door-reset.log: handed fix-rounds-key (#216); consultants B (t6fq, door-created); signposts issues/chart/leftover-core/forks/signposts.md; instructions "chart them on autopilot. Use only slot b consultant, delete the rest." (operator, door t65r, 2026-12-15, both charts; C and D already ended); "Run Akrogon next when you're done with every chart." (operator, same door session, 2026-12-15, every handed chart, so after this one); never add a co-author to a commit message (operator's CLAUDE.md). State: left to do are the leaf draft from M9 to M13, B's leaf review after a restart, the main step M14 (remove the `fix_rounds` line from this repo's issues/config.yaml, verified with `akrogon config`), handoff, then `akrogon next`.
- mode 2026-12-15T11:37:46Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/14e368e4-f48a-4f8a-a74f-f133d3e1a3dc.jsonl: continue full autopilot (handover 2026-12-15T11:37:12Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-15`; "autopilot" read as Full autopilot, the mode this door session already ran
- consultant: B t6dc (door-created, pi openai/gpt-6.3-astra high), restarted before the first exchange and before this chart's leaf review (t6fs); C and D ended by the operator's words
- signposts: A, original in issues/chart/leftover-core/forks/signposts.md
- route: lifecycle
- handed off: retire-fix-rounds
- main step: 2026-12-15, removed the `fix_rounds: 12` line from issues/config.yaml; `akrogon config` at the registered root still loads and prints the default 3 until the leaf lands (working tree, not committed)
- usage: USAGE.md

## Left open

- Tamdoma/akrogon#216  leaf akrogon/retire-fix-rounds

Handed off 2026-12-15
