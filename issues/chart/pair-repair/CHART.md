# Chart: pair-repair

## Destination

B repairs code-plus-proof pairs in check.repair, A keeps the three exceptions, a blind replay of past pairs decides whether a fresh reader checks B's pair repairs, akrogon goes first, and in-flight lists finish as written.

## Forks taken

- [Signposts](forks/signposts.md): taken 2026-12-07: session priorities, proof bar, B's independence, reach, rollout
- [Replay](forks/replay.md): operator 1a 2a: 20 cases, same tests score A's first repair and B; reader dropped only at B >= A and at most 2 of 20 B failures
- [Rule text](forks/rule-text.md): A's pick: every Fix but three when `pair_repair: true`; acceptance by kept proof or B's red/green reproduction in proof order
- [Counting and trial](forks/trial.md): A's pick: `--pairs` marker, temporary repo key, 5-leaf zero-escape akrogon trial, framework checkpoint before removal
- [Reader form](forks/reader.md): not needed: the replay gives no reader (B 19/20, A 19/20, B fails 1 <= 2)

## Open forks

- none

## Fog

## Off route

## Pending steps

- Remove the replay pins at chart end: `git for-each-ref refs/replay/pair-repair --format='delete %(refname)' | git update-ref --stdin` in framework and akrogon (pinned 2026-12-07, framework 456, akrogon 62, including direct review-to-fix hand-offs).

## Mode record

- mode 2026-12-06T22:47Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: no autopilot (new door run); consultants B t5pw, C t5px, D t5py (door-created, restarted for this chart)
- mode 2026-12-07T08:10:24Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: on semi-autopilot (operator 2026-12-07 "1a 2a, do this on autopilot"); handed: pair-repair; consultants B t5pw, C t5px, D t5py; signposts issues/chart/pair-repair/forks/signposts.md

## Autopilot

- signposts: operator 2026-12-07; replay fork: operator 2026-12-07
- rule-text: A, by P2, 1a, 4b; dissent B (sourceless correction)
- trial: A, by 4b, 5a; dissent D (no command change)
- replay: B 19/20, A 19/20 on A's shipped scorers; 2a gives B the pairs with no reader; case 15 (B rewrote an expectation to fit its own output) recorded for the operator, not held
