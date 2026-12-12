# Bench: how every cut is tested end to end

## Question

Q1. What gets the statistical comparison: one prespecified paired comparison of the whole lean door against today's door (each leaf proving its own mechanics end to end), or a paired comparison per cut?

Q2. How many pairs, and one-sided or two-sided: 6 pairs two-sided (p 0.031 when all favour one arm), 5 pairs one-sided (lean uses fewer tokens fixed in advance), or more?

Q3. How far does each paired run go: to handed-off leaf contracts, or on through plan, implement, check and merge on an isolated local destination (all pairs, or a subset)?

Q4. Who answers for the operator in No autopilot runs: a scripted reply, a model stand-in answering from recorded signposts and values, the operator in person, or no No autopilot quality runs (No autopilot mechanics proven per leaf, quality proven on autopilot runs since the thinking steps are shared)?

Q5. What carries the runs: a kept runner built as a prerequisite leaf (one known-good case passing, one deliberate break failing), or a one-off charting measurement plus door steps after each land, with no kept runner (slot-a-bench precedent)?

### Carries

- Signposts Taken (forks/signposts.md): 1a keep every thinking step; 5a amended, operator verbatim: "We HAVE to test everything out e2e | ... 5a - do multiple tests, to make sure we have some statistical significance at least".
- Split Taken (forks/split.md): six leaves, exchange-runner, rule-split, check-scripts, clean-start, autopilot-record, consultant-launch.
- Map (slots/merged/map.md) sections `## Bench and proof` and `## Rebuttal: map-rebuttal`: paired same-intake design (P1); subagent calls counted per run (binding); through-merge runs only on an isolated local destination (binding); 4 to 6 pairs detect only large quality losses; quality judged by a blind fresh reviewing model citing a concrete lost catch, decision or defect, never by counts.
- shapes.md `## Preflight and validation`: repeated or concurrent whole runs are never a leaf done-criterion; they are a charting measurement or a door step after land.
- Standing grant: paid launches on logged-in harness accounts need no operator approval (lifecycle-rules.md `## Grant reuse and paid sessions`).
- Precedent: issues/chart/slot-a-bench (paired through-lifecycle measurement, no leaf).

## Findings

Notes, rebuttal and outcomes: slots/merged/bench-notes-1.md (batches bench-notes-1 and bench-rebuttal-1, relabelled).

## Taken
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
