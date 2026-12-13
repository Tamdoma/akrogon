# Design: consultant-launch

## Binding decisions, verbatim

Excluded: forks/exchange-home.md, forks/no-autopilot-reach.md, forks/bench.md comparison runs.

### From forks/signposts.md, the picked options as printed

- **1a (recommended)** Keep the thinking, free the paperwork. Every consultant read, challenge and fresh review stays, every proof stays, and every pick keeps its reason, rejected options and dissent. Text written only for an operator who is not there, and mechanical steps, may shrink or move into scripts. Later, autopilot charts read like today's charts minus formatting nobody read.
- **2a (recommended)** Carried context first, then fewer steps, then written text. A starts each new autopilot chart from a clean conversation, loads only the rules autopilot uses, and a script does the waiting and brief writing in one step. Biggest saving for the same quality.
- **3a (recommended)** Reopen only two: the round-format lock for rounds A answers itself, and the reset timing so A starts clean when a new autopilot pass begins. Blind steps, relabelling and no prose caps stay locked.
- **4a (recommended)** The round's format follows its reader. When A answers, it writes a decision record: the question, each option with its reason and cost, the evidence lines, the pick, the rejected options and any consultant dissent. No drawings, no rewrite, no challenge check. When you answer (No autopilot, and the signposts under Semi-autopilot), the full round stays. The rule then matches what A already does for forks, and the Full autopilot signposts shrink too.
- **5a (recommended)** Free proofs at charting, each leaf's own tests, one leaf per cut so each can be judged alone, and a waiting step after landing: the next autopilot chart's usage compared with the 2026-12-12 charts, and a reviewer reads its picks and fresh-review findings for anything dropped. No paid replay.
- **6a (recommended)** No autopilot keeps its exact behavior. Shared files may be split so autopilot loads less, as long as No autopilot still reads every rule it reads today.

#### Taken

Operator reply, 2026-12-12, verbatim: "Before I even start answering, is it possible to cut the costs down even for manual mode where I'm fully involved? Are any of the things we want to implement also applicable to reducting the costs and context for all modes, and not just autopilot and semi-autopilot? Consult the consultants and challenge all of yourselves to think about this deeply so we can get the biggest gains without sacrificing the quality of the results and merges so far. I like how the system works, I just think we can trim the useless fat in token spend, context bloat and even speed if possible. We HAVE to test everything out e2e | 1a | 2a | 3a | 4a | 5a - do multiple tests, to make sure we have some statistical significance at least | 6a |"

Picks: 1a 2a 3a 4a 5a 6a, with 5a amended by the operator: everything is tested end to end, with multiple runs for at least some statistical significance (the operator's words are the source for a repeated-run count; the run count is a later fork). The round was reprinted in simpler words at the operator's request (elid) with the same questions and options.

Door's reading, open to correction: the destination widens to every mode. 6a stays binding as "No autopilot keeps what the operator sees and decides"; savings that change no operator-facing output apply to No autopilot too.

Account: the session prioritizes the history A carries and the rules it loads, then scripted mechanical steps, then autopilot-only text; it keeps every consultant step, relabelling and the full round when the operator answers, and gives up cheap proofs in favour of repeated end-to-end runs. Traps the taken routes avoid: 1a losing a catch the fresh review makes; 2a polishing the smallest cost first; 3a re-arguing new locks; 4a a rule A does not follow; 5a (amended) a saving shown on one lucky run; 6a autopilot paying for rules it never uses.

### From forks/split.md

#### Taken

Operator, 2026-12-12, verbatim: "1a". Then: "remve that s6 completely, we're not doing it".

Six leaves in one issue: exchange-runner, rule-split, check-scripts, clean-start, autopilot-record, consultant-launch (the last after its free probe and fork). The lifecycle re-read is not part of this work.

### From forks/consultant-launch.md

#### Taken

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

### From forks/bench.md

#### Taken
Operator, 2026-12-12, verbatim: "1a | 2a | 3a | 4 - I don't want the tool, the newer models are only gonna get better. I think the overall flow of the AI world is moving towards that , rather than regression | 5a |"

Taken: 1a 2a 3a 4b 5a (round printed in plain words; option codes there match Q2, Q4, Q3, Q5 and the subagent-counting question of slots/merged/bench-notes-1.md rebuttal).

Binding decisions:
- The statistical comparison is the whole lean door against today's door on the same intakes, one prespecified two-sided test over 6 pairs in Full autopilot; all six must favour one arm (p 0.031), otherwise the result is "not shown" and stays so. No pairs are added after a result.
- Primary metric: all-seat input through handoff with subagents counted; door context, output, cache buckets, calls, evidence calls, working minutes reported beside it. Harness field definitions are reconciled in the pilot. Every bench seat runs on a harness chart-usage.ts measures (claude, codex, pi); 2 consultants per run.
- Parity checks, reported and not tested: 2 No autopilot pairs and 1 Semi-autopilot pair. A script answers for the operator: "elid" on the first round, one message sent during a consultant exchange, otherwise "take your recommendation on every question"; it replies only after the door's turn ends; intakes with an empty needs sheet, so the script approves no grant. Both arms start with the same signposts handling.
- Each run stops at handed-off contracts and a fresh blind reviewer reads both arms, citing a concrete lost catch, decision or defect. The smallest and the largest intake, named before any run, continue through plan, implement, check and merge on an isolated local destination with real blocking checks and the production seat route (implement inline); lifecycle seat tokens are read from their transcripts.
- No kept runner: a free pilot first, then the comparison runs once with every input, revision, command and receipt kept in this chart's direct/ folder.
- A failed run counts as the arm's failure unless independent evidence shows an outside interruption; both outcomes are kept.
- Each leaf's merge gate is its own narrow live check of the step its cut touches; whole runs are a door step after the last land. Cuts go live when their leaf lands; a concrete loss in the comparison is remedied by `akrogon rollback` or a revert leaf.
- Subagent usage is counted in chart-usage.ts itself, adding one line to every usage table the operator sees (5a, the operator's yes under 6a). This is a seventh leaf, usage-subagents; the comparison waits on it, the six product leaves do not.

Reason: the cuts are expected to be large (30 to 50%), so six unanimous pairs suffice; parity pairs cover the modes where two cuts do not run; two through-merge pairs check downstream cost at the lowest price. Foreclosed: 9 pairs, a person answering, 3 through-merge pairs, a kept runner (operator: "the newer models are only gonna get better"), counting subagents only inside the test.


/home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md

Proof order: own tests for the argv; one narrow live run per case for the context drop and the project server, properties of the running harness that no recorded output proves. The 10,000 floor is the measured 15,419 less margin for task variance, from this chart's probe.

Isolation for every live run in this leaf: a throwaway session with a scratch akrogon home and repo from tests/e2e/tier.ts (`startTier`, `stopTier`, `reservedSessions` with the session budget set in the seat's command), never the operator's registered repos or hc session; the door is a real harness started in that session with the machine's `claude` template, model `claude-opus-5-5`, effort `high` (the operator's door recipe), consultants it starts use `claude`, `claude-haiku-5-5`, `high`, and it loads the chart-issues text from this leaf's worktree by absolute path (`Read and follow <worktree>/skills/chart-issues/SKILL.md ...`), never the installed release, and calls the worktree's `src/akrogon.ts`, never a bare `akrogon`; the run stops at the boundary its criterion names and the tier is stopped. It runs by name with AKROGON_E2E set, outside the `test` check, as tests/e2e/ tiers do. The `.mcp.json` case uses a stub stdio server written into the scratch repo, like the charting probe; no client repo and no real server.

## Leaf architecture

Owned: src/seat.ts startConsultant and the private launch function's argument for extra flags (launch is shared with startWatchConsult, which passes none), their tests; docs/reference/commands.md `akrogon seat` row where it describes the `--slot` launch; a tests/e2e/ tier file for criterion 2.

Reused, preconditions checked: startConsultant receives `repo: Repo`, whose `root` is the registered root (src/config.ts readRepo), so no cwd or config lookup; harnessArgv refuses `--` and is shared by startSeat and launch, so it stays unchanged; launch builds `[...harness.argv, task]`, so the task stays last and `--mcp-config <path>` is followed by another option.

Open for the plan: behaviour when the machine line already holds `--mcp-config` or `--strict-mcp-config`.

Exclusions: exchange-runner calls startConsultant and inherits the change; no change to the machine config file.
