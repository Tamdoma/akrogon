# Design: exchange-runner

## Binding decisions, verbatim

Excluded: forks/bench.md comparison runs (a door step after land), forks/no-autopilot-reach.md (clean-start, rule-split), forks/consultant-launch.md (launch flags; this leaf inherits them through startConsultant).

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

### From forks/exchange-home.md

#### Taken
Operator, 2026-12-12, verbatim: "1a | Yeah, so when it comes to rules for building, it needs to be very flexible in the context that I can always stop you, tell you something, and tell you to go back somewhere, etc. The script has to be flexible to account for all of that, and you can always restart it."

Taken: 1a, with the operator's flexibility requirement (round reprinted in plain words on "elid").

Binding decisions:
- Home: skills/chart-issues/scripts/exchange.ts, run by the door's pinned skill-folder path, importing src helpers (src/hc.ts, src/seat.ts startConsultant, src/transcript.ts); no akrogon verb.
- Flexibility (operator's words): the operator can stop the door at any moment, say something and send it back to any earlier step. So:
  - any operator message during send or collect returns control to A at once, with a receipt naming what was sent, collected, nudged or dropped so far; nothing pending is lost;
  - every form can be rerun at any point and resumes from the state on disk (briefs, return files, seats.yaml, batch state, relabel key) without repeating a send or nudge whose delivery is recorded, and stops, never guesses, when a delivery is unknown;
  - A can restart an exchange or one seat's part of it (a new brief, a resend, a fresh batch), or finish any step by hand; the script's state never blocks a hand step, and a later run reads what the hand step left;
  - the helper holds no state only in memory: killing it at any moment leaves files a rerun or A can continue from.
- Wait design (the leaf's, decided by the charting probe): branch on the wait JSON's `reason` and `from`; the hc no-loop rule's exception is stated in chart-issues text with its reason, or one `hc wait --children all` without report messages is used. Relabel resumable from an existing key; briefs complete before any send; machine receipt apart from launcher output; a `run` form (send then collect) for exchanges with no note of A's.

Reason: one caller, chart-owned files, identical delivery, and a script by path keeps each bench arm on its own tree. Foreclosed: an akrogon verb, a split home.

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

Proof order: fixture hc core tests (tests/door-exchange.test.ts form) for the mechanics; the reviewing seat's reading for criterion 6; one narrow live run for criterion 7, the live-interaction property (keyboard input reaching a running call) that no recorded output proves. The script decides only facts with one right answer (a return file is non-empty, a message carries the stamped line from a prompted address); it never judges content, and prints no return content.

Isolation for every live run in this leaf: a throwaway session with a scratch akrogon home and repo from tests/e2e/tier.ts (`startTier`, `stopTier`, `reservedSessions` with the session budget set in the seat's command), never the operator's registered repos or hc session; the door is a real harness started in that session with the machine's `claude` template, model `claude-opus-5-5`, effort `high` (the operator's door recipe), consultants it starts use `claude`, `claude-haiku-5-5`, `high`, and it loads the chart-issues text from this leaf's worktree by absolute path (`Read and follow <worktree>/skills/chart-issues/SKILL.md ...`), never the installed release, and calls the worktree's `src/akrogon.ts`, never a bare `akrogon`; the run stops at the boundary its criterion names and the tier is stopped. It runs by name with AKROGON_E2E set, outside the `test` check, as tests/e2e/ tiers do.

Shared files: rule-split, exchange-runner, clean-start, autopilot-record and check-scripts all edit chart-issues text. Land order is free. A leaf landing after rule-split places its new text in the file rule-split's phase and mode cut gives that rule (handoff-only text in the handoff file, autopilot-only text in the autopilot file, operator-round text in the operator-round file); rule-split's section map covers the text present at its own base.

## Leaf architecture

Owned: skills/chart-issues/scripts/exchange.ts (new); a shared module for the harness input-record schema, imported by exchange.ts and by skills/chart-issues/scripts/door-reset.ts (door-reset.ts owned for that import only); skills/chart-issues/scripts/transcript.ts refactored so its lookup is an importable function (its CLI behaviour, including pi's PI_SESSION_FILE label, unchanged); skills/chart-issues/scripts/relabel.ts (resume from an existing key); their tests (tests/door-exchange.test.ts and fixtures, tests/door-reset.test.ts for the import); the exchange paragraphs of skills/chart-issues/SKILL.md and assets/questions.md; skills/AREA.md's script list; a tests/e2e/ tier file for criterion 7.

Reused, preconditions checked: src/seat.ts startConsultant (takes the caller explicitly and sets the door as parent; prints through launch and announce, so the receipt is written apart; waits up to 60 s for start proof, so `send` checks for input between starts); src/hc.ts (`hc()` ends a call at 60 s unless a deadline is passed; hcEnv strips HC_TERMINAL_ID, so the wait runs with the door's own environment); herdr-consultant-column `--save` and `--restart` as SKILL.md `## Open` uses them; tests/e2e/tier.ts for isolation.

States changed and consumers: seats.yaml entries (scripts/chart-usage.ts reads them with a strict schema: letter, address, name, recipe, session); slots/<batch> renames and slots/keys/<batch>.b64 (the door's merge step); the batch state file under slots/ (src/record-allowlist.ts keeps it out of git).

Interfaces: `bun <pinned skill folder>/scripts/exchange.ts send|collect|run` with the chart folder, batch, mode, deadline, A's note path when present, and per seat letter, address or recipe, and shared-task path. The door resolves the skill folder's real path once at open and uses it for the session; a missing pinned path stops the script.

Open for the plan: the argument and receipt format.

Exclusions: launch flags (consultant-launch); open checks (check-scripts); usage counting (usage-subagents).
