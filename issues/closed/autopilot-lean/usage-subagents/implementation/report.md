# Implementation report: usage-subagents

Base `4fcb189965e3ea878e450fab0ce4e52a35dd2253` (origin/main, unchanged at every refresh, branch never moved by a refresh). Committed head `7985d2848a5fa9ce1a6643b7270d7ff69527cda3`.

## Changed files

- `skills/chart-issues/scripts/chart-usage.ts` (48a9ffdd): `claudeGroups` holds the message.id grouping and span rule, now shared by the main session and subagents. `claudeSubagents` reads `<dir>/<id>/subagents/agent-*.jsonl` (missing folder: zero), validates timestamp, `message.id` and the four usage keys (a bad file makes the session unmeasured, naming file and field), and applies no `isSidechain` filter. `SessionResult.subagents` is null for codex and pi. Each seat prints `  subagents calls N, ...` or `  subagents unmeasured (<harnesses>)` after its token rows. The summary prints `<seat>=<own + sub> (subagents <sub>)` or `<seat>=<own> (subagents unmeasured)`. The line `- subagent usage is not counted.` is deleted. Outcome logic unchanged.
- `docs/guide/08-hand-off.md:46` (48a9ffdd): the usage summary line says claude output includes subagent output and codex or pi seats show unmeasured.
- `tests/fixtures/chart-usage/claude/subagents/agent-b.meta.json` (7985d284): prettier layout only, parsed JSON identical. Reason: the blocking `format` check rejected the planning-era fixture (`check-format-1797112504734-1552984.log`). Commit carries the `Test-Change:` trailer.

No test assertion changed. No removal of a check, gate or test step.

## Proofs

| Criterion | Proof | Commit | Result |
|---|---|---|---|
| C1 claude subagent line and summary | `akrogon run-check --name criteria-green -- bun test ./tests/chart-usage.test.ts` (spans test: `calls 3`, `A=1190 (subagents 160)`, stdout line 1 = USAGE.md line 1; writes test: zero line, `A=268671 (subagents 0)`, note line gone) | 7985d284 | `check criteria-green: 0 .../implementation/check-criteria-green-1797112525703-1560942.log`, 21 pass 0 fail |
| C1 deliberate break | subagent read returns no files (`false && existsSync(dir)`), reverted before commit. `akrogon run-check --name break-no-subagent-files -- bun test ./tests/chart-usage.test.ts` | working tree on 4c1c38f2 + code change | `check break-no-subagent-files: 1 .../implementation/check-break-no-subagent-files-1797112490318-1544447.log`, spans test fails: `Expected to contain: "calls 3"`, received `  subagents calls 0, ...`. 20 pass 1 fail |
| C2 codex and pi seats | same run: `  subagents unmeasured (codex)`, `B=49427 (subagents unmeasured)`, `  subagents unmeasured (pi)`, `A=290 (subagents unmeasured)`, `outcome done` | 7985d284 | green in `check-criteria-green-1797112525703-1560942.log` |
| Red before code (planning) | `check criteria-red: 1 .../implementation/check-criteria-red-1797112357194-1519167.log`, 18 pass 3 fail | 4c1c38f2 | red as planned |

## akrogon verify

- First run on 48a9ffdd: red. `verify format: 1 .../check-format-1797112504734-1552984.log` (`[warn] tests/fixtures/chart-usage/claude/subagents/agent-b.meta.json`), `test` blocked by format, `typecheck: 0`. Cause in the leaf's diff (planning fixture); repaired in 7985d284. Wall time 7 s.
- Second run on 7985d284: green. `verify format: 0 .../check-format-1797112529526-1561744.log`, `verify typecheck: 0 .../check-typecheck-1797112532583-1561744.log`, `verify test: 0 .../check-test-1797112693778-1561744.log`, `verify leaf 7985d2848a5fa9ce1a6643b7270d7ff69527cda3: green`. Wall time 2 min 48 s.

No paid session, no live run, no `merge_checks`.

## Known limitations

- Codex, pi and agy subagent storage is not read (design exclusion). A mixed seat prints unmeasured even for its claude part (G6).
- The subagent line keys follow the seat's row order, not G4's listed order (plan Implementation notes).
