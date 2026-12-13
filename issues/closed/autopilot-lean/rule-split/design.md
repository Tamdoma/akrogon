# Design: rule-split

## Binding decisions, verbatim

Excluded: forks/exchange-home.md (exchange-runner), forks/consultant-launch.md, forks/bench.md comparison runs. The lifecycle re-read is out (forks/split.md Taken).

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

### From forks/no-autopilot-reach.md

#### Taken

Operator, 2026-12-12, verbatim: "1a 2a" (round reprinted in plain words on "elid").

Taken: Q1 1a, Q2 2a.

Binding decisions:
- In No autopilot A starts a fresh session after the answered signposts round, by the existing handover (door-reset.ts), once per door session; the lock "attended handover at chart switches only" (door-cost/forks/carry-rules.md:21) is reopened for this one boundary by the operator's answer. No reset at entry to a used session in No autopilot.
- The reset runs only after every signposts question has an answer recorded and the summary is printed; the operator's full reply is in INTAKE.md and chat-only instructions in the handover entry. The existing handover footer is the only printed line; no new text.
- Fresh A reads `## Taken` and `## Needs` of the signposts record and of every fork answered in the session, and opens `## Question` only when a follow-up names a printed option absent from Taken.
- On `superseded` (operator input at the boundary) the old session consumes the handover entry and continues.
- Proof sits in the clean-start leaf: the superseded case on the fixture door and one narrow live reset after a printed round. Stated remaining loss: typed, unsubmitted text at the clear.
- No trigger loading in any mode. No autopilot reads every rule it reads today at its phase; the tie block, used only under autopilot (assets/autopilot.md:19), moves with rule-split's mode split.

Reason: the signposts round leaves about 90,000 tokens per later call that the map does not use; the one measured used-session entry would have lost its intake (an image and a reference to the conversation); trigger loading saves under 2% and rests on A's judgment. Foreclosed: entry reset in No autopilot, never resetting in No autopilot, trigger loading.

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

Proof order: text placement by the reviewing seat's reading with the section map (no script judges meaning); link and shape resolution by the existing kept tests, extended; the read order by one narrow live run, since only a running door shows what it reads first.

Isolation for every live run in this leaf: a throwaway session with a scratch akrogon home and repo from tests/e2e/tier.ts (`startTier`, `stopTier`, `reservedSessions` with the session budget set in the seat's command), never the operator's registered repos or hc session; the door is a real harness started in that session with the machine's `claude` template, model `claude-opus-5-5`, effort `high` (the operator's door recipe), consultants it starts use `claude`, `claude-haiku-5-5`, `high`, and it loads the chart-issues text from this leaf's worktree by absolute path (`Read and follow <worktree>/skills/chart-issues/SKILL.md ...`), never the installed release, and calls the worktree's `src/akrogon.ts`, never a bare `akrogon`; the run stops at the boundary its criterion names and the tier is stopped. It runs by name with AKROGON_E2E set, outside the `test` check, as tests/e2e/ tiers do.

Shared files: rule-split, exchange-runner, clean-start, autopilot-record and check-scripts all edit chart-issues text. Land order is free. A leaf landing after rule-split places its new text in the file rule-split's phase and mode cut gives that rule (handoff-only text in the handoff file, autopilot-only text in the autopilot file, operator-round text in the operator-round file); rule-split's section map covers the text present at its own base. The operator-round file is the home autopilot-record's decision record rules sit beside; that leaf owns the record's content.

## Leaf architecture

Owned: skills/chart-issues/SKILL.md, assets/shapes.md, assets/questions.md, assets/autopilot.md, assets/handover.md, new asset files the split creates; tests/docs-links.test.ts and tests/chart-shapes.test.ts (extended, no new link test); skills/AREA.md's asset list; docs/reference/files.md's chart-issues links; a tests/e2e/ tier file for criterion 4.

Not owned and not moved: skills/chart-issues/lifecycle-rules.md and lesson-rule.md are links to files shared with plan-issue, implement-issue, check-issue and learn-issues (tests/docs-links.test.ts asserts the links); only the sentences in chart-issues SKILL.md that name them may move, and lifecycle-rules.md stays read where SKILL.md reads it now, because paid charting probes in `## Take` follow it. assets/standing-design.md keeps its path, because every open leaf design names it by installed path.

States changed and consumers: asset paths and headings named by questions.md's reading rule and brief rules, by tests/chart-shapes.test.ts (readiness example, `## Operator decision (` in SKILL.md), tests/docs-links.test.ts, skills/AREA.md and docs/reference/files.md.

Open for the plan: the exact cut of shapes.md between chart records (read at open) and handoff shapes.

Exclusions: the fresh-A read after a handover (clean-start); the decision record's content (autopilot-record).
