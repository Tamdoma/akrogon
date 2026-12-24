# Merged: signposts-research

Batch signposts-research, returns a3, k0, x5 (relabelled 2026-12-19). The body names no seat letter, model or harness of its writer.

## Points

- P1 [a3 k0 x5] Seed-decision forks hold a `## Operator decision` heading as the first line under `## Taken` (shapes.md seed-decision template). A "next `## ` heading ends Taken" fix of #218 turns them open: 4 in akrogon (blind-merge, state-home-scratch, final-contract-check, this chart's lock), 110 across registered repos. Option: the reader treats a decision heading as content; option: change the template; cost: verbatim copy vs known-heading list in code.
- P2 [a3 x5] Marker lines with trailing text are common outside akrogon: 25 of 534 charts are ended for `lastStage` and not for `chartEnd`. Tightening status would reopen them and re-own their reports.
- P3 [a3 k0] Status's loose reading is tested on purpose (tests/status.test.ts:610, :630, commit 2edea9ca). The written rule (handoff.md:29-31) is word plus date on its own line.
- P4 [k0] #219 also deletes too early: `Closed 2026-09-18` then `Held 2026-12-19: waiting` → prune skips the Held line and cuts on the September close; a later `Handed off 2026-12-19 into foo` likewise leaves the old date in force (src/prune.ts:130-141, :172-181).
- P5 [a3 k0 x5] Words before the date (`Closed at intake 2026-09-18`, `Closed on GitHub 2026-10-25`) fit no "word, date, text" grammar; they give no date. Option: recognize explicitly; option: first date on the line; option: dateless end, never cut whole.
- P6 [a3 x5] `^(Handed off|Closed|Held)\b` matches prose and fenced lines. None found today.
- P7 [a3 k0 x5] One exported reader removes the drift class (parse once, Alexis King 2019). Stage, report ownership and deletion stay separate policies [k0].
- P8 [a3 k0] `section()` in src/waiting.ts is prefix- and fence-blind; it feeds Fog, Provenance, waiting steps and door due checks. Standardizing it widens the audit [k0].
- P9 [a3 k0] Prune protects only `## Waiting steps`; `## Pending steps` charts are cut by test (tests/prune.test.ts:480-498). Some Pending sections are history, not live work [k0].
- P10 [a3 k0 x5] `akrogon status` names waiting charts only; it gives no owed-step text and never reads signposts `## Needs`.
- P11 [a3 k0 x5] skills/chart-check.md is shared by chart-issues and revisit-issues; adding reads there changes the door's entry check.
- P12 [a3 k0] Signposts copies repeat across charts; closed copies can be stale. Read the original, once per row.
- P13 [a3 x5] round.md has no shape for an owed step with no options; revisit never researches. Shape for an action step: what, why owed, what it blocks, exact action, what if skipped [a3].
- P14 [k0] More printed questions must not widen what a reply may write: one reply target, no approval by silence.
- P15 [a3] Prose copies of the revisit rule: SKILL.md description, docs/guide/04-a-charting-session.md:47, docs/reference/skills.md, two pictures.
- P16 [a3] The fix reaches users after a release; until then the installed text runs.
- P17 [k0] Priority if work stops early: deletion safety first.

## Evidence

- Code: src/status.ts:413-417, :471-482, :500-535; src/prune.ts:128-181; src/waiting.ts:4-19; tests/status.test.ts:603-641; tests/prune.test.ts:401-408, :478-498. Read 2026-12-19.
- Process text: shapes.md seed template and marker rules, handoff.md:29-31, skills/chart-check.md:9-16, skills/revisit-issues/SKILL.md:49-51.
- Corpus scans of registered repos' charts, 2026-12-19 [a3 k0 x5].
- Outside: CommonMark 0.31.2 parsing strategy and fenced blocks (MacFarlane) [a3 k0]; Alexis King, "Parse, don't validate" [a3 k0].

## A's current leaning

One shared reader, loose acceptance of the forms on disk, last marker wins, prune cuts whole only on a date the reader is sure of; Taken counts a decision heading as content; revisit prints owed steps and pending needs rows in full from the signposts original, with an action shape for steps that have no options. Scope tight to the reports' triggers; neighbours filed.

## Not carried here

- P8 section-reader standardization: ground, extra moving part; it is a different mechanism from the three triggers. Goes to the scope signpost.
- P9 Pending-steps prune protection: ground, different mechanism; goes to the scope signpost.
- P3's strict written rule as the code grammar: ground, P2 repo fact (reopens 25 charts).

## Open questions and differences

- Grammar for words-before-date lines: explicit legacy form [k0] vs first date on the line [x5] vs dateless [a3].
- Seed Taken: reader rule [x5 k0] vs template change [a3 option].
- Check reach: shared file [k0] vs revisit only [a3 option].
