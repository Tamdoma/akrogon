# Chart: codex-transcript

## Destination

A hardened codex seat (codex-cli 0.177.1, non-dumpable) names its current rollout again through the thread-writer lock it holds, and any seat whose /proc reads are refused answers null rather than an older label. Log rows, timing rows, seats.yaml entries and usage records name codex transcripts again. The cause: `proc` in `src/transcript.ts` reads cmdline, environ and fd as one, and a refusal drops the seat to the terminal label.

Route: lifecycle

## Forks taken

- [Signposts](forks/signposts.md): A's picks 1a 2a 3a 4a 5a 6a (Full autopilot)
- [Codex route](forks/codex-route.md): A's pick: split /proc reads, lock route by inode in the lock folder, one candidate or null

## Open forks

- none

## Fog

- none

## Off route

- Worktree removal guard blind to hardened codex (`src/reconcile.ts` `procTargets`): different mechanism, filed. Last operation: created https://github.com/Tamdoma/akrogon/issues/207
  Next: none intake submitted
- Account-selected codex homes (`omarchy-agent-account-exec` `CODEX_HOME`): a seat under another home reads null; no host has one today.

## Pending steps

- none

## Mode record

- mode 2026-12-12T16:13:51Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ac8e6dee-b6eb-4d33-88f3-b975ea136dea.jsonl: on full autopilot; handed codex-transcript, pair-repair-cleanup, deferred-triggers; consultants B t64j, C t64k (door-created); instructions: operator 2026-12-12 "run akrogon next after each chart" (scope: this session, every handed chart, run after its handoff), overriding the skill's no-dispatch-at-handoff rule

## Autopilot

- switch-on: INTAKE.md `## Source: operator door t57w 2026-12-12T16:13:51Z`
- consultant: B t64j (pi, openai/gpt-6.3-astra, high), C t64k (claude, claude-fable-5-2, medium), door-created
- signposts: A, original in issues/chart/codex-transcript/forks/signposts.md
- route: lifecycle
- handed off: codex-lock-transcript (issues/open/codex-transcript/), sources Tamdoma/akrogon#205
- recorded only: flaky tests listed by `akrogon flaky` (last flips 2026-10-17 to 2026-10-24), outside the handed list
- friction: leaf review 1 widened ownership by fixes: tests/door-agent.ts and tests/door-reset.test.ts (t9 F1, z9 F1) and the stale agy expectation in tests/e2e/kinds.e2e.ts (t9 F4, z9 F2); no new grant
- usage: chart codex-transcript - operator wait 23.2 min, operator turns 1; A=73540, B=16051, C=50017 output (outcome done)

## Left open

- none

Handed off 2026-12-12
