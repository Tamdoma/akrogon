# Chart-record readers

## Question

### Q1 · What counts as a taken fork?

Research: better-than-training · src/status.ts:475-481, shapes.md seed-decision template, door-open.ts:105, corpus scan of registered repos' forks, read 2026-12-19 · seed forks open `## Taken` with a full-form `## Operator decision (<name>, <date>)` heading; real empty sections sit before `## Needs`, `## Research (...)` and a second `## Taken` · ruled out a known-next-heading list and a template change.

- O1 A `## Taken` section runs to the next level-2 heading, except the full-form seed heading (shared predicate with door-open.ts), which stays inside it; fenced lines are content, never headings; a fork is taken when any `## Taken` section holds a non-blank line that is not a heading; a file counts once. Cost: a future shape that opens Taken with another `## ` heading reads open.
- O2 Taken ends at one of a list of known fork headings. Cost: 25 different next headings on disk; misses `## Research`.
- O3 Change the seed template to demote its heading. Cost: barred by signpost 2a; 110 forks on disk.

### Q2 · How do status, report ownership and prune read end lines?

Research: better-than-training · src/status.ts:413-418, :525-533, src/prune.ts:130-185, tests/status.test.ts:603-641, corpus scan, read 2026-12-19 · two regexes disagree on 25 charts; prune skips a later line with trailing text and cuts on an older date · signpost 1a fixes the direction.

- O1 One exported function returns the last marker line's kind and its date or null; `lastStage` and `chartEnd` are replaced by it. Marker: a line outside fences starting with `Handed off`, `Closed` or `Held`. Date only when a valid `YYYY-MM-DD` follows the word after whitespace (an impossible calendar date is no date). Last marker wins. Prune: last Held → nothing cut; dated end past 60 days → whole folder; dated end inside the window → captures; dateless end → nothing cut. Cost: dateless ends no longer lose captures.
- O2 As O1, but a dateless end keeps today's capture trimming. Cost: a prose line starting with a marker word can trim captures.
- O3 Keep two functions with aligned regexes. Cost: drift again.

### Q3 · How does `section()` find a field?

Research: better-than-training · src/waiting.ts:4-12, door-open.ts:68-85, corpus scan, Bun probe of a suffix rule (map rebuttal y2), read 2026-12-19 · prefix match accepts decoys that can reach the due-check shell; no chart on disk needs a loose match · ruled out a suffix rule.

- O1 Exact trimmed title of a level-2 heading outside fences; first match, as today; bullets inside fences are not bullets. Cost: a decorated field title is not read (none on disk).
- O2 Title then end of line or a non-word character. Cost: accepts `Waiting steps - examples`, `Provenance (example)`.

### Q4 · How are owed steps under the older `## Pending steps` heading treated?

Research: better-than-training · src/waiting.ts:14-31, src/prune.ts:172, tests/prune.test.ts:478-498, door-open.ts:71, corpus scan, read 2026-12-19 · 53-78 ended charts hold Pending bullets, mostly history, with no reliable history signal; a suffixed handoff in another registered repo is exactly 60 days old with a legacy step · signpost 1a and 3b.

- O1 Prune keeps any chart with a live Pending bullet (existing none/nothing filter), whole folder and captures; plain status's `waiting steps:` line stays on `## Waiting steps`. Built in the same leaf as Q2 so no chart becomes cuttable before it is protected. Cost: history-only Pending charts stay until someone moves the history to `## Done steps`; prune keeps charts status does not name.
- O2 As O1, and plain status lists Pending charts too. Cost: 50-78 mostly-history names on every status run.
- O3 Count only bullets that look live (`Owner:`). Cost: misses real legacy steps (a suffixed handoff in another registered repo).

### Q5 · Who owns the reports of a held chart?

Research: better-than-training · src/status.ts:525-558, chart-issues SKILL.md:41, handoff.md:29, revisit SKILL.md:24, chart-check.md:37, read 2026-12-19 · any marker releases reports today while every other reader calls Held unfinished; four held charts, one with 3 GitHub sources.

- O1 A held chart keeps owning its reports, labelled `held chart <repo>/<slug>`; only Handed off and Closed release them. Cost: a chart held forever pins its reports until closed.
- O2 Owner with the plain chart label. Cost: hides why nothing moves.
- O3 No change. Cost: a held chart's report can be imported into a second chart.

### Carries

- Locks: forks/signposts.md `## Taken` (1a keep when unsure, 2a read records as they are, 3b fix the nearby bugs after consultant review); forks/revisit-full-questions.md `## Taken`.
- Related: forks/revisit-report.md, forks/split.md; slots/merged/map.md and its rebuttal section.

## Findings

- Notes batch chart-readers-notes-1 (returns p1, q3, t3) and rebuttal batch chart-readers-rebuttal-1 (i3, k6): [slots/merged/chart-readers-notes-1.md](../slots/merged/chart-readers-notes-1.md). All three notes picked O1 on every question; the rebuttals refined the date boundary, future dates, level-1 headings and one docs sentence, and moved the placeholder case to a filing.
- Map: [slots/merged/map.md](../slots/merged/map.md) P1-P16 and its rebuttal section.
- Corpus (read-only, 2026-12-19, registered repos): O1 of Q1 turns 2 forks open and keeps every seed fork taken; O1 of Q3 changes no list on 536 charts and 531 intakes; 25 marker lines with trailing text; 53-78 ended charts hold Pending bullets; 4 final holds, 1 with GitHub sources.
- Known false positive kept: `- pending` placeholders under `## Taken` in two fork files of another registered repo's chart read taken; the writer is filed separately.
- Final-shape check chart-readers-final-check-1 (returns k8, w8): k8 no problem; w8 asked three restatements, applied to `## Taken`: markers anchor at column one, the status-line docs sentence names what alone adds no name, and the prune preview on registered data is allowed while apply stays on fixtures.
- Standing dissent: none.

## Charting proofs

- 2026-12-19 · `akrogon prune <repo A>` and `akrogon prune <repo B>` (dry run, no `--apply`) · identity: operator's local account, akrogon release e4a87d1e · result: exit 0, prints would-delete lines; no file changed (git status of both repos unchanged by the run) · cleanup: none needed · limits: proves the preview is read-only and runnable from any directory on registered data; does not prove what the leaf's reader changes.
- 2026-12-19 · `akrogon status --charts` and `akrogon status --reports` · same identity and release · result: exit 0, read-only listing (door-open and Open step) · limits: proves the before-side commands exist and read every registered repo; not the after side.
- 2026-12-19 · read-only corpus scans (bun scripts over every registered repo's issues/chart, 536 CHART.md, 1,461-1,673 fork files; consultant scans in slots/merged/map.md and chart-readers-notes-1.md) · result: counts in `## Findings` · cleanup: scratch scripts deleted · limits: in-memory simulations of the rules, not runs of modified commands.

## Taken

A's picks under semi-autopilot, 2026-12-19. Signposts deciding: 1a (keep when unsure), 2a (read records as they are), 3b (nearby bugs in this chart after consultant review).

- Q1 · O1. A `## Taken` section runs from its exact heading to the next unfenced level-1 or level-2 heading, except the full-form `## Operator decision (<name>, <date>)` heading, which stays inside it; the predicate for that heading is one export shared with door-open.ts's seed scan. A fork is taken when any of its `## Taken` sections holds a non-blank line that is not a heading of any level; fenced lines are content. A file counts once; list and JSON agree. Reason: classifies the whole corpus with one exception tied to the one documented heading-inside-Taken shape (signpost 2a). Rejected: O2 (open-ended next headings), O3 (signpost 2a).
- Q2 · O1. One exported function returns the last unfenced marker line's kind (a line starting at column one with `Handed off`, `Closed` or `Held`, followed by end of line or a non-word character, so a bullet like `- Closed 2026-01-01` is not a marker) and its date or null; `lastStage` and `chartEnd` are removed and every caller (status stage, report ownership, prune) uses it. The date is a calendar-valid `YYYY-MM-DD` directly after the word and whitespace, followed by end of line, horizontal whitespace or a colon; anything else gives no date. Prune: last Held, no date or a future date → nothing cut, captures included; dated end 60 days or older → whole folder; younger dated end → captures. Reason: signpost 1a, and "no date, no deletion" keeps prose lines from deleting anything once prune reads the loose grammar. Rejected: O2 (a prose line could trim evidence), O3 (drift).
- Q3 · O1. `section()` matches the exact trimmed title of an unfenced level-2 heading, reads to the next unfenced level-1 or level-2 heading, takes the first match as today, and ignores fenced bullets. Reason: decoys reach the due-check shell; nothing on disk needs a looser match. Rejected: O2.
- Q4 · O1. Prune keeps any chart with a live `## Pending steps` bullet (the existing none/nothing filter), folder and captures, through a predicate with its own name; plain status's `waiting steps:` line stays on `## Waiting steps`. Built in the same leaf as Q2. docs/reference/commands.md:66 and skills/prune-issues/SKILL.md:18 are made true: the status line names only charts with live `## Waiting steps` bullets, and a Pending bullet or a missing date alone adds no name there. Reason: signpost 1a; no reliable history signal; status stays readable. Rejected: O2 (50-78 history names per run), O3 (misses real steps).
- Q5 · O1. A held chart keeps owning its reports in `--reports`, labelled as held with its age; only Handed off and Closed release; leaf precedence unchanged. Reason: every other reader calls Held unfinished; the label shows the cause. Rejected: O2, O3.

Binding avoidance for the leaf: fixtures for a seed heading with no body, fenced fake Taken, `### `-only Taken, CRLF, empty-first-answered-second Taken; old close then suffixed hold, recent suffixed handoff, impossible date, future date, dateless close, exactly 60 days and one day less, `Closedown`, `2026-01-01oops`; decoy and fenced Waiting steps before and inside the real field and after a `# ` heading, with only a genuine harmless due command running; the shape of a 60-day suffixed handoff plus legacy step from another registered repo kept; apply only on disposable fixtures. Proof: before and after output of `status --charts`, `status --reports` and the prune preview (dry run) for every registered repo, read-only, each changed row explained by a rule above; never `--apply` on registered data.

Correction after leaf review, A, 2026-12-19, binding over the lines above (slots/merged/leaf-review-1.md):

- Q4: prune also keeps a chart whose `forks/signposts.md` `## Needs` holds a row whose latest status is `pending` or `late` (case-insensitive status word on the row's line; `none` and rows marked `supplied` do not keep it). Reason: loosening the end-line reader makes a suffixed, 60-day-old handoff whose only owed item is a pending needs row newly cuttable, which would lose the row with its original (signpost 1a).
- Q2: a future-dated Closed or Handed off line is ended for status and releases reports like any end; only prune waits on the date.
- Q5: the held owner line reads `held chart <repo>/<slug> <age>`, the age taken from CHART.md's modification time like other chart owners.
- Indented list lines under a field stay live bullets, as today.
