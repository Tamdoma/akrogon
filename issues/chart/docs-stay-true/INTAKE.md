# Intake: docs-stay-true

## Scope

How docs, AREA.md files and the doc index stay true as leaves land, in akrogon and in every repo that uses it.

## Provenance

- Operator: door message 2026-12-17 (semi-autopilot)

## Source: operator, door messages 2026-12-17

> is the documentation already Being updated as a part of Akrogon and all of its consumer repos, how does Akrogon do it? Also, take a look at the past few days and see if the documentation has actually been updated during the process itself.

> One more thing before we continue. What about updating the AREA.md files for faster agent file search and that whole subsystem?

> We need to fix this on a systemic level, so consult with the consultants and see how these can be updated through the process more reliably without overcomplicating the process or adding too many new tokens. Look at the weaknesses of the system and how they are stopping the docs from being updated (area files, doc references and documentation). Semi autopilot mode.

Said earlier in the same door session, about the first chart:

> Simplicity, clarity, elegance, adherance to the akrogon factor.y

## Agent findings

Facts only, inspected 2026-12-17 at main 581b400a.

Rules today:

- Plan: skills/plan-issue/SKILL.md `## Shared context` finds candidate docs in the index, its linked AREA files and README. plan.md lists affected docs.
- Build: skills/implement-issue/SKILL.md `## Shared context` updates every doc the plan names plus any doc the diff makes stale, AREA.md at most 40 lines with four sections.
- Review: skills/check-issue/SKILL.md `## check.review` follows affected docs and index pointers, lists the paths a changed AREA.md names, and opens the doc page describing the changed behavior even when the page is unchanged. A wrong claim is a Fix only with a realistic source, a consequence today and the criterion or gap it hits. Otherwise one line that no documented behavior changed. All three lines date from f11f6ae4, 2026-09-19.
- docs/reference/where-things-go.md holds akrogon's own docs rules: one home per fact, updated in the same change. It is linked from the index and the docs home. No skill names it.
- skills/init-akrogon/SKILL.md creates the index and AREA.md files once, at setup.

Landed work since 2026-12-10, first-parent diff between landed heads, docs = docs/, README, AREA.md (framework: every .md outside issues/):

- akrogon 26 of 36 heads changed docs, 7 changed code or skills without docs, 3 neither.
- framework 43 of 48. patientnow-automation 8 of 12. Himne and boulevard-automation landed nothing in the window.

Known drift: leaf docs-current (2026-12-15) corrected 83 listed items in akrogon: 35 in the guide and its pictures, 35 in docs home and reference, 13 in AREA files. The list: `git show 24cf04db:issues/closed/docs-refresh/docs-current/design.md`, `## Corrections`. The corrections landed as 16c69eea and 808eb730.

First traces of those items, by `git log -S` on source and docs, hand-read, not complete:

- Wrong when written: G2 (consultant name: source 2026-11-07, page 2026-11-27), A12 (index and AREA written 2026-09-11, source changed 2026-10-10, never followed).
- One copy fixed, another left: G34 (`pack` retired 2026-12-05 by d0dc6c0e and 637d8c1d, the docs were changed in that leaf, the label in docs/pictures/journey.svg stayed), R34 (docs/reference/files.md still named pack.ts after the same leaf).
- New thing never added: R3 and A13 (mine-issues 2026-11-16 and prune-issues 2026-12-05 had no entry on docs/reference/skills.md), R2 (a count of skills in the index).
- 16c69eea touched 42 files. Most replaced lines were last written by the docs-only commits of 2026-11-27.

What reviewers recorded: most recent review-B.md files under issues/closed name the pages they opened or say no documented behavior changed. They name the index, an AREA file and one to three pages.

State of the maps:

- src/AREA.md 33,477 bytes in 40 lines, tests/AREA.md 15,201 in 40, skills/AREA.md 6,864 in 39. docs/reference-index.md 801 bytes. docs/ is about 300 KB of pages plus pictures.
- framework: 3 AREA files, 26 to 39 lines, .claude/skills/AREA.md edited once while 113 commits changed that folder in the window (not read for truth). boulevard-automation and blepsis have `grounding: none`. Six repos have an index and no AREA.md.
- A name check of every AREA.md found no clear dead path. Unmatched names look like runtime files.

Correction of what the door told the operator the same day: it said nothing tells the reviewer to look for a page the builder forgot. skills/check-issue/SKILL.md does say it.

Corrections, 2026-12-17, after the maps (door checked each):

- G2 was true when written. d4fcacdb:src/hc.ts returned the short name. a13cde79 (2026-12-05) added the door address and changed two skill files, no page.
- The lesson learnings/history/2026-09-11-stale-rule-in-docs.md said to grep docs for a changed rule. It was transferred on 2026-12-01 to the check-issue line "open the doc page". The search was lost in the transfer. learnings/LESSONS.md line 17 asks for the same grep again, dated later, still open.
- src/AREA.md names 49 of 59 src files. run-check.ts and status.ts are missing.
