# Report owner

## Question

Six questions shown together (one screen), each changes the others:
1. Who owns an open report? 1a derived from open/parked leaf `sources` (any registered repo) or an open chart's INTAKE.md `## Provenance`; ended charts and closed leaves own nothing. 1b ended charts own through a written per-report record.
2. Where does the check live? 2a `akrogon status --reports [--chart <slug>]`, local read; the door closes from the printout. 2b new verb. 2c `akrogon pull` sorts and closes.
3. Reports a chart decides not to fix, finds already fixed without a leaf, or finds duplicate? 3a closed with the reason in that chart's handoff review. 3b stay open and come back every open.
4. Reports waiting on an operator row or a withheld step after handoff? 4a no special state: printed as unowned with the last chart; the next door reads that chart's Pending steps and wait lines before importing. 4b a fixed Pending-steps line the command parses.
5. Close comment? 5a `akrogon close --by` text is the whole comment. 5b add `--reason`.
6. What the handoff shows? 6a after leaves are written and before `Handed off`, the door runs the check for this chart as if it had ended and copies each report's owner into the record; any "is everything handed off" answer quotes it; no refusal. 6b refuse handoff on an unaccounted report.

### Carries

Signposts 1a 2a(close on GitHub, never delete; correction 2026-12-01) 3a 4a 5a 6a 7a (forks/signposts.md).

## Findings

- Blind maps: slots/map-A.md, map-B.md, map-C.md; merged slots/report-owner-merged.md; rebuttals slots/report-owner-rebuttal-B.md, -C.md.
- Agreed (A,B,C): 1a, 3a, the dead text list, the command reads only local files.
- C's timing finding, adopted into 6a: at the handoff review the chart has no end marker, so a plain check prints "held by this chart" for every report; the check runs for this chart as ended, after leaf writes.
- C's guard, adopted into 4a: the next door reads the last chart's Pending steps and wait lines before importing.
- B R3 and C, adopted into 2: `closeSource` removes the matching seed after a close, so the report does not print again before the next pull.
- Reopened reports (B F4, C scope): the open-time close skips a report its reporter reopened; land and by-hand closes still close it. Proof 2026-12-01, read-only, gh 2.106.0: `gh issue view 13022 -R cli/cli --json state,stateReason` -> `{"state":"OPEN","stateReason":"REOPENED"}`; `gh issue view 650 -R Tamdoma/tamdoma-framework --json state,stateReason` -> `{"state":"OPEN","stateReason":""}`; closed #943 -> `COMPLETED`. REST, as `akrogon pull` reads it: `gh api repos/cli/cli/issues/13022 --jq '{state, state_reason}'` -> `{"state":"open","state_reason":"reopened"}`; `gh api 'repos/Tamdoma/tamdoma-framework/issues?state=open&per_page=3'` items carry `state_reason: null`. Limits: no reopened issue observed inside a listing response.
- Held differences: Q2 (B 2a, C 2b, A dropped 2c after B R1: pull also runs at handoff checkpoints and by hand, so 2c closes outside the opening map); Q4 (C 4b vs A,B 4a; B R4: #650's record is a wait line, so 4b prints it unowned anyway); Q5 (B 5a, C 5b; 5a cost: recorded commands lose the words "delivered by"); Q6 (C 6b; B R6: under 1a every report already has an owner, so 6b can only refuse on a written record).

## Taken

Operator, 2026-12-01, verbatim: "1a | 2a | 3a | 4a | 5a | 6a"

1a derived owner; 2a `akrogon status --reports [--chart <slug>]`, local read, the door closes "fixed, still open" lines from the printout and lists each, skipping reports the reporter reopened, and a close removes its local seed; 3a decisions not to fix, already fixed and duplicates close with the reason in that chart's handoff review, recorded only under autopilot; 4a no waiting format, the next door reads the last chart's waiting steps before importing; 5a `--by` text is the whole close comment, land keeps `delivered by <leaf>`; 6a after leaf writes and before `Handed off`, the check runs for the chart as ended and its lines are recorded, no refusal. Rejected: 1b written per-report record, 2b new verb, 2c pull closing, 3b reports back every open, 4b fixed waiting line, 5b `--reason`, 6b refusal. Reason: the recommendations, matching signposts 1a, 3a and 4a. Held dissent: C on 2, 4, 5 and 6 (Findings).

Correction 2026-12-01, operator verbatim: "go", approving slots/human-loop-final-shape.md (after "Yes, consult with consultants. We need a pipeline that removes the human from the loop as much as possible. But at the same time, it needs to be elegant and clear without cramming on more unnecessary code. If anything, we should remove redundant code."). Binding: judgment closes (decided not to fix, already fixed, duplicate) are the door's in every mode with the reason as the close comment, A's under autopilot, listed under `## Autopilot` `- closed:`; no needs-sheet close rows; no "fixed, still open" or "reopened" state, no open-time close, no `state_reason` in pull; no `--chart`: after the end marker the door runs plain `akrogon status --reports` and records the lines this chart leaves behind as `- ` items under CHART.md `## Left open`; a no-owner line names every ended chart and closed leaf listing the report; `closeSource` removes the matching seed, a missing seed is normal; redundant skill text per the final shape item 8 goes.

## Charting proofs

- 2026-12-01, free, read only, gh 2.106.0: `env GH_HOST=github.com gh issue view 943 -R Tamdoma/tamdoma-framework --json state,stateReason,comments` -> CLOSED, COMPLETED, last comment "delivered by already fixed on main: ..." written by `akrogon close` earlier that day. Shows the existing close path and the misleading prefix. Limits: the new comment text and seed removal are proven by the leaf's own tests.
