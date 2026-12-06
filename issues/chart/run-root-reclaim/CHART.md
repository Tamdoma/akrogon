# Chart: run-root-reclaim

## Destination

Every dead held run's RAM folder under run_root is removed, however the run ended, by the run itself or by one listener-driven sweep over claims; nothing without a claim is touched. Aim: a held run's RAM folder under run_root is gone soon after the run ends, however it ends, and no dead run keeps RAM (Tamdoma/akrogon#195).

## Forks taken

- [Seed decision #195](forks/seed-decision.md)
- [Reclaim mechanism](forks/reclaim.md): A's pick, final after two final-shape checks
- [Session signposts (copy)](forks/signposts.md)

## Open forks

- none

## Fog

## Off route

- Home tags, record `tmp` field, guard ExecStart removal, sweeps in admission/reconcile/stop, legacy heuristics, a timer unit: forks/reclaim.md.

## Pending steps

- Route: Direct, by the operator's decision in #195 ("fixes it itself through the manual route").

## Mode record

- mode 2026-12-06T18:32:37Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: continue semi-autopilot; chart added by the operator via t346 (#195 operator decision)

## Autopilot

- consultants B t5mh (claude claude-fable-5-2 high), C t5mj (agy neon high), D t5mk (pi openai/gpt-6.2-astra high), restarted for this chart

## Direct attempt

- slug: run-folder-reclaim
- landed SHA: 230a65ec82de22e4cf5ba0def3b5fbc75dff01e0
- trigger: none
- note: direct is chosen by the operator's own decision in #195 although the door runs under Semi-autopilot (SKILL.md Direct route lists autopilot as a refusal); the operator's words win.

## Left open

- none

Closed 2026-12-06
