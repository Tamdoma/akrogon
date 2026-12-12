# Merged map: cause-first

Batch `map`, relabelled 2026-12-12: notes b0, i1, i6 (key in slots/keys/map.b64). Tags are provenance only.

## Facts (checked by A 2026-12-12)

- [b0 i1 i6] chart-issues has no cause rule. The map sentence in SKILL.md `## Drain` and its copy in assets/questions.md (opening paragraph, territory-map sentence) never ask where else the reported defect reaches.
- [b0 i1 i6] The leaf-level rule exists: implement-issue/ponytail.md and check-issue/ponytail.md (identical) "Bug fix = root cause, not symptom". It acts inside the brief's ownership, which the chart sets.
- [b0 i1 i6] chart-issues never names seed-issue. This session filed Tamdoma/akrogon#205, #206 and Tamdoma/pi-extensions#13 on signpost 4a alone.
- [b0 i1] assets/autopilot.md says "Work the handed chart does not need stays recorded only" (new-chart proposal paragraph), which reads against those filings.
- [b0 i1] The #203 fix at the shared function changed the reset path for callers nobody reported (src/next.ts reset calls); the map missed it and leaf review 1 caught it (phase-log-eacces/forks/unreadable-process.md `## Taken`, correction).
- [b0] phase-log-eacces recorded its filing under a `- filed:` key that shapes.md does not define; inline-everywhere used Off route only.
- [b0] docs/guide/04-a-charting-session.md `### 3. Territory map` lists what the map shows, and nothing about other places the defect reaches.

## Points

P1 · Where the step lives.
- [b0 i1 i6] In the map: one clause in SKILL.md `## Drain`'s map sentence. The map runs on every chart, before the split, and peers map it blind. Reason: scope is set there; research, standing design and the handoff audit all come after scope.
- [b0 i1] Delete the territory-map sentence from questions.md's opening paragraph (or replace it with a pointer), so one definition is left to edit. Cost: questions.md readers lose the restatement; SKILL.md is always read.
- [i6] O2 a Take paragraph or audit refusal; O3 standing-design only. Rejected by all three notes (after scope; an audit would script a model's call).

P2 · The test for "same".
- [b0 i1 i6] State the defect as the rule or operation that gets it wrong plus its trigger, not as the symptom; list every caller and every other copy of that rule; for each, ask whether the same trigger reaches it today and whether the same change fixes it.
- [b0 i1] Also check what each caller does with the corrected result (the #203 reset case). The leaf design's consumer line (shapes.md `## Leaf files`, Leaf architecture) already requires it at leaf writing; the map clause sends the mapper there first.
- [b0] Three outcomes, not two: in scope (same change fixes it), report (a defect seen today needing a different change), exclusion line with reason (the trigger does not reach it). Examples C1-C7 in note b0.
- [i1] A shared file, error code or theme is not evidence; two sites with the same broken rule count even with different names.
- [i6 b0 i1] Who decides: the mapping model, recorded in the map and in Destination or Off route (standing-design model-choice line). No count or grep hit decides.

P3 · What happens to a different mechanism.
- [b0 i1 i6] Off route line plus a report filed through `/seed-issue`, its URL (or the failed result) on the Off route line. Reason: an Off route line nobody reads again is #206's defect. Precedent: learn-issues Checkable runs `/seed-issue` itself.
- [b0 i1] The door files in every mode. [i6] Under No autopilot list it at the handoff review and file there, as report closes are today.
- [b0 i1] Edit autopilot.md's "stays recorded only" so one sentence says what happens to found work; no seed or chart is created for a new-chart proposal before the operator's yes, unchanged.
- [b0] Bar for filing: a defect seen today with evidence. A suspicion or an unreached site gets the exclusion line only.
- [b0 i1] Record in existing sections only (Destination at cause level, Off route); no new CHART.md key.

P4 · Limit on widening.
- [i6 b0] "Charts stay small" is held by the same-change line, not a count. A caller needing its own handling is a different mechanism.
- [i6] Locks win: a seed decision's `Not in scope:` is never widened past. [b0] The `## Take` finding rule already handles a lock that keeps a sibling broken.

P5 · Enforcement and proof.
- [b0 i1] No new check: the door's judgment, read by peers through the existing implementer reading at leaf review.
- [b0] This chart's leaf is proven by the reviewing seat's reading; check-issue rejects prose-wording tests. Optional paid replay of #203 through a fresh door only as a measurement.
- [b0] Update docs/guide/04-a-charting-session.md `### 3. Territory map` in the same leaf.

P6 · Delivery.
- [i6] The change reaches doors only at the next release link.

## A's current leaning (one position among the rest)

P1 map clause in `## Drain`, questions.md sentence deleted. P2 the three-step test with the consumer check and three outcomes, the model deciding. P3 file in every mode with the URL in Off route, autopilot.md's "recorded only" edited in place. P4 same-change line, locks win. P5 no new check; one bullet in the docs guide; reading as proof. One akrogon leaf owning skills/chart-issues/SKILL.md, assets/questions.md, assets/autopilot.md and docs/guide/04-a-charting-session.md.

## Not carried

- [i6] Filing only at the handoff review under No autopilot. Ground: concrete cost. Filing is unverified intake (seed-issue `## Report`), the operator already chose "file a new report" in signpost 4a, and holding filings until the review adds a second step for the same write.
- [i1] Text telling the door to continue after seed-issue's "then stop" footer. Ground: repo fact. The door filed three reports this session and continued each time; the footer ends the seed-issue run, not the door's pass.
- [b0] Q7, dropping signposts question 4 next session. Ground: duplicate of a carried rule; the signposts round already offers earlier answers as proposals and asks only what evidence cannot settle.
- [b0] Q5, filing in another repo. Ground: repo fact; seed-issue's `## Destination` routes the report, and signpost 3b limits file writes, not issues.
- [b0] Q1 and Q3 (unproven cause, more proof for a widened chart). Ground: duplicate; `## Take`'s proof rule and standing-design's cheapest-sufficient-test line already cover them.
- [b0] S1, S3, S4 (`- filed:` key in an old chart, empty `## Left open` heading, #206 absent from mirrors). Ground: outside this chart's outcome; S1 is answered by P3's record rule going forward.
- [i6] Merging the two ponytail copies. Ground: unrelated cleanup.
- [i6] Practitioner view from model knowledge (5 Whys, SRE postmortems). Ground: no search was run; it is model-knowledge tier and changes no option.

## Open questions

- Does the docs guide bullet belong in this leaf? (b0 yes; no other note addressed it.)
- Is filing in every mode, under No autopilot too, a change the operator must see? Signpost 4a's words say "File a new report".

## Where positions differ

- P3 timing under No autopilot: file during charting (b0, i1) or at the handoff review (i6).
- P1 questions.md: delete the sentence (b0) or replace with a pointer (i1).

## Rebuttal batch map-rebuttal (2026-12-12, labels u4 and v5, key slots/keys/map-rebuttal.b64)

- u4 D1, defends not-carried Q5 (filing in another repo): carried. Verified: seed-issue `## Destination` routes from the current repository root's `akrogon.yaml` or `origin` only, so a door rooted in akrogon files a pi-extensions defect in akrogon. P3 gains: the door runs `/seed-issue` from the root of the repo that owns the defect.
- u4 D2, defends not-carried Q7 (signposts question 4 re-offered): dropped, true tie with no objective test. Checked: SKILL.md `## Open` reprints earlier questions "refreshed for this session's charts", and questions.md limits signposts to what evidence cannot settle; whether a door reads its own skill rule as settling is a reading, not checkable. Decided by the standing value less text: a landed skill rule is evidence that settles the question, so a refreshed round drops it. Standing dissent.
- u4 D3, defends a fork for a second copy of the same rule: carried. Verified: phase-log-eacces/forks/unreadable-process.md Q2 was a real split with a cost for home-folder reads. P2/P4 gain: making one definition of a copied rule the same trigger reaches is in scope, asked as a fork when it changes another caller's behaviour.
- u4 D4, file after the classification is taken: carried. It settles the No autopilot timing question: the door files after the fork that excludes the site, or after the map when nothing disputes it.
- u4 D5, a failed filing shown at the handoff review with its error: carried.
- u4 smaller note, the pass-end line names the autopilot.md edit: carried.
- v5 P2, inspection is not an inventory: carried. The map records affected outcomes and material exclusions only, not one line per caller.
- v5 P4, caller-specific handling the chart's own outcome needs is included: carried. Replaces "a caller needing its own handling is a different mechanism". A different mechanism is a defect whose fix this chart's outcome does not need and that needs its own change.
- v5 unknown is not unreachable: carried. An unresolved classification that changes scope stays in Fog or an open fork; filing needs evidence of what was observed, not proof it caused the reported incident.
- v5 continuation after filing: carried. P3 states: record the outcome in Off route and continue charting.
