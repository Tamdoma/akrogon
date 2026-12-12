# Chart: codex-worktree-guard

## Destination

Worktree cleanup never reads "could not look into a process" as "nobody inside": a hidden agent process is placed by its own record or, unplaced, holds worktree removal with a visible reason until it is placed or exits. (Tamdoma/akrogon#207)

Route: lifecycle

## Forks taken

- [Signposts](forks/signposts.md)
- [Unknown process at removal](forks/unknown-process.md): unknown is its own state; harness-kind pids hold; placed only by threads the pid created; worktree removals only (A under Full autopilot)

## Open forks

- none

## Fog

- none

## Off route

- Run-root, direct-drop, setup rollback, builder/verify teardown and self-update removals: they do not consult the process scan (map v6 F4); the trigger does not reach them.
- A process that starts between the scan and `git worktree remove`: pre-existing for every process, not this mechanism (map g6 P5).

## Waiting steps

## Mode record

- mode 2026-12-12T18:04:25Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a476483e-119b-4ec6-b760-a72c405f9a65.jsonl: on full autopilot; handed codex-worktree-guard; consultants B t65d, C t65f (door-created); signposts issues/chart/codex-transcript/forks/signposts.md (same door session); instructions: operator 2026-12-12 in door t57w "1a" to "chart #207 on Full autopilot with the current B and C consultants, then run `akrogon next` after handoff" (scope: this chart)

## Autopilot

- switch-on: INTAKE.md `## Source: operator door t57w 2026-12-12T18:04:25Z`
- consultant: B t65d (pi, openai/gpt-6.3-astra, high), C t65f (claude, claude-fable-5-2, medium), door-created; restarted fresh for this chart as B t65k, C t65m
- consultant: B t65n, C t65p, same recipes, restarted fresh for leaf-review-1
- signposts: A, original in issues/chart/codex-transcript/forks/signposts.md
- route: lifecycle
- needs: none foreseen (free proofs; any paid launch is under the standing 3b grant)
- handed off: hidden-process-hold (issues/open/codex-worktree-guard/), sources Tamdoma/akrogon#207
- dropped: none
- recorded only: none
- friction: leaf-review-1 fixed 12 findings (slots/merged/leaf-review-1.md); two residues held in design `## Held disagreements` (cross-process in-session resume, lock inode collision across codex homes); Taken corrected 2026-12-12 (start time from /proc/uptime, newest record decides)
- usage: chart codex-worktree-guard - operator wait 22.1 min, operator turns 2; A=73599, B=15394, C=59841 output (outcome done)

## Left open

- none

Handed off 2026-12-12
