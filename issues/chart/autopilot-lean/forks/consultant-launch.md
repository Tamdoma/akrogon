# Lean launch for door-created Claude consultants

## Question

Q1. Door-created Claude consultants start with the machine launch line (`akrogon config` harnesses.claude) plus `--settings` permissions and `--disallowedTools=AskUserQuestion` added by src/seat.ts harnessArgv. Their first call carries about 48.9k context (B in this session: 28,651 read plus 20,236 written at 18:31:00Z, 48,887 read at the second call). Which extra flags, if any, should the consultant launch add? Options from the probes below: `--strict-mcp-config` only (no MCP servers); `--strict-mcp-config --disable-slash-commands` (no MCP servers, no skills); none (drop the leaf). Seats in the lifecycle (plan, implement, check) are outside this fork.

### Carries

- Signposts Taken: 1a (consultant model, effort and count unchanged), 6a.
- Split Taken: leaf consultant-launch.
- Bench Taken: every bench seat on a measured harness; each leaf's gate is its own narrow live check.
- Map (slots/merged/map.md): L4 and rebuttal line L4 (token-spend's Off route was an autopilot pick, token-spend/CHART.md:26).
- The direct route sends B the prompt `check-issue <slug> slot=B ...` (SKILL.md `## Direct route` step 4), a skill invocation; the leaf-review and exchange briefs name files by path.

## Charting proofs

Budget: 4 paid calls, each capped by `--max-budget-usd 0.25` in the argv; reason: measure the base context each flag set removes. Standing grant 3b covers paid launches.

- Command: `akrogon run-check --holder <chart>/direct -- claude -p "Reply with the single word ok." --model claude-haiku-5-5 --output-format json --max-budget-usd 0.25 --no-session-persistence --dangerously-skip-permissions [flags]`, cwd /home/ivan/Work/infra/akrogon, operator's logged-in claude account, 2026-12-12. Logs: direct/check-run-1797106162142-2358951.log and the three after it.
- Observed first-call context (input + cache read + cache write):
  - no extra flag: 33,897 ($0.0045)
  - `--strict-mcp-config`: 32,027 (minus 1,870)
  - `--strict-mcp-config --disable-slash-commands`: 27,845 (minus 6,052)
  - `--strict-mcp-config --exclude-dynamic-system-prompt-sections`: 31,732 (minus 2,165)
- Cleanup: none needed (`--no-session-persistence`, print mode).
- Limits: measured on claude-haiku-5-5, not the consultant model claude-fable-5-2, whose system prompt may differ; the differences are base text and transfer only as an estimate; a one-word prompt, so tool use and the brief are not exercised; does not show whether a consultant's notes change without skills or MCP servers.

Second probe set, 2026-12-12, after rebuttal finding w7 (a real consultant's second call carries about 11k more than its first, the MCP connectors joining after start). Budget: 3 print-mode calls capped by `--max-budget-usd 1.5` in the argv, then 2 interactive sessions of one short task each (interactive mode takes no budget flag; bounded by the task "run true, reply ok"); reason: measure the call-2 jump on the consultant model. Standing grant 3b.

- Print mode on claude-fable-5-2 (`akrogon run-check --holder <chart>/direct -- claude -p "<run true, reply ok>" --model claude-fable-5-2 --effort high --output-format stream-json --verbose --max-budget-usd 1.5 --no-session-persistence --dangerously-skip-permissions [flags]`): call 1 / call 2 = 32,828 / 34,808 (no flag, $0.38), 32,788 / 32,904 (`--strict-mcp-config`), 32,788 / 32,907 (`--strict-mcp-config --no-chrome`). Print mode does not load the interactive connectors, so it does not reproduce a consultant.
- Interactive, the consultant recipe (`hc run --bg --no-parent --cwd /home/ivan/Work/infra/akrogon -- claude --model claude-fable-5-2 --effort high --settings '<the machine line's env plus denyInsteadOfPrompting>' --dangerously-skip-permissions --disallowedTools=AskUserQuestion [flags] "<run true, reply ok> [probe <v>]"`), transcripts 25877a98 (no flag) and fa5ab385 (flags):
  - no flag: call 1 49,068, call 2 59,430 (written 10,362 at call 2)
  - `--strict-mcp-config --no-chrome`: call 1 43,924, call 2 44,011
  - difference: 5,144 at call 1, 15,419 at every later call (26%).
- Cleanup: terminals t663 and t664 killed and removed by A (`hc rm` answered `removed`); `hc list` shows no probe terminal.
- Limits: one task in the akrogon repo; does not show what a consultant loses in a repo with a project `.mcp.json` (tamdoma/framework, tamdoma/lens, clinique-la-roya); `--strict-mcp-config` alone without `--no-chrome` not measured interactively; does not show note quality.

## Findings

Notes, rebuttal and outcomes: slots/merged/consultant-launch-notes-1.md (batches consultant-launch-notes-1 and consultant-launch-rebuttal-1, relabelled).

## Taken

Operator, 2026-12-12, verbatim: "1a |" (round reprinted in plain words on "elid").

Binding decisions:
- Door-created Claude consultants start with `--strict-mcp-config --no-chrome` added, plus `--mcp-config <registered repo root>/.mcp.json` when that file exists, so the chart repo's own MCP servers stay and user-level and claude.ai connectors and Claude in Chrome go. Skills stay.
- The change sits on the consultant start path only (src/seat.ts startConsultant); lifecycle seats, the watch consultant, supplied consultants, other harnesses and the machine launch line are unchanged.
- Merge gate: one narrow live check on a real interactive consultant: its second call carries at least 10,000 fewer tokens than the unflagged recipe in the same repo (measured 15,419), and in a repo with a non-empty `.mcp.json` its servers are listed; a test shows a lifecycle seat's argv unchanged.

Reason: 15,419 fewer tokens on every call after the first, with only unused global tools lost. Foreclosed: disabling skills (breaks the direct-route review), the machine-line edit (reaches every Claude seat), no change. Fresh consultant per fork: outside this chart, offered to the operator for later.

Third probe, 2026-12-12, after leaf-review-1 (findings on an unproven `--mcp-config` project file). One interactive session; reason: observe that an explicitly passed project MCP config loads under `--strict-mcp-config` without a prompt. Standing grant 3b.

- Fixture: a stdio stub MCP server (bun script answering initialize, tools/list with one tool `probe_ping`, tools/call returning `pong`) and a `.mcp.json` naming it, both in A's scratchpad; nothing outside it.
- Command: `hc run --bg --no-parent --cwd /home/ivan/Work/infra/akrogon -- claude --model claude-fable-5-2 --effort high --settings '<machine env plus denyInsteadOfPrompting>' --dangerously-skip-permissions --disallowedTools=AskUserQuestion --strict-mcp-config --mcp-config <scratchpad>/.mcp.json --no-chrome "<call probe_ping, reply its output> [probe mcp]"`, transcript 276866e3.
- Result: ToolSearch returned `mcp__probestub__probe_ping`; the call returned `pong`; no trust or approval prompt; context 45,921 at call 1 and 46,750 at call 2 (against 43,924 / 44,011 without the config).
- Cleanup: terminal t668 killed and removed (`hc rm` answered removed); the fixture stays in the scratchpad only.
- Limits: a config passed as `--mcp-config <file>` followed by another option; a real project server with credentials not exercised; an empty or invalid `.mcp.json` not exercised.
