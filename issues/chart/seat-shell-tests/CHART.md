# Chart: akrogon

## Destination

A direct `bun test` from an agy, pi or codex seat shell gives the same result as a clean shell, and test-rendered wrappers never chain through an akrogon wrapper (Tamdoma/akrogon#165).

Route: lifecycle

## Forks taken

- [signposts](forks/signposts.md): 1a 2a 3a 4a (operator)
- [fix-shape](forks/fix-shape.md): preload drops tool-entry PATH entries and BASH_ENV; one name-based isToolEntryDir for preload, realBash and run-check (A, semi-autopilot)

## Open forks

none

## Fog

none

## Off route

- A direct run inside a live seat's tools/t-* cgroup: the kernel cgroup decides placement and no env strip changes it (slots/map-b.md fog).
- The other seat names (CLAUDE_CODE_SHELL, AKROGON_SEAT_*, AKROGON_TOOL_CGROUP): inert without PATH and BASH_ENV (fix-shape 1).

## Pending steps

none

## Mode record
- mode 2026-11-28T07:12:32Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/cbe6ffb3-cf96-4e61-ac35-95fbfe7b9209.jsonl: on semi-autopilot; handed seat-shell-tests; consultants B agy neon high, C pi devin/swe-2-1-max high (door-created)

## Autopilot

- signposts: operator, original in issues/chart/seat-shell-tests/forks/signposts.md
- route: the operator asked for "manual route" (old word for Direct); under Semi-autopilot the skill offers only Lifecycle (autopilot.md), so the chart takes Lifecycle unless the operator turns autopilot off before handoff
- consultant C effort: operator named harness pi and model swe-2-1-max (config id devin/swe-2-1-max) without an effort; high, as in ~/.akrogon/config.yaml slot a
- handoff review (A): one issue seat-shell-tests, one leaf clean-test-env, registered repo akrogon, no grants, inputs, produces or live runs; seats from repo and machine config (no slots block: no model-sensitive work); route lifecycle (Semi-autopilot; operator's "manual route" not available under autopilot); leaf retires learnings/LESSONS.md agy tool-entry line
Handed off 2026-11-28
