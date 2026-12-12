# Merged map: deferred-triggers

Batch `map`, returns slots/map-a5.md, slots/map-b4.md, slots/map-h2.md (key slots/keys/map.b64). Tags are provenance only.

## Trace (carried)

- Trigger: a chart decides part of its outcome happens later on a condition, then ends. [a5, b4, h2]
- Rule that goes wrong: after an end marker nothing reads a chart's sections. Off route has no owner or check by shape; Pending steps has owner and check but its only reader is the Open import rule, which fires only for a chart that a no-owner report line names. An unsourced chart's Pending steps are never read. [a5, b4, h2]
- `src/status.ts` `chartRow` reads forks, Fog, stage and age only; `reportsCommand` names ended charts only on a no-owner line. [a5, b4, h2]
- `src/prune.ts` `chartCuts` deletes an ended chart 60 days after its marker, Pending steps included. Some charts with open steps are at or past that window now (lesson-guards, merge-covers, host-test-load). [a5, b4, h2]
- Other copies: SKILL.md `## Take` cut rule's "an Off route entry"; shapes.md `## Autopilot` `pending step:` line ("open a chart door", which nothing makes happen); SKILL.md `## Handoff` "a waiting edit ... follows the shapes.md records"; `recorded only:`. [a5, b4, h2]
- Sound copies that stay: Drain's different-mechanism filing (an actual issue with an owner line), seed-decision `Not in scope:` exclusions. [a5, h2]
- #201 replay: the fifteenth inline merge after 9b7d5786 was pair-repair-rule on 2026-12-07 12:13 UTC (22 by 12-11, config-era proxy); 17 akrogon charts opened 12-06..12-11. Any reader at door Open would have met the line many times before the operator found it. [a5, h2]
- #201 is unsourced, a count trigger, and its outcome is a decision; none of 4a's three carriers holds it as they work today, so 4a's own clause ("a tracker only if this cannot carry a case") admits one reader. [a5, h2]
- Pending steps sections mix done history with waiting steps as free text, so "non-empty" does not mean "waiting" today. [a5, b4, h2]

## Points by question

### Q-A What counts as a deferral

- Deferral = work a taken decision still wants; a reopen condition on an exclusion (an observation that may never come) stays part of the exclusion's reason and binds nobody; a landing, a count or a date will come, so it is a deferral. [a5, b4]
- Off route carries no condition at all; reopening only by new intake. [b4] Cost: exclusions lose what evidence would change them; doors re-argue them. [a5]
- A's leaning: the first point (reopen condition allowed as information, stated unwatched).

### Q-B Where each kind goes

- Same-repo code waiting on a leaf: a leaf with `blocked-by`; works today (`src/next.ts` wakes on merge). [a5, h2] `blocked-by` resolves local slugs and wakes on merge, not on deploy, counts, measurements or other repos; a dummy slug strands dispatch. [a5, h2]
- Everything else decided-later (step under `issues/`, host config, a reading, an operator action, a count or deploy trigger, a later decision, another repo's step): one Pending step with owner, trigger and how to check it, action, and done check. [a5, b4, h2] Include baseline and who obtains a measurement ("if the probe passes" never schedules a probe). [h2]
- Forbid deferring decisions; a trial gate is decided now or dropped. [a5] Cost: trials are how this operator works; the gate gets written elsewhere. [a5]
- Cut rule: "an Off route entry" only when the cut part is no longer wanted; still-wanted cut work takes a prerequisite leaf, a Pending step or the parking scope question. [a5, h2]
- Drop explicitly; drops made visible. [a5, h2]
- A's leaning: leaf with `blocked-by` for same-repo code; Pending step for all else; no deferral form for decisions beyond a Pending step whose action is "open a door on <question>".

### Q-C Who reads a waiting step

- `akrogon status` shows unresolved steps (plain status, not only a chart-only column) and SKILL.md `## Open` reads them as intake candidates at every door Open, independent of seed import. [b4, h2]
- Skill-only: the door greps at Open. [a5, b4] Cost: every Open re-reads raw text, nothing else sees it, prune still cuts it. [b4]
- The chart does not end while a step waits (no end marker until Pending steps is empty); `status --charts` shows it, it owns its report, prune skips it; no code. [a5] Cost: the marker has four readers (lastStage, reportHolders, chartCuts, usage/Left open) and autopilot's end rule; a handed-off chart reading "charting" means two things. [a5]
- Land run or `akrogon next` announces steps waiting on the merged leaf. [b4] Cost: misses count and measurement triggers; parses leaf names. [b4]
- Reading is not authority: outside the handed list it is surfaced, never acted on under autopilot. [h2]
- Catches a passed threshold at the next read, not at the instant it fires; no automatic wake. [h2]
- A's leaning: plain `akrogon status` prints one line per repo naming charts with waiting steps; `--charts` adds a count column; `## Open` shows each as an intake candidate.

### Q-D How a step leaves the section

- The section holds only waiting steps; a done step moves out (dated line elsewhere) so "non-empty" is the one-right-answer check. [a5, b4]
- A done marker parsed by code. [b4] Cost: a format check on free text. [b4]
- Record dated verification or authorized cancellation once on main. [h2]
- A's leaning: move done or dropped steps to a dated `## Done steps` line.

### Q-E Prune

- Exempt charts with live steps until resolved, then normal retention. [b4, h2] Cost: an abandoned step pins a chart; it must be droppable with reason. [b4, h2]
- Preserve required baselines in the step text: ledger trims follow resident leaf folders, so cohort proof can vanish. [h2]
- A's leaning: one shared function reads waiting steps for status and `chartCuts`.

### Q-F `## Autopilot` `pending step:` line

- Delete it as a second home. [a5, b4] Make it a pointer. [h2]
- A's leaning: delete.

### Q-G How the rule is held at handoff

- One handoff-review line listing each deferral with its carrier and each drop; the model judges, the operator or A sees it. [a5]
- A mechanical wording refusal in the audit. [a5] Cost: fails on wording, blocks real exclusions. [a5]
- A's leaning: the review line.

### Q-H Existing akrogon entries

- One-time judgment pass on akrogon main before the next prune cut, not word search: check Taken, corrections, later delivery, existing owners. [a5, b4, h2]
- Examples needing care: lesson-guards and merge-covers past 60 days; leaf-speed already verified merge_covers 2026-10-12; merge-stacks overlaps merge-lanes' probe; realistic-fix-bar commissions a 20-leaf comparison; final-contract-check's #202 reading is history; akrogon-test-line's `full` exists; fix-loop-records' fix-loop.py still exists in framework. [a5, h2]
- Who drops under Full autopilot: A lists each drop with reason for the operator, and never drops what the operator asked for in words. [a5]
- Rewrite the old line versus add a dated disposition; preserve originals with dated dispositions. [a5, h2]
- Do not revive cancelled #198 work; do not treat another repo's step as authorized here (6a). [h2]
- Operator-owned steps after landing have no notice today. [a5]
- A's leaning: sweep in this pass as a door step; still-wanted or unclear items become Pending steps (visible through the reader), delivered items move to Done steps, pure exclusions stay; drops only with a recorded supersession or delivery.

### Q-I Other-repo steps

- Door makes it when precondition exists; a leaf there for code; a report there when it is real work; or a Pending step carried by the reader. [a5]
- A's leaning: Pending step in the chart; who may write another repo's main stays under existing authority.

## Pitfalls with removal

- A deferral turned into a leaf costs full charting now, pushing doors to drop: removed by the handoff-review line. [a5]
- The same promise can sit in Fog, Taken, `recorded only:`, designs: the rule names the act (later work without a carrier), not a section. [a5]
- Merge is not deploy: deploy-gated steps cannot wait through `blocked-by`; they are Pending steps. [a5, h2]
- Skill text reaches doors at the next release link. [a5, h2]
- Other repos keep their old lines (6a); the reader shows their non-empty sections on release. [a5, b4]
- A promise rephrased as "revisit" to dodge the rule. [b4]

## Not carried

- Forbid deferring decisions outright [a5]: ground, the operator's working mode uses trial gates (signposts 2 history: pair-repair, solo-leaf); a Pending step whose action is "open a door on <question>" carries it.
- Chart stays un-ended while a step waits [a5]: ground, extra moving part on four marker readers and autopilot's end rule; the cost a5 names itself.
- Land-run announcement [b4]: ground, misses count and measurement triggers, the #201 kind.
- Skill-only grep [a5, b4]: ground, prune still cuts the step and no surface beyond a door sees it.
- Done marker parsed by code [b4]: ground, function over form.
- Mechanical wording refusal [a5]: ground, blocks real exclusions.
- Off route with no condition at all [b4]: ground, loses the reason an exclusion would change; doors re-argue.
- Make the Autopilot line a pointer [h2]: ground, duplicate of deleting it with one more line to keep in step.

## Open questions

- Is the noise of other repos' legacy sections in plain status acceptable (about 80 charts), or must the line be per-repo counts only?
- Who owns a step whose owner is the operator after landing, beyond being listed?

## Where positions differ

- Reader: status code [b4, h2] versus no code (un-ended chart or skill grep) [a5].
- Reopen conditions allowed in exclusions [a5, b4] versus none [b4].

## Rebuttal: batch map-rebuttal, 2026-12-12

Returns slots/map-rebuttal-i3.md, slots/map-rebuttal-w0.md (key slots/keys/map-rebuttal.b64).

- i3, Trace #201: the unsourced chart is solo-leaf-implement; only four chart openings fall after the fifteenth merge and before 12-11 (test-keep-reason, state-home-scratch, slot-a-bench, review-from-contract). Outcome: carried as a fact correction; the claim is rediscovery at a later Open, not 17 checks.
- i3, Q-A: ask who agreed to observe or act, not whether the event will come. Outcome: carried; replaces the event-certainty test.
- i3, Q-B: a waiting step never replaces the withheld-source closure rule (main-step-carrier waiting-edit). Outcome: carried; that rule stays as is.
- i3, Q-C/Q-D: no step counts and no change to the positional chart rows or JSON; Open checks each trigger and surfaces due, unclear and waiting with owner. Outcome: carried; A's `--charts` count column dropped.
- i3, Q-E/Q-H: prune ages by end marker, so moving a live item inside an expired chart before the reader ships protects nothing; keep such items in this chart with origin, a dated pointer left, one owner. Outcome: carried.
- w0 R1, Q-C/Q-E: a reader keyed on legacy `## Pending steps` pins about 80 other-repo charts from prune forever and lists done history, and 6a forbids cleaning them. Use a new waiting-only heading that legacy charts lack; legacy Pending steps becomes unread history. Outcome: carried; A's leaning changed.
- w0 R2, Q-D: `## Done steps` is a second new section; a done step is a completed step on main and `## Autopilot` `main step:` already holds it. Outcome: carried with the non-autopilot case settled in the fork.
- w0 R3: under autopilot the handoff review is answered by A, so a drop listed there is seen only by A; drops go to the pass-end line and `## Autopilot`. Outcome: carried.
- w0 R4, Q-H: "unclear" items must not become waiting steps; only items with a Taken or operator words behind them do; loose intent stays as exclusion or goes on a drop list. Outcome: carried.
- w0 R5, Q-H: legacy steps hide under other headings (`## Pending operator steps` in main-step-carrier, prose plus nested bullets in herdr-app); the sweep reads by judgment. Outcome: carried.
- w0 R6, Q-B: a decision step is listed from day one, due or not; each step names its due check, which the door runs at Open, showing due steps apart from not-yet-due. Outcome: carried.
