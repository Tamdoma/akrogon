# Signposts brief, slot C

You are slot C, a consultant to chart door A (t1xr) in the akrogon repo, /home/ivan/Work/infra/akrogon. Your context from earlier framework charts does not apply here: this is a new chart.

## Task

A is about to ask the operator the session's signposts: four to seven questions that steer every later pick in this chart (ranked priorities, hard limits, what is in and out of this session). Read the intake and A's draft questions below, then return the angles A missed: a question that would change several later picks and that evidence cannot settle, a wrong recommendation with your reason, or a draft question that is really a single fork and should not be a signpost. Do not answer the questions for the operator, and do not map the whole chart yet.

## Intake

/home/ivan/Work/infra/akrogon/issues/chart/leftover-chart-reports/INTAKE.md (read all of it).

## A's draft signposts (proposed answers from issues/chart/seat-shell-tests/forks/signposts.md)

1. What wins when picks trade off? 1a (recommended) less skill text and fewer moving parts first, then cost per door open, then breadth. 1b breadth first.
2. Remove the cause or add a sweep? 2a (recommended) fix the rule that causes it (the skip on chart intake) and delete text that only works around it, including A's interim "unowned intake" sentence if it becomes dead. 2b keep the skip and add a sweep that finds leftovers.
3. How far does the fix reach? 3a (recommended) every way a report can end with no owner after a chart: the skip rule, the close rule and what Handed off promises about each intake identity. 3b the skip rule only.
4. What happens to the 19 framework issues this session? 4a (recommended) nothing special: the fixed rule brings them back at the next framework door open. 4b chart them in this session after the fix lands.
5. Hard limit on outside changes during this chart? 5a (recommended) no GitHub closes, comments or edits until the fix lands. 5b closes allowed during charting.

Needs sheet draft: none (no keys, accounts, live changes or paid leaf runs; slot D is a consultant seat).

## Reading rule

Read process text by named section for the step you are answering: locate the section before reading it, batch independent reads, bound output to those sections, and read content you already hold at most once. Content that changed, was lost to compaction or is the subject of the work stays readable in full; the chart-issues skill under /home/ivan/Work/infra/akrogon/skills/chart-issues/ is the subject here. Name sections, never line ranges.

## Return

Write your answer to /home/ivan/Work/infra/akrogon/issues/chart/leftover-chart-reports/slots/signposts-C.md, at most 40 lines: each missed angle or objection with its evidence (path and section, or source and date). Then run:

hc send t1xr "done C: /home/ivan/Work/infra/akrogon/issues/chart/leftover-chart-reports/slots/signposts-C.md"
