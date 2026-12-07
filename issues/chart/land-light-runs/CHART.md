# Chart: land-light-runs

## Destination

None: scrapped 2026-12-07 by the operator ("Land light runs - o2, scrap it"); the load test showed light runs beside a land slow it about 50% even at CPUWeight=10. Working aim was: light runs stop waiting out another leaf's land run, heavy runs still wait, and the land's red rate does not rise, proven by a same-host load test before handoff.

## Forks taken

- [Fence](forks/fence.md): A's pick 1a
- [Placement](forks/placement.md): A's pick 1a, decided by the test
- [Load test](forks/load-test.md): A's pick
- [Session signposts (copy)](forks/signposts.md)

## Open forks

- none (final-shape check pending)

## Fog

## Off route

- Heavy list (C) and exact-argv allowlist (D): forks/fence.md.
- Disk TMPDIR, CPUQuota caps: forks/placement.md.

## Pending steps

- N7 answered 2026-12-06 "N7a": pause both repos after the current framework land, run the load test, unpause.
- Held for a chart switch 2026-12-06T18:32:37Z (door to run-root-reclaim); resumes when the L arm reports.
- U arm failed 2026-12-06 (forks/load-test.md Charting proofs). L arm: operator "o1" 2026-12-06, runs in the next natural quiet window, nothing paused.
- L arm 2026-12-07: no clean run, near-clean L 1011 s vs A 673 s; operator "o2, scrap it" (forks/load-test.md). Load-test clone, logs and akrogon-light.slice removed 2026-12-07.

## Autopilot

- mode 2026-12-06T09:47:22Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: on semi-autopilot (operator 2026-12-06 "2a" moved merge-speed Q2 into this session); consultants B t5jn (claude claude-fable-5-2 high), C t5jp (agy neon high), D t5jq (pi openai/gpt-6.2-astra high), restarted for this chart; signposts issues/chart/solo-leaf-implement/forks/signposts.md

## Left open

- none

Closed 2026-12-07
