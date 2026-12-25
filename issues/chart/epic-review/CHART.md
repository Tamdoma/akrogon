# Chart: review of a finished epic or issue

## Destination

Before the last leaf of an issue lands, one fresh agent with a configurable model finds and fixes the serious faults of the whole issue, by itself and once per issue. If it does not finish or its work does not hold, the issue lands as reviewed.

Route: lifecycle
Checked: 2026-12-24T15:36:00Z akrogon@25189cc5a97263e5864fe6e453fbc2076124652f

## Forks taken

- [Epic review](forks/epic-review.md): yes, as the phase `harden` with an optional slot D, in the last leaf of every issue before it lands

## Open forks

- none

## Fog

- none

## Off route

- A run on an epic as a whole: each child issue gets its own, the operator asked about the cost of both.
- Direct-route leaves: the command starts no agents for them, the charting agent builds them itself.
- A second model for harden: the Opus 5.6 medium runs were stopped by the operator before any grading.

## Waiting steps

- none

## Done steps

- Owner: the charting agent. Origin: forks/epic-review.md, "Let's go with Sonnet". Action: when the release holding `harden-phase` is live, add the slot D recipe claude, claude-sonnet-5-6, high to `~/.akrogon/config.yaml`. Approved by the operator at the handoff review on 2026-12-24 (INTAKE message 15). Due check: `grep -c '"slug":"harden-phase".*"to":"merged"' issues/log.jsonl`. Done check: `akrogon config` prints slot d. Done 2026-12-24: release cf1a567c holds `harden-phase`, slot D is in `~/.akrogon/config.yaml` and `akrogon config` prints it.

## Mode record

- mode 2026-12-24T08:49:56Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/0b8d7b79-ca77-48c8-852b-37cec0ac087c.jsonl: no autopilot; the full autopilot run ended with faults-before-merge handed off. Consultants B and C asked by the operator's message 4

## Left open

- none

Handed off 2026-12-24
