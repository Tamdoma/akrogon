# Intake: chart-markers-revisit

## Scope

Destination repo: akrogon (Tamdoma/akrogon). Three reports, consolidated into one chart at the operator's request, each a candidate parallel leaf: #218 (status counts an empty `## Taken` as answered), #219 (status and prune disagree on a `Closed ...` line with trailing text), #220 (revisit-issues gives one-line summaries of owed operator steps on ended charts, carrying a taken seed decision). Split into leaves is decided after the map.

## Provenance

- GitHub: Tamdoma/akrogon#218
- GitHub: Tamdoma/akrogon#219
- GitHub: Tamdoma/akrogon#220
- Operator: chart-issues door 2026-12-19T08:41Z, t65r

## Source: operator 2026-12-19 t65r

3 issues pulled. Consolidate them and chart them out. Consultant slot B: Claude Fable 5.2 medium effort. Consultant slot C: Pi Astra 6.3 high effort. Semi autopilot mode.

## Source: Tamdoma/akrogon#218

# akrogon status --charts counts a fork with an empty "## Taken" as answered when another heading follows it

Source: Tamdoma/akrogon#218
URL: https://github.com/Tamdoma/akrogon/issues/218

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

A fork file whose `## Taken` section is empty, followed by another heading such as `## Needs`, is counted as answered in the TAKEN column. Seen on 2026-12-17 on a chart whose only fork was an unanswered signposts file: the list showed `1/1`. Removing the empty `## Taken` heading changed it to `0/1`.

## Location

`akrogon status --charts`, `src/status.ts`, function `chartRow`.

## Reproduction

In a registered repo, create `issues/chart/x/CHART.md` and `issues/chart/x/forks/signposts.md` holding `## Question`, an empty `## Taken`, then `## Needs` with one line. Run `akrogon status --charts`. It prints `1/1`. Reproduced at 581b400a.

## Expected behavior

A fork with nothing under `## Taken` counts as open.

## Urgency

Low. A chart waiting for an answer can look fully answered. Workaround: leave the heading out until there is an answer.

## Suspected cause

Suspected: the pattern `/^## Taken\s*\n\s*\S/m` lets `\s*` run across blank lines, so the next heading's `#` counts as content.
Whose view: agent.
Files read: src/status.ts (`chartRow`, `chartRows`).
Not inspected or would disprove: other readers of `## Taken`.
Related reports: none found (Tamdoma/akrogon, "chartRow taken" and "status charts marker", all states, limit 8; the filing account's reports since 2026-12-15).

## Source: Tamdoma/akrogon#219

# A chart line like "Closed at intake <date>: reason" shows as closed in akrogon status but akrogon prune never treats the chart as ended

Source: Tamdoma/akrogon#219
URL: https://github.com/Tamdoma/akrogon/issues/219

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

`akrogon status --charts` lists a chart as `closed` when a line of its CHART.md starts with `Closed` and has other text after it. `akrogon prune` does not count the same line as an end marker, so the chart is never cut. Seen on 2026-12-17 in a registered repo: a chart whose only end line reads `Closed at intake 2026-09-18: no leaf ...` shows as closed, and the prune dry run does not list it although the date is 90 days old.

## Location

`src/status.ts` function `lastStage`, and `src/prune.ts` function `chartEnd`.

## Reproduction

Create `issues/chart/y/CHART.md` with the line `Closed at intake 2026-09-18: no leaf.` and no other end marker. `akrogon status --charts` prints `closed`. `akrogon prune <repo>` does not name the chart. Reproduced at 581b400a.

## Expected behavior

Both commands agree on whether a chart has ended.

## Urgency

Low. Records are kept too long, nothing is lost. `akrogon status --reports` uses the same reader as the list, so such a chart also stops owning its reports.

## Suspected cause

Suspected: `lastStage` matches any line starting with the marker word, while `chartEnd` matches only a line holding the marker and an optional date.
Whose view: agent.
Files read: src/status.ts (`lastStage`, `chartRow`, `reportHolders`), src/prune.ts (`chartEnd`, `chartCuts`).
Not inspected or would disprove: whether the looser reading was chosen on purpose for old charts.
Related reports: Tamdoma/akrogon#15, closed, about held or closed charts shown as charting. Searched Tamdoma/akrogon, "chartRow taken" and "status charts marker", all states, limit 8.

## Source: Tamdoma/akrogon#220

# revisit-issues on an ended chart prints only one-line summaries of the operator steps it still owes, not the full questions with context

Source: Tamdoma/akrogon#220
URL: https://github.com/Tamdoma/akrogon/issues/220

Origin repo: withheld (private consumer repository)

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-19)

- Every `revisit-issues` run gives the operator every unanswered question and owed operator step in full, in `elid` style, with the context needed to make a good decision, as the chart-issues round does. One-line summaries are not enough.
- This holds for ended charts too, not only for an unfinished chart's current fork.

Operator's words: "give me the full questions and answers that haven't been answered. This is what you should always give to me when I'm running the skill (revisit-issues). You only gave me the summaries, which is not what the skill should do. It needs to provide the full context in elid mode so I can make a great decision, just like what the chart-issues skill does it."

## Observation

On a repo whose charts had all ended (handed off, every leaf merged), `/revisit-issues` reported under "What is left" four one-line items: an unseen workflow trigger question, a list of names to supply, approval for a live test, and approval to deploy. It gave no background, options, consequences or recommendation for any of them. It also left out a need the operator remembered: a login the operator had to obtain before the live test, recorded only as a needs-sheet row ("pending; the operator will do it, login access coming"), not under the chart's `## Pending steps`. Another prerequisite of the deploy step, an unset launch-date value, was not named either.

## Location

`skills/revisit-issues/SKILL.md` (`## The check and the report`, the ended-chart paragraph) and `skills/revisit-issues/chart-check.md`. Seen with akrogon release e4a87d1e. Source read at be3511e6.

## Reproduction

1. Hand off all charts in a repo, leaving operator-only steps under `## Pending steps` and pending rows in the signposts `## Needs` section.
2. Let every leaf merge.
3. Run `/revisit-issues`.

Seen once.

## Expected behavior

See the operator decision. Each owed step and pending needs row is printed as a full question in the chart-issues round shape, with what landed worked in.

## Urgency

The operator returns after a week away and can't decide from the report. They have to ask again for each item, and a need they remember (the login) may be missing. No known workaround except asking the agent to expand each item.

## Suspected cause

The skill gives full round text only to "the current fork" of an unfinished chart ("that fork follows the report in full, in the round shape"). An ended chart gets "a shorter report: whether its handed-off work shipped, is running, failed or still owes a step", with no rule on how an owed step is shown, so a one-line mention meets the text. chart-check.md reads owed steps from `akrogon status` and other charts' `## Waiting steps` / `## Pending steps`, but never the signposts `## Needs` rows, so a pending needs row that is not copied into Pending steps is not read at all.
Whose view: both. The operator observed the gap. The agent traced it to the two files.
Files read: skills/revisit-issues/SKILL.md, skills/revisit-issues/chart-check.md (installed release copy, linked from ~/.claude/skills/revisit-issues), skills/chart-issues/assets/questions.md (beginning only).
Not inspected: whether `akrogon status` lists owed steps from ended charts, and the round file's rules for an owed step that is not a fork.
Related reports: none found. Searched Tamdoma/akrogon for "revisit-issues" and "ended chart owed step", all states, limit 8. Tamdoma/akrogon#190 (closed) is the same operator request for signposts rounds (full context per option), not for revisit.

## Agent findings

- 2026-12-19: `akrogon status --reports` shows #218, #219 and #220 owned by no leaf or chart. origin/main and local main both at be3511e6.
- #220's `## Operator decision (Ivan Juras, 2026-12-19)` section counts: author ivanjuras, permission admin, no body edits (`lastEditedAt` null, `totalCount` 0), pull time 2026-12-19T08:41:40.331Z. Taken as forks/revisit-full-questions.md.
