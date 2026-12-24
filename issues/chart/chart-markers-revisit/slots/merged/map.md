# Merged: map

Batch map, returns b9, m8, o6 (relabelled 2026-12-19). The body names no seat letter, model or harness of its writer.

## Points

Readers (src/status.ts, src/prune.ts, src/waiting.ts)

- P1 [b9 m8 o6] One fence-aware line scanner shared by every chart-record reader (Taken, end marker, `section()`). Fenced lines are never headings, markers or bullets. Handle `\r\n` [b9 o6] and longer closing fences and tildes [b9]. Cost: one small module.
- P2 [b9 m8 o6] Taken rule: a fork is taken when a `## Taken` section holds content; a heading ends the section except a full-form `## Operator decision (` heading, which is content. Corpus: 108-110 seed forks stay taken, the real empty cases turn open. A known-heading list fails on disk (25 different next headings [o6]; misses `## Research` [m8]). Changing the seed template is barred by signpost 2a.
- P3 [b9] Inspect every Taken section, not only the first: a fork file in another registered repo has an empty first `## Taken` and a filled second one. Count a file once.
- P4 [b9] Decorated Taken titles (`## Taken (2026-10-13)`, `## Taken, round 2 ...`, `## Taken (Q1, Q2)`, about 14 files) count open today. Option: count them under the shared title rule; option: file as a separate defect.
- P5 [o6] Reuse the seed-heading constant the door's import check uses (door-open.ts:105, tests/chart-shapes.test.ts:76), so the two cannot drift.
- P6 [b9 m8 o6] One exported end-marker function returns the last marker's kind and its date or null; status stage, report ownership and prune use it; `lastStage` and `chartEnd` are deleted [o6].
- P7 [b9 m8 o6] Marker: a line outside fences starting with `Handed off`, `Closed` or `Held`. Date only when `YYYY-MM-DD` follows the word directly. Last marker wins. Never scan back to an older date. Prose lines that start with a marker word still count; signpost 1a bounds the harm (no date, no whole cut) [o6].
- P8 [b9] Dateless or unclear-date end: keep `direct/` captures too (nothing cut). Today any dateless end loses captures. Option: keep today's capture trimming [o6 m8].
- P9 [b9 o6] Impossible dates (`2026-02-31`) are normalized by `Date.UTC`; the reader must treat them as no date. Exact 60-day boundary tested.
- P10 [b9] Order matters: a chart in another registered repo has a suffixed handoff exactly 60 days old today and a legacy Pending step; accepting its date before Pending protection makes it cuttable today. Ship both in one leaf or protection first.
- P11 [b9 m8 o6] Prune keeps a chart with live `## Pending steps` bullets (existing none/nothing filter). 53-78 ended charts are newly kept, mostly history; the code cannot tell history from live work [o6 m8]. Signpost 1a decides keep.
- P12 [m8 o6] Plain status's `waiting steps:` line stays on `## Waiting steps`, so it does not grow by 50-78 history charts. [b9] instead lists both headings so protected charts are visible where the prune skill sends people; and ignores only unmistakably settled entries.
- P13 [b9 m8 o6] `section()`: whole title then end of line or a non-word character, outside fences; first matching heading, as today. No chart on disk changes. Both `## Provenance 2026-11-13` and `## Provenance (imported ...)` still match.
- P14 [b9] door-open.ts passes a captured `Due check:` command to the shell; fenced sample bullets must never become due checks. Fence-aware `section()` removes it.
- P15 [b9 m8 o6] A held chart keeps owning its reports in `--reports`, labelled `held chart <repo>/<slug>`; only Handed off and Closed release. 3 held charts, one with 3 GitHub sources.
- P16 [o6] Proof: record before and after output of `status --charts`, `status --reports` and the prune dry run for every registered repo, read-only, and explain every changed row by a rule. Never run `--apply` on registered data [b9].

Revisit (#220)

- P17 [b9 m8 o6] Shared skills/chart-check.md reads every owed step (Waiting, older Pending) and pending signposts `## Needs` rows; revisit prints each in full. Read-only check stays read-only.
- P18 [o6 m8] Needs rows come from the signposts original, found through the copy's line naming it; a row printed once even when several charts hold copies. [b9] A missing original: show the copy's rows as unverified and name the gap, never infer completion.
- P19 [m8 o6] Action-only step block: numbered question heading, plain context, research line, recommendation, exact action, what it blocks, skip cost, pitfalls avoided, reply words (`done`, `later`, `drop`). [b9] same parts. Where it lives: round.md, one paragraph [o6]; revisit SKILL.md [m8].
- P20 [b9 m8] Replies to several printed items: each item has its own reply words; nothing is approved or closed by silence; an unclear reply for an item writes nothing for it; the existing recheck-before-write and holder rules apply.
- P21 [b9] Presenting a pending needs row is not a fresh demand; chart-issues' no-re-ask rule (SKILL.md:51,81, round.md) stays.
- P22 [b9 m8 o6] Steps owned by the door or a leaf: named with owner, not asked [m8]. Unfinished charts: the current fork prints as before [o6].
- P23 [b9 m8 o6] Prose copies to update: revisit SKILL.md description and ended-chart paragraph, docs/guide/04-a-charting-session.md:47,66, docs/reference/skills.md:23, docs/pictures/journey.svg, signposts-session.svg; for L1 docs/reference/commands.md:44,66, docs/guide/09-lifecycle.md:178.
- P24 [m8 o6] No mechanical test of skill prose (LESSONS 2026-10-01); review judges L2 against the decision with example walk-throughs [b9].

Split

- P25 [m8 o6] Two parallel leaves: L1 chart-record readers (#218, #219, Pending, section, Held) and L2 revisit full questions (#220). [b9] four leaves: fields and Taken, Pending protection, markers and Held (blocked by Pending), revisit.

Different mechanisms

- P26 [b9 o6] A second `## Provenance` heading in one INTAKE.md is never read (two charts in another registered repo). Not reached by any trigger here.
- P27 [o6] Prune gives no reason for a chart it keeps.

## Evidence

- Code: src/status.ts:413-418, :471-496, :525-558, :764, :974-985; src/prune.ts:31, :130-185; src/waiting.ts:4-31; skills/chart-issues/scripts/door-open.ts:68-107; tests/status.test.ts:603-718, :1197-1207; tests/prune.test.ts:401-408, :478-498. Read 2026-12-19.
- Corpus: read-only scans of 536 CHART.md and 1,461-1,672 fork files across registered repos, 2026-12-19 [b9 m8 o6].
- Process text: shapes.md:92-98, :173-197; handoff.md:29-31; chart-check.md:3-37; revisit SKILL.md:24-62; round.md.

## A's current leaning

Two leaves. L1: one fence-aware scanner and one title rule for every section reader; Taken per P2 plus every Taken section (P3) and decorated titles (P4, under the shared title rule and signpost 2a); one end-marker function (P6, P7) treating impossible dates as none (P9); dateless ends keep captures (P8, signpost 1a); prune keeps live Pending bullets (P11) while the status line stays on Waiting (P12); Held keeps reports (P15); corpus before/after proof (P16). L2: P17-P24, the action block in round.md.

## Not carried

- P25 four-leaf split [b9]: ground, extra moving part; the one real dependency (P10) is removed by building it in the same leaf.
- P12 listing Pending charts in plain status [b9]: ground, concrete cost (50-78 mostly-history names on every status run) and signpost 3b's fix is retention; visibility is P27's mechanism.
- P12 ignoring "unmistakably settled" entries [b9]: ground, no reliable signal on disk [o6 m8] and signpost 1a (keep when unsure).
- P19 action block in revisit SKILL.md [m8]: ground, round.md is the one home of round shapes [o6].
- P26, P27: ground, different mechanisms not reached by the triggers; filed.

## Open questions and differences

- P8 captures on dateless ends: keep [b9] vs trim as today [m8 o6].
- P4 decorated Taken titles: count now vs file.
- P12 status visibility of Pending-protected charts.
- P19 home of the action block.

## Rebuttals: map-rebuttal (2026-12-19), returns w7, y2

- w7 on P4: decorated Taken titles are not reached by #218's trigger; a fork file in another registered repo has only decorated round headings on an open chart, so counting them marks an open fork taken. Outcome: carried. P4 leaves L1 and is filed as its own report. y2 asked to count observed forms locally; not carried, ground: trigger does not reach it and w7's case shows the harm.
- w7 on P2: only a level-2 heading ends Taken; `### ` stays content. Outcome: carried.
- y2 on P2/P5: a seed heading with no body is not an answer; share the full seed-heading predicate with door-open.ts:105 (inline today, not a constant). Outcome: carried. Taken = a non-blank, non-heading line inside a `## Taken` section that runs to the next level-2 heading other than the full-form seed heading.
- y2 on P13/P14: a suffix rule accepts decoys (`Waiting steps - examples`, `Waiting steps: done`, `Provenance (example)`), which can feed a shell command to door-open due checks. The dated Provenance headings follow an exact `## Provenance` already. Outcome: carried. Exact trimmed title match, fence-aware; no chart on disk changes.
- w7 on P8: signpost 1a only bars whole deletes; trimming captures for dateless ends is today's behaviour. y2 on P8: keep folder and captures when uncertain (`Closed the gap` prose would trim captures). Outcome: A keeps P8 (keep captures on a dateless end), ground: signpost 1a "keep when unsure". w7's point stands as dissent.
- y2 on P15: four final holds in other registered repos; one has GitHub provenance. Outcome: carried as a fact correction.
- w7 on P17: scope of "every owed step" is unbound (another registered repo holds 99 step bullets). y2 on P17/P22: every unanswered question on the selected chart, not only the current fork. Outcome: both carried into the revisit fork as questions.
- w7 on P19/P20: fixed `done/later/drop` words do not fit approvals or names to supply, and revisit's reply routes drop any answer to an owed step. Outcome: carried into the revisit fork: reply words come from each step's action, and the write route is a question.
- y2 on P23: the two pictures do not repeat the old promise; leave them; add docs/reference/commands.md:66 and skills/prune-issues/SKILL.md:18 for Pending protection. Outcome: carried.
- No disagreement from either on P1, P3, P6, P7, P9-P12, P14, P16, P18, P21, P24-P27.
