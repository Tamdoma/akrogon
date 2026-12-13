# Design: usage-subagents

## Binding decisions, verbatim

The operator's answer 5a in forks/bench.md Taken: subagent usage is counted in chart-usage.ts itself, adding one line to every usage table the operator sees. Excluded: forks/split.md (no decision applies beyond its Charting proofs, cited in Why), forks/exchange-home.md, forks/consultant-launch.md, forks/no-autopilot-reach.md, forks/bench.md comparison runs (a door step after land, whose waiting step marks a run incomplete when a seat shows unmeasured subagents).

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

Proof order: own tests with fixture transcripts; the script reports counts only.

## Leaf architecture

Owned: skills/chart-issues/scripts/chart-usage.ts and tests/chart-usage.test.ts (its assertions on the subagent line, stdout lines and outcome change with this leaf).

Reused, preconditions checked: the session path chart-usage.ts resolves per seat from seats.yaml; the subagent folder sits beside the session file under the session's name (observed for claude only); the main-session sidechain filter stays as it is.

Exclusions: codex and pi subagent storage (not observed); agy (chart-usage.ts measures no agy seat); the comparison runs.
