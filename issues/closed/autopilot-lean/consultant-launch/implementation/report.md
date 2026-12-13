# Implementation report: consultant-launch

Base 34077b328261abbf1717f05613a1e06d2cbf1651, committed head 48df6289 (a0bd09f7 plus an empty commit carrying the `Test-Change: tests/AREA.md` trailer; same tree, so proofs on a0bd09f7 hold).

## Changed files

- `src/seat.ts`: `launch` takes a `flags` argument placed after the harness argv and before the task. `startConsultant` passes `consultantFlags(repo, config)`: for a `claude` harness `--mcp-config <repo.root>/.mcp.json` (only when the file parses with at least one `mcpServers` key), then `--strict-mcp-config --no-chrome`. An absent or blank file, `{}` or an empty `mcpServers` adds no `--mcp-config`. A nonblank file must be a JSON object. If present, `mcpServers` must map names to objects. A parse or shape error names the path (G2). Other harnesses get none (G4). `startWatchConsult` passes `[]`. `harnessArgv` and `startSeat` are unchanged (G1: no detection of machine-line duplicates).
- `docs/reference/commands.md`: `akrogon seat` row describes the `--slot` claude flags.
- `tests/AREA.md`: e2e line names `consultant-launch.e2e.ts`.
- `tests/hc-start.test.ts`: planned step removed, file restored to base (see below).

## Refreshes

- Start of pass: origin/main 4fcb1899 = base, branch up to date (head 79536ee7).
- Before handoff: base 4fcb1899 → 34077b32, head a30d51da → a0bd09f7. Conflict in `tests/AREA.md` resolved keeping main's door-exchange line and this leaf's e2e addition. Main changed `skills/chart-issues/SKILL.md` (door starts consultants through `exchange.ts`, which calls `startConsultant` with `requireRepo`'s registered repo), an input of the C2 tier, so C2 reran on the new head.

## Proofs

| Criterion | Command | Commit | Result |
|---|---|---|---|
| C1 argv | `akrogon run-check --name c1-green -- bun test --timeout=120000 ./tests/watch-consult.test.ts ./tests/hc-start.test.ts ./tests/seat.test.ts` | worktree before commit d609b73e (same code as c449abc3) | 36 pass, 0 fail. `check c1-green: 0 implementation/check-c1-green-1797112900062-2377530.log` |
| C1 argv | `akrogon verify` (test check, new case also `--rerun-each=5`) | a0bd09f7 | green, 1703 + 50 pass, 0 fail. `check-test-1797115344535-258269.log` |
| C2 drop + mcp | `akrogon run-check --name c2-live -- env AKROGON_SESSIONS=8 AKROGON_SESSION_MINUTES=30 AKROGON_E2E=consultant-launch AKROGON_E2E_ROOT=$TMPDIR/clg AKROGON_E2E_OUT=<leaf>/implementation/consultant-launch sh -c '<drop & mcp side by side, as the tier header>'` | a30d51da | `second-call context: flagged 46647, unflagged 58745` (12,098 fewer), mcp pass. `check c2-live: 0 implementation/check-c2-live-1797115133488-237236.log`. Wall 1m24s |
| C2 drop + mcp | same command, `--name c2-live-rebased`, root `$TMPDIR/clg2` | a0bd09f7 | `second-call context: flagged 46631, unflagged 58698` (12,067 fewer), mcp pass. `check c2-live-rebased: 0 implementation/check-c2-live-rebased-1797115457060-630280.log`. Wall 1m48s |

C2 recordings (from the last run): `implementation/consultant-launch/` holds `drop-second-call.json`, `drop-calls.json`, `drop-argv.json` (flagged argv ends `--disallowedTools=AskUserQuestion --strict-mcp-config --no-chrome <task>`), `consultant-akr-e2e-launch-mcp.json` (argv holds `--mcp-config <scratch root>/.mcp.json --strict-mcp-config --no-chrome <task>`), `mcp-call.txt` (consultant transcript holding `mcp__probestub__probe_ping` answered `pong`) and screens. Both tiers stopped clean: `{"left":[]}` in each absence file on every run.

Red before (planning, head 4fcb1899): `check criteria-red: 1 implementation/check-criteria-red-1797112773319-1857515.log`, drop `Expected: >= 10000 Received: 22`, watch-consult case red.

## Deliberate breaks

- mcp case (never red on base). Break: `consultantFlags` returned `['--strict-mcp-config', '--no-chrome']` only. `akrogon run-check --name mcp-break -- env AKROGON_SESSIONS=4 AKROGON_SESSION_MINUTES=30 AKROGON_E2E=consultant-launch AKROGON_E2E_ROOT=$TMPDIR/clb AKROGON_E2E_OUT=<leaf>/implementation/consultant-launch-mcp-break bun test --timeout=2400000 ./tests/e2e/consultant-launch.e2e.ts -t mcp` on a30d51da plus the break: `error: the consultant called probe_ping and got pong / Received: null`, `check mcp-break: 1 implementation/check-mcp-break-1797115036381-3177310.log`. Wall 30m03s (the case polls to its 30-minute deadline). Tier clean `{"left":[]}`. Break reverted, never committed.
- hc-start step (never red on base). Break 1: flags appended after `harness.argv` in `startSeat`. Red at the kept assertion `cmd.at(-2)` (`Received: "--no-chrome"`) before the step ran: `check hc-start-break: 1 implementation/check-hc-start-break-1797112907630-2406226.log`. Break 2: flags inside `harnessArgv` before `--disallowedTools`. Red in kept `tests/seat.test.ts` element pins (3 cases): `check harnessargv-break: 1 implementation/check-harnessargv-break-1797112931392-2488149.log`. Kept tests catch both realistic placements, so the step was removed in a0bd09f7 with a `Test-Change:` trailer, the kept assertions standing as the lifecycle-seat proof. Recorded under plan.md `## Implementation notes`.

## Paid sessions

Grant: standing 3b (`readiness.yaml` grants[0]), operation "the live runs in done-criterion 2". Budgets: mcp-break `AKROGON_SESSIONS=4` (2 planned + spare), c2-live and c2-live-rebased `AKROGON_SESSIONS=8` (5 planned + 3 spare), all `AKROGON_SESSION_MINUTES=30` (plan budget; longest door-reads green 82 s). The runs used 2 + 5 + 5 harness sessions. In `c2-live`, the MCP door `99f65633-ce63-4022-a6eb-977cc6d7854b` also ran one Claude Opus 5.5 subagent to fetch GitHub README documentation (`subagents/agent-af0dfa2dd95d54a55.jsonl`, standing grant 3b). Including that subagent brings the run to 6 of 8 budgeted sessions. Every tier stopped cleanly and the scratch roots under `$TMPDIR` were removed.

## Known limitations

- A credentialed real project server and an invalid `.mcp.json` at a live launch are not exercised live; the invalid-file refusal (G2) has no kept test, as the plan names none.
- Removed tests: none beyond the hc-start step above (no proxy removals).
