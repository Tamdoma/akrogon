# Merged: bench-notes-1

Batch relabelled (keys/bench-notes-1.b64). Returns: bench-notes-1-k5.md, -n3.md, -t6.md, -w7.md. Merged 2026-12-12 by A.

## Unit costs (measured unless marked)

- One Full autopilot chart run, two consultants: 12.9 to 23.6 working minutes, 5 paid sessions (door, two consultants, two fresh leaf-review sessions) [k5 n3 t6 w7; USAGE.md lines 1, 16, 23, 37 of the 2026-12-12 charts]. One pair: 10 sessions, about 41 minutes back to back [t6].
- One leaf lifecycle: 2026-12-12 log, median 19.9 min over 9 leaves [n3] or 24.5 over 4 [t6]; slot-a-bench real leaves median 27.1 and 101.0 min per arm [w7]. Token use of lifecycle seats unmeasured [t6].
- Attended chart operator time: 72.4 min over 20 turns (blind-merge), 48.9 min (slot-a-bench) [t6 w7].
- Ad-hoc door-built bench (slot-a-bench): 121 door calls, 25.8M cache read, 114,843 output, 48.9 working minutes [n3 t6].
- tests/e2e/tier.ts writes `checks: {test: 'true'}`; a through-merge run must set a real check (slot-a-bench/CHART.md:29) [t6].

## Q1 Whole door or per cut

- Whole-door comparison, one prespecified test [k5 n3 t6 w7]. Per-cut statistics rejected: 42 runs (shared baseline) to 72 runs (baseline per cut), 14 to 25 hours [t6 k5 n3]; six tests also need a multiplicity plan [n3 w7].
- Each leaf proves its own mechanics free on the fixture core [k5 n3 t6 w7], plus one live real-door run where the cut is text a model must follow (rule-split, clean-start, autopilot-record, consultant-launch) [t6 k5].
- Attribution: per-step figures from the same runs (calls per exchange, load at open, first-call context, consultant base) [n3 t6]; a per-cut pair only when the reviewer cites a concrete loss (bisect on loss) [t6]; w7: decide afterwards, labelled exploratory.
- Practitioner contradiction [t6]: Rajasekaran (Anthropic harness design) found a bundled cut could not be attributed and moved to one component at a time. Answer offered: each cut here has its own mechanics proof and metric, and bisect-on-loss keeps the guard.
- Primary metric: door context total per run [n3 t6] or total input across all seats including subagents [k5 w7]. Other buckets reported, not tested [n3 t6 w7].
- Control pair: both arms today's door, to measure what the blind reviewer "finds" in noise (2 runs, 10 sessions) [t6].

## Q2 Pairs and sidedness

- 6 pairs two-sided, p 0.031 only when all six agree [k5 n3 t6]. Weakness: one reversed pair gives "not shown" [t6].
- 9 pairs two-sided: 8 of 9 still reaches p 0.039, so one contrary pair is tolerated; 99 sessions [w7]. 8 pairs offered as the middle (signed-rank tolerates one small reversal, p 0.039) [t6 n3].
- 5 one-sided rejected: cannot show a rise, same zero tolerance [k5 n3 t6].
- Fault rule fixed in advance: a pair hit by a provider or setup fault unrelated to the arm reruns whole, recorded [n3 t6]; pilot pair first [n3 w7].
- Interleaved or alternating order, same day, versions recorded [k5 t6 w7].
- These p-values concern tokens, not quality [w7 t6].

## Q3 How far runs go

- All pairs to handed-off contracts with blind contract review [k5 n3 t6 w7].
- Through merge on an isolated local destination: 2 named pairs (smallest and largest intake) [k5 t6]; 3 pairs [n3]; one per mode [w7]. Count leaves per chart: extra leaves the door makes are its cost [n3 w7].
- All pairs through merge rejected: about 12 lifecycles, 5 to 13 hours, mostly builder noise [k5 t6 n3].

## Q4 Operator stand-in for No autopilot

- Scripted reply "take your recommendation on every question", approvals scripted the same; same input both arms, pairing holds, no extra sessions [n3 t6]. Script replies only after the turn ends with the footer [t6]. Free text answer form is valid (questions.md) and the operator has answered "go with your recommendation" (door-cost/CHART.md:32) [t6 n3].
- Share: half the pairs in No autopilot (3 Full, 3 scripted No autopilot) [t6]; 2 extra No autopilot pairs [n3]; 3 per mode [w7].
- Model stand-in [k5]: rejected by n3 t6 (extra variance, stand-in may pick differently per arm).
- Person [w7]: three manual pairs on a booked window, counterbalanced; about 12 hours of operator window at blind-merge pace for six runs.
- Kept in a free form [t6]: the operator's next real No autopilot chart is compared with past usage and the operator says whether anything looked different (a waiting step).
- Gap [t6]: corrections, free text and reprints are not exercised by a script.

## Q5 Kept runner or one-off

- Kept runner as a small prerequisite leaf after a free feasibility probe at charting [k5 n3 t6]; product leaves carry no `blocked-by` on it because no done-criterion of theirs uses it [n3 t6]. Deliberate breaks: both arms on one checkout; a clone holding the landed fix or the original chart folder; an uncounted subagent [t6 n3].
- One-off measurement with kept inputs, revisions, commands and receipts, no runner leaf [w7]. Counter: slot-a-bench's one-off cost more door work than a reviewed leaf and left an untested driver [n3 t6].
- Subagent counting: extend chart-usage.ts itself, or count inside the runner [n3 question].
- Run before release-linking the new skill, so a failed comparison never reaches live doors [n3].
- Name the owner of each post-land run [w7].

## A's current leaning

Q1 whole door plus per-leaf mechanics and one live run per text leaf, bisect on loss, one control pair. Q2 6 pairs two-sided with the fault rule. Q3 2 named pairs through merge, one per mode. Q4 scripted "take your recommendation", half the pairs in No autopilot, plus the operator's next real chart as a waiting step. Q5 kept runner leaf after a free feasibility probe, run before release-linking.

## Not carried

- Model stand-in [k5]: different picks per arm break pairing; a duplicate of autopilot.
- Per-cut statistics [none picked it]: 42 to 72 runs.
- Person for every No autopilot pair [w7]: about 12 hours of operator window; offered to the operator as an option, not A's leaning.

## Open

- Primary metric: door context or all-seat input.
- Two or three consultants in the bench (two matches measured charts, three matches current practice and shows the wait saving at size) [t6].

## Positions differ

- Q2: 6 [k5 n3 t6] against 9 [w7].
- Q3: 2 [k5 t6], 3 [n3 w7].
- Q4: script [n3 t6], person [w7], model [k5].
- Q5: kept leaf [k5 n3 t6] against one-off [w7].

## Rebuttal: bench-rebuttal-1 (2026-12-12)

Batch bench-rebuttal-1, relabelled (keys/bench-rebuttal-1.b64): bench-rebuttal-1-m1.md, -p6.md, -z4.md.

- Primary metric [m1 p6 z4]: door context cannot see consultant-launch or cost moved onto consultants or subagents. Outcome: carried: all-seat input through handoff with subagents, door context reported beside it; harness field definitions reconciled in the pilot (codex input includes cached input, pi adds buckets) [p6]; every bench seat on a harness chart-usage.ts measures (claude, codex, pi; agy prints "usage unmeasured") [z4].
- Mode mix [m1 p6]: 3 Full plus 3 No autopilot pools pairs where clean-start and autopilot-record do not run, and neither mode reaches significance alone; Semi got no pair. Outcome: carried: 6 primary pairs in Full autopilot; separate parity pairs for No autopilot and Semi, reported, not tested.
- Live run per text leaf [m1 z4]: a whole chart inside a leaf is a full replay the audit refuses and repeats at every fix round, and no runner exists for it. Outcome: carried: each leaf's live check is the step its cut touches (rule-split: what a real door reads before its first exchange; autopilot-record: one fixture fork; clean-start: one real reset; consultant-launch: one launch); whole runs stay door steps after land.
- Control pair [m1 p6 against t6; z4 to choose the count]: one pair calibrates nothing. Outcome: dropped; the count is fixed in advance.
- Count [z4 p6 m1]: adding pairs after a miss lifts the false-positive rate to 0.055; 8 pairs depends on the reversal's rank. Outcome: two options for the operator: 6 (all six must agree, "not shown" is final) or 9 from the start (8 of 9 passes, p 0.039).
- Fault rule [p6]: a timeout or trust prompt can be caused by a cut. Outcome: carried: rerun only on independent evidence of an outside interruption; otherwise the arm failed to deliver, both outcomes kept.
- Release [z4 p6]: no hold exists; each cut goes live when its leaf lands and deploys (src/self-update.ts deployStage; src/release.ts holds only rolled-away commits). Outcome: carried: the narrow per-leaf live checks are the gate before land; the whole-door comparison is a check after, and its remedy is `akrogon rollback` or a revert leaf.
- Script [m1 p6]: include "elid" and one mid-wait operator message; never approve a grant by "take your recommendation"; intakes with an empty needs sheet. Outcome: carried. Scripted answers that differ are recorded as divergence, not unpaired [p6].
- Person [p6 w7]: 72.4 minutes is elapsed waiting, not labour. Outcome: one booked human pair offered as an option.
- Runner [p6 w7 against k5 n3 t6]: slot-a-bench's 48.9 minutes covered the whole experiment, not the driver; the runner blocks no product criterion. Outcome: two options for the operator: kept runner as a seventh leaf, or a free probe first with inputs, commands and receipts kept and no leaf.
- Subagent counting home [z4]: in chart-usage.ts it adds a line to the handoff review the operator sees (6a needs the operator's yes); in the runner only, bench and real-chart figures differ. Outcome: operator question.
- No autopilot run cost [z4]: a run includes the signposts round (this session: 15 minutes to print it), about 40 to 50 minutes per run. Outcome: carried; both arms start with the same signposts handling.
- Lifecycle tokens [m1]: measurable from session transcripts (slot-a-bench REPORT.md `## Tokens`). Outcome: carried for the through-merge pairs.
- Tier gaps [z4 t6]: real blocking checks and the production seat route (implement inline). Outcome: binding.
- Consultant count [m1]: 3 consultants add 4 sessions per pair, 24 over 6 pairs. Outcome: carried into the round.
