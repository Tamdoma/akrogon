# Design: plan-whole-run

## Binding decisions, verbatim

### plan-issue:53 and the chart audit line (issues/chart/seat-suite-fence/forks/plan-whole-run.md `## Taken`, A's pick under semi-autopilot)

Line numbers in this decision were read on 2026-12-06. On main 8cb99f5f (2026-12-07) the plan-issue clause sits at skills/plan-issue/SKILL.md:55, the shapes audit sentence at skills/chart-issues/assets/shapes.md:431 and the AREA summary at skills/AREA.md:31; locate each by its text.


A's pick (semi-autopilot, 2026-12-06), signposts 3a and 6a, B and C:

1. Replace :53's clause with: a whole-suite run the brief names runs only through `akrogon verify`; a `merge_checks` run, a merge-suite timing or a before/after full pair is never run in the seat and is read from land runs (before: the last green land on a matching base; after: the leaf's own land); a criterion that cannot be met that way stops the pass with `akrogon phase <slug> failed --reason` naming it, so the door rewrites it.
2. shapes.md:431 also changes: a repo-wide `checks` criterion is proven by the leaf's own `akrogon verify` receipt; a criterion needing repeated or concurrent whole runs, or a merge-suite timing, is written as a land-run reading or a charting measurement, never a seat run.

Reason: one rule at both ends, the brief writer and the planner, so a door does not write a criterion the planner must refuse (C R5, B R8). Same hold, no extra wait.

Rejected: add implement-issue's line and keep "a whole run the brief names stays" (two sentences disagree). plan-issue only (each such brief becomes a fail round trip, B R8). Move the line to lifecycle-rules.md (edits more files lean-proof-rules owns, no gain).

Standing dissent: none.

Binding avoidance mechanisms for plan-whole-run: reviewing seat reads the two edited lines against framework verify-area-lanes brief.md:15 and suite-waits criterion 1 and records how each now reads; tests/docs-links.test.ts stays green. No wording assertion and no model session (7a).

Correction 2026-12-06 by A after the final-shape check (slots/final-check-B.md F8-F9, final-check-D.md F4):
- Pick 1: the proof of a brief-named whole-suite run is the leaf's `akrogon verify` receipt. A repeat on an unchanged tree reuses it (src/verify.ts:1349-1353), so a criterion asking for repeated whole runs takes the "cannot be met" stop. A land-run reading (before or after) is read by the door after the leaf lands. It is never a gate on implement or review, and the seat records it as pending in its report.
- Pick 2 says the same: a land-run reading is a door step after land, not a leaf gate.
- skills/AREA.md (its :31 summarises plan-issue:53) joins the leaf's files. lean-proof-rules owns it too, so the hold is the same.
- The brief quotes framework verify-area-lanes brief.md:15 and suite-waits criterion 1 verbatim, since one is outside the repo and the other moves to issues/closed.

Correction 2026-12-06 by A after the re-check (slots/final-recheck-B.md C2), replacing "never a gate on implement or review; the seat records it as pending":
- A land-run reading is never a leaf done-criterion. check-issue/SKILL.md:55 would block it every round. plan-issue stops the pass with `akrogon phase <slug> failed --reason` when a brief names one, so the door rewrites it as a door step after land. shapes.md says the same at the writing end. No check-issue edit.

### Leaf split, owners and holds (issues/chart/seat-suite-fence/forks/split.md `## Taken`, A's pick under semi-autopilot; the 2026-12-07 13:00Z correction at its end governs)

A's pick (semi-autopilot, 2026-12-06), signpost 6a:

- Issue `seat-run-fence`, sources Tamdoma/akrogon#191 and #193 on both leaves:
  - `run-fence`: land-slice.md and check-caller.md. Files: src/scope.ts, src/land.ts, src/verify.ts, src/verify-pass.ts, src/run-check.ts, src/config.ts, src/AREA.md, docs/reference/checks.md, docs/reference/config.md, and the kept tests its proofs extend (tests/green-merge.test.ts, tests/run-check.test.ts, tests/verify.test.ts, tests/config.test.ts). Written when land-leg-deadline and suite-waits have landed.
  - `suite-guard`: suite-guard.md. Files: tests/isolation.ts, tests/AREA.md. `blocked-by: [run-fence]`.
- Issue `plan-whole-run`, source Tamdoma/akrogon#192, leaf `plan-whole-run`: skills/plan-issue/SKILL.md, skills/chart-issues/assets/shapes.md. Written when lean-proof-rules has landed. Independent of the code leaves.
- No grants, inputs, produces or retained. No paid session (7a).

Reason: two completion owners close each report when its own work lands; the guard's split is the prerequisite-leaf rule.

Rejected: one leaf for everything (#191/#193 would wait on lean-proof-rules, C). The guard folded in (suite-guard.md). An epic (every leaf would carry all three sources).

Correction 2026-12-06 by A after the final-shape check: run-fence also owns docs/reference/commands.md (land-slice.md correction). plan-whole-run also owns skills/AREA.md. suite-guard is written only after run-fence is written and area-stale-ref's leaf has landed (tests/AREA.md, 6a). Conditional: if watch-unstick adds a verb it edits src/AREA.md, which run-fence owns. That chart orders around it.

Correction 2026-12-06 by A after the re-check (slots/final-recheck-B.md N2): the watch-unstick conditional covers src/AREA.md and docs/reference/commands.md, both owned by run-fence. suite-guard also owns src/test-files.ts (suite-guard.md re-check correction).

Correction 2026-12-07 by A (semi-autopilot) after the leaf-review check (slots/leaf-review-B.md, leaf-review-C.md, leaf-review-D.md `## Task 2`): suite-guard leaves issue `seat-run-fence`. run-fence is written now under `seat-run-fence` with sources Tamdoma/akrogon#191 and #193. suite-guard is written later as its own issue `seat-suite-guard` with `sources: []` and `blocked-by: [run-fence]`, kept after run-fence merges since a merged leaf satisfies it (src/turn.ts `unmergedDeps`, D), after area-stale-ref's leaf budget-clause-drop lands (6a), keeping suite-guard.md's installed-release precondition (D). CHART.md takes no `Handed off` marker until seat-suite-guard is written (C).
Reason: run-fence's waits have cleared while budget-clause-drop (it owns tests/AREA.md, which suite-guard must edit) is still in plan.synthesis. An owner closes its sources and moves to issues/closed when its last written leaf lands (src/phase.ts `completeOwner`, C), so a later leaf cannot join it. One owner would hold run-fence (the load-157 fix), framework's S3 consumer and run-check-truth's code leaf behind an unrelated one-line leaf. land-light-runs was scrapped 2026-12-07 (issues/chart/land-light-runs/CHART.md), so no t126 dependency remains (C, D). #193's akrogon half is the export (INTAKE.md: "run-check exports its scope ... so the repo's own suite entry can refuse core in a seat", B), which run-fence delivers; the guard came from Fog.
Rejected: hold run-fence until budget-clause-drop lands (delays its dependents). Write suite-guard now with blocked-by on budget-clause-drop (two open leaves would own tests/AREA.md, against 6a's words). A message to t126 that #193's close covers the export only (B G2): land-light-runs is scrapped, so no reader depends on it.
Cost: #193 closes before akrogon's own guard exists; the guard stays recorded in CHART.md Pending steps.
Agreement: B, C, D agree with the owner split; C's and D's wording fixes are taken above.

Correction 2026-12-07 by A after the leaf re-check (slots/leaf-recheck-B.md N1, leaf-recheck-C.md 1, leaf-recheck-D.md F1): run-fence also owns tests/display-env.test.ts. Its two launch tests assert no `UnsetEnvironment=` word at all, and run-fence's services now unset an absent `AKROGON_RUN_SLICE`; the assertions narrow to the display names. No open leaf owns the file (6a holds). Rejected: forwarding a blank value instead (B O2), which changes criterion 2 and the refusal's blank handling for no gain.

Correction 2026-12-07 13:00Z by A (semi-autopilot): the two 2026-12-07 corrections above that moved suite-guard to its own issue `seat-suite-guard` are superseded; the run-fence ownership of tests/display-env.test.ts stays. Reason: area-stale-ref's budget-clause-drop merged at 12:53Z (issues/log.jsonl `to: merged`, commits becb055f and 3e8c96fb on origin/main), so the wait that forced the move is gone before any leaf was written. The original split holds: issue `seat-run-fence`, sources Tamdoma/akrogon#191 and #193 on both leaves, run-fence and suite-guard (`blocked-by: [run-fence]`, installed-release precondition kept), written together in one handoff with issue `plan-whole-run`. One owner closes #193 only when akrogon's own guard exists too. Rejected: keep the separate owner (two owners and an unsourced leaf for no remaining reason).

Correction 2026-12-07 by A after the suite-guard review (slots/guard-review-B.md, guard-review-C.md, guard-review-D.md): the 13:00Z line's "the two 2026-12-07 corrections above" means only the leaf-review correction, which moved suite-guard to `seat-suite-guard`; the re-check correction giving run-fence tests/display-env.test.ts stays (B, C). suite-guard also owns tests/isolation.test.ts: its tool-entry child run writes a bare `tests/tool-entry.test.ts`, which the guard would refuse when the parent runs under run-check, and only an owned edit to `./tests/tool-entry.test.ts` fixes it (B, C, D). No other leaf owns the file.

### Door corrections at leaf writing (A, 2026-12-07, from slots/leaf-review-B.md, leaf-review-C.md, leaf-review-D.md)

These restate the decision above for the text on main 8cb99f5f; each keeps the decided result.
- The clause before "a whole run the brief names stays" ("adds no `merge_checks` or whole-suite requirement the brief does not name") is replaced with it, or the paragraph would still let a brief name a `merge_checks` run (C).
- The proof is the receipt the leaf's `akrogon verify` returns, which may reuse a matching green receipt (`greenRun` in src/verify.ts compares tree and command set), so repeated-run criteria take the failed stop whatever the reuse (D).
- The land-run reading's definition (before: the last green land on a matching base; after: the leaf's own land) is written where the term is used, since no skill defines it today (C).
- The replacement keeps the limit that a plan adds no whole-suite requirement the brief does not name, and adds no `merge_checks` requirement at all (B, D re-check).
- shapes.md states the land-run reading's definition inline too, since doors read shapes.md, not plan-issue (C re-check).

### Session signposts (issues/chart/lean-proofs/forks/signposts.md `## Taken`, operator 2026-12-06, verbatim)

Operator 2026-12-06 (door t57w, verbatim): "1a | 2a | 3a | 4a | 5a | 6a | 7a"

Applying here: 3a prefers fixing the rule text that permits the harm over adding a guard (the code guard is leaf suite-guard's); 4a (lean-proofs reworded the same files; its leaf lean-proof-rules has landed); 6a no two open leaves edit one file (issues/open is empty after budget-clause-drop merged on 2026-12-07; run-fence and suite-guard own disjoint files); 7a no paid model session. 1a, 2a and 5a do not change this leaf.

### Excluded here

- The run-fence and suite-guard decisions (forks/land-slice.md, check-caller.md, suite-guard.md) belong to those leaves. This leaf edits no code and no test.
- skills/implement-issue/SKILL.md and skills/check-issue/SKILL.md are not edited: they already carry the verify-only line, and check-issue blocks an unmet done-criterion every round, which is why a land-run reading is never a done-criterion (re-check correction above).

## Standing design

`/home/ivan/.claude/skills/chart-issues/assets/standing-design.md` (release 3e8c96fb at handoff; text unchanged since 353acaae)

Interpretation for this leaf:
- A text change to two skill rules and one area summary. The planner's and door's behavior it steers is a model's reading, so each criterion is read by the reviewing seat against the two quoted briefs, with the reading recorded in its review; no wording assertion, keyword match or test pins the text (standing-design's model-choice and no-vanity-tests lines).
- The only mechanical proof is tests/docs-links.test.ts in the repo's `checks` (green on main 8cb99f5f, 2026-12-07), for criterion 3's links, through the leaf's `akrogon verify`.
- No build, boot or browser run, no model stage, no paid session (7a), no machinery.
- This leaf changes the door's own skill files; the change reaches seats and doors only at the next release link.

## Leaf architecture

Owned surfaces: skills/plan-issue/SKILL.md (the paragraph starting "A plan proves the brief's done-criteria"), skills/chart-issues/assets/shapes.md (the audit paragraph starting "Read the briefs as an implementer"), skills/AREA.md (the plan-issue summary line).

State this change alters and its consumers: the planner seat (plan-issue) reading a brief that names a whole run, and the door (chart-issues) writing done-criteria. Both read the installed release's copies, so the change takes effect at the next release. check-issue relies on every done-criterion being provable in the leaf; the change keeps land-run readings out of done-criteria so check-issue needs no edit.

Exclusions with owners: code and tests (run-fence, suite-guard); framework's verify-area-lanes brief (framework's own door rewrites it; 5a).

Dependencies: none open. lean-proof-rules, which reworded these files, has landed (issues/closed/lean-proofs).
