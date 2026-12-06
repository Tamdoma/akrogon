# Chart: land-check-deadline

## Destination

Each command of a land's merge pass is stopped once it runs past `max(20 min, 2 x its longest green run)` (60 min with no green history), its scope ended and the leg recorded red with the bound and the stuck script named; the command then reruns whole once, so a one-off hang still merges in the same land and nothing unrun ever merges. History since 2026-11-01 shows one leg past that bound (the 12-06 hang, stopped at 43 min instead of 282) and no green leg.

Route: lifecycle

## Forks taken

- [deadline](forks/deadline.md): A's picks 1-10 with the focused-check correction (dissent: C on rerun after a stop and on the attempt cause)
- [signposts](forks/signposts.md): A's picks 1a-5a (copy; original in framework issues/chart/verify-fixture-builds), with the operator correction of 2026-12-06

## Open forks

- none

## Fog

none

## Off route

- K1 (land hold): charted by door t126 in issues/chart/land-light-runs. K3, K4, K5: recorded in INTAKE.md only.

## Pending steps

## Mode record

- mode 2026-12-06T14:47:27Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4dace0c5-aa4d-487d-918e-f0f17e4c4469.jsonl: changed list, adds land-check-deadline on the operator's words (INTAKE.md "Source: operator 2026-12-06"); full autopilot continues; consultants B t5gh, C t5gj, D t5gk, door-created, restarted for this chart

## Autopilot

- switch-on: INTAKE.md "Source: operator 2026-12-06 (akrogon door t57w), decisions"
- signposts: A, copy with the operator correction of 2026-12-06 in forks/signposts.md
- route: lifecycle
- consultant: B t5k2 claude claude-fable-5-2 high; C t5k3 agy neon xhigh; D t5k4 pi openai/gpt-6.2-astra high, restarted 2026-12-06 for this chart
- consultant: D t5k4 (pi, openai/gpt-6.2-astra) dropped 2026-12-06 during the opening map: "Unable to verify model access right now. Please retry."  Its later return slots/map-D.md arrived after the drop and is ignored (not read, not merged). C t5k3 showed "blocked (auth)" once at start, then worked; not dropped.
- held: K1, same outcome as door t126's open chart land-light-runs

## Left open

- none

Handed off 2026-12-06
