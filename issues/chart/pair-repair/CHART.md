# Chart: pair-repair

## Destination

B repairs code-plus-proof pairs in check.repair, A keeps the three exceptions, a blind replay of past pairs decides whether a fresh reader checks B's pair repairs, akrogon goes first, and in-flight lists finish as written.

## Forks taken

- [Signposts](forks/signposts.md): taken 2026-12-07: session priorities, proof bar, B's independence, reach, rollout
- [Replay](forks/replay.md): operator 1a 2a: 20 cases, same tests score A's first repair and B; reader dropped only at B >= A and at most 2 of 20 B failures

## Open forks

- [Rule text](forks/rule-text.md): what B repairs, what accepts it, mixed lists
- [Counting and trial](forks/trial.md): log marker, akrogon-first switch, trial pass and owner
- [Reader form](forks/reader.md): only if the replay calls for a reader

## Fog

## Off route

## Pending steps

- Remove the replay pins at chart end: `git for-each-ref refs/replay/pair-repair --format='delete %(refname)' | git update-ref --stdin` in framework and akrogon (pinned 2026-12-07, framework 456, akrogon 62, including direct review-to-fix hand-offs).

## Mode record

- mode 2026-12-06T22:47Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: no autopilot (new door run); consultants B t5pw, C t5px, D t5py (door-created, restarted for this chart)
- mode 2026-12-07T08:10:24Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: on semi-autopilot (operator 2026-12-07 "1a 2a, do this on autopilot"); handed: pair-repair; consultants B t5pw, C t5px, D t5py; signposts issues/chart/pair-repair/forks/signposts.md

## Autopilot

- signposts: operator 2026-12-07; replay fork: operator 2026-12-07
