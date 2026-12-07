# plan-issue:53 and the chart audit line (#192)

## Question

1. How does plan-issue/SKILL.md:53 read after the change?
2. Does chart-issues shapes.md:431 change in the same leaf?

### Carries

- Signposts 3a, 4a (lean-proofs rewords the same skill files). Framework seat-full-verify Taken: a seat never runs a full merge suite; a criterion asking for one is read as land runs.
- Consolidation row #192 (rewriting :53 is a fork here).

## Findings

- :53 "a whole run the brief names stays" is the permission. implement-issue/SKILL.md:25 and check-issue/SKILL.md:20 carry the limit (A,B,C,D).
- Rewrite :53 (A,B,C,D). D: a criterion that cannot be met from verify or land runs goes back to the door, never dropped silently.
- shapes.md:431 allows a repo-wide `checks` command as proof when the chart names the property. `akrogon verify` reuses a green receipt per tree (src/verify.ts:1350-1354), so a criterion asking for repeated whole runs cannot be met from a seat after the guard (C R5). Same hold: lean-proof-rules owns both files (B R8, its design.md:131, :135).

## Charting proofs

- docs-links test. Command: `bun test --timeout=120000 ./tests/docs-links.test.ts`. Identity: operator user, no secrets. Version: akrogon main 8cb99f5f, bun 1.4.5. Date: 2026-12-07. Result: 17 pass, 0 fail. Cleanup: none. Limits: green on main before the change only.
- Target lines re-read on main 8cb99f5f (2026-12-07) after lean-proof-rules landed: the clause "a whole run the brief names stays" is at skills/plan-issue/SKILL.md:55, the audit sentence at skills/chart-issues/assets/shapes.md:431, the summary at skills/AREA.md:31. Text unchanged in substance.
- Receipt reuse. Read `greenRun` and `verify` in src/verify.ts on main 8cb99f5f (2026-12-07), with the kept `reuse receipt <run> tree=<tree>` assertions in tests/verify.test.ts: a prior completed all-green run on the same tree and command set is returned without a pass, whichever leaf made it. Limits: a read, not a run.

## Taken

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
