# Chart: fix-loop-records

## Destination

akrogon records why each merge attempt went red, records test counts and script times on merge verify rows, files one seed per rerun-rescued test, takes `akrogon flaky --since`, and prints the fix-loop rates for a window with `akrogon scoreboard`. Four standalone issues, one report each: merge-attempt-cause/attempt-cause (#186), verify-suite-counts/suite-counts (#188), rescued-test-seeds/rescue-seeds (#189), fix-loop-report/fix-loop-scoreboard (#185, blocked by attempt-cause).

Route: lifecycle

## Forks taken

- [Seed decision #185](forks/seed-decision-185.md)
- [Seed decision #188](forks/seed-decision-188.md)
- [Seed decision #189](forks/seed-decision-189.md)
- [Record compatibility](forks/record-compat.md): A's pick 1a
- [Attempt cause](forks/attempt-cause.md): A's pick 1a
- [Suite counts](forks/suite-counts.md): A's pick 1a 2a 3a
- [Rescue seeds](forks/rescue-seeds.md): A's pick 1a 2a 3a
- [Fix-loop report](forks/fix-loop-report.md): A's pick 1a
- [Session signposts (copy)](forks/signposts.md)

## Open forks

- none

## Fog

## Off route

- 2026-12-12: owed steps here were moved to issues/chart/deferred-triggers/CHART.md `## Waiting steps` (or recorded under its `## Done steps`); this section is history.

- Seed 179 (duplicate attempt rows): its own seed, not in this chart's intake (B,C,D).
- `cover_run` on covered merged attempt rows (C): not asked by any report.
- The framework's non-satellite slice and a ± range in the report: no generic rule reproduces it (forks/fix-loop-report.md); the framework keeps its own cut if it wants one.
- Deleting the framework's saved query fix-loop.py: a framework-repo step after the report lands (decision #185: "Until it exists, the framework keeps its saved query").

## Pending steps

none

## Mode record
- mode 2026-12-05T07:28:34Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a07df3a-36be-4a1c-b49e-b41192d4ce87.jsonl: on semi-autopilot; handed solo-leaf-implement; consultants B (claude fable 5.2 high), C (agy neon high), D (pi gpt-6.2-astra high)
- mode 2026-12-05T19:13:00Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/91393e60-c571-415a-9071-4443f29397b4.jsonl: handover 2026-12-05T19:13:00Z /home/ivan/Work/infra/akrogon/issues/chart/fix-loop-records/door-reset.log: handed fix-loop-records (Tamdoma/akrogon#185, #186, #188, #189); consultants B t5f3 (claude claude-fable-5-2 high), C t5f4 (agy neon high), D t5f5 (pi openai/gpt-6.2-astra high); signposts issues/chart/solo-leaf-implement/forks/signposts.md; instructions "o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays." (operator 2026-12-05T14:22:09Z, door t126, this session's handed charts); "I want to do the signposts myself. Make sure the signposts cover everything, all of the directions." (operator 2026-12-05 mode correction, door t126, this session)
- mode 2026-12-05T19:14:08Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: continue semi-autopilot (handover 2026-12-05T19:13:00Z)

## Autopilot

- switch-on: INTAKE.md "Source: operator 2026-12-05 mode correction" and "Source: operator 2026-12-05T14:22:09Z"
- consultant: B t5fh claude claude-fable-5-2 high; C t5fj agy neon high; D t5fk pi openai/gpt-6.2-astra high (restarted at chart entry 2026-12-05T19:14Z)
- signposts: operator — original in issues/chart/solo-leaf-implement/forks/signposts.md
- route: lifecycle
- recorded only: B and C ask for signposts on this chart's directions (reader of reports, record compatibility, intake noise, seatless GitHub filing, scope edges, history, generic vs framework, ledger growth, proof level); the session's signposts ran once and are not asked again (SKILL.md Autopilot), so the built-in values decided.
- recorded only: akrogon flaky lists 21 tests (latest 2026-12-05T15:42:49Z "boundaries missed while the head due finishes coalesce to the latest"); none in the handed list.
- handed off: merge-attempt-cause/attempt-cause (Tamdoma/akrogon#186), verify-suite-counts/suite-counts (#188), rescued-test-seeds/rescue-seeds (#189), fix-loop-report/fix-loop-scoreboard (#185, blocked-by attempt-cause)
- pick against recommendation: none; every pick took the recommended option
- recorded only: seed 179 (duplicate attempt rows) matches part of attempt-cause's ground; not in the handed list
- usage: USAGE.md
- friction: hc wait wakes carried no child status (children list empty); collection went by report messages and return files.

## Left open

- none

Handed off 2026-12-05
