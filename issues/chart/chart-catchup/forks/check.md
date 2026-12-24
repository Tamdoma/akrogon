# What is the check, and when does it run?

## Question

### 1 · What does it read?

Research: better-than-training · framework repo measured 2026-12-17: 382 charts, 2.9 MB of CHART.md, 144 to 152 KB of Destinations, 11 KB for charts ended since 2026-12-05 · a full read is not usable · bounded the read by the check's starting point.

- a: this chart in full, other charts by goal and waits, lingering handed-off work, work landed since the starting point.
- b: the goal of every chart ever. Cost: about 150 KB a run in framework.

### 2 · What proves a chart is not needed?

Research: better-than-training · skills/chart-issues/SKILL.md `## Open`, the false-premise close, 2026-12-17 · "a commit never proves it alone" · reused that bar.

- a: every owed outcome, fork and step accounted for. Cost: one loose part keeps a chart open.
- b: one strong sign, such as a commit that claims the fix. Cost: closes living work.

### 3 · Where does it live, and how does charting know nothing new landed?

Research: better-than-training · skills/AREA.md, lesson-rule.md and its links, 2026-12-17 · shared text is one file at the `skills/` root with a link in each skill folder · no new pattern needed.

- a: that pattern, plus one line in CHART.md with the commit the chart was last checked against.
- b: nothing stored, reuse inside one conversation. Cost: every new conversation pays a full check.
- c: take the last work span as the starting point. Cost: work landing inside a span is missed.

### Carries

signposts 2, 4a, 5a. Operator: "go away for a day, a few days, or so".

## Findings

slots/merged/map.md F3, F4, F5, X1 and `## After rebuttals`. Live cases: slots/merged/signposts-research.md. Standing dissent from map-rebuttal q8: read every Destination, count `issues/config.yaml` changes as landed work, leave ended wait lines as they are.

## Charting proofs

- 2026-12-17: `git log --oneline 581b400a..origin/main -- . ':!issues'` in akrogon printed nothing at the same head. `git log --oneline --since=2026-12-16 origin/main -- . ':!issues'` in framework printed 15 lines. Identity: local user, read only. Limits: shows the exclusion works, not that the read that follows is right.

## Taken

A's pick, 2026-12-17: 1a, 2a, 3a.

1. One shared file `skills/chart-check.md`, linked into `skills/revisit-issues/` and `skills/chart-issues/`. It stays short, uses no consultants, asks no fork question and does no new research.
2. It fetches first and reads:
   - the chart's CHART.md without old Mode record lines, its INTAKE.md and its fork files, not its consultant returns
   - of every other open chart in the repo: Destination, Forks taken, `## Waiting steps` and the older `## Pending steps`
   - of charts that ended since the starting point: Destination and what they handed off
   - unfinished handed-off work: open, failed and parked leaves and owed steps
   - work landed on the fetched default branch since the starting point that touches what the chart's goal and decisions name, and new callers of it
   - a repo a wait or a handoff of this chart names, for that point only
3. Other charts are compared by goal, never by name or file list.
4. Every wait, blocker and open-fork line is checked at its source before it is repeated.
5. The answer is one of, in plain words: still good, good but a decision broke, not needed any more, never started. Anything that could not be checked is named.
6. Not needed any more takes proof for every wanted outcome, open fork and owed step: true in the code on the fetched default branch with what delivered it, or gone, or for an owed step one of the four grounds in shapes.md (done, moot, superseded, withdrawn). Age, a title or a commit alone proves nothing. Doubt means still good.
7. Another open chart or leaf that covers the same goal is overlap, not done. The report may propose closing, naming that owner and that it is not finished.
8. A decision is broken only when it cannot be built as written or building it now does harm. A nicer way is not a break.
9. Starting point: one line `Checked: <time> <repo>@<sha>` in CHART.md under `Route:`, one `<repo>@<sha>` per repo the chart's work lands in. The sha is the remote head fetched when the map or check began. Charting writes it after the opening map and after each complete check. An incomplete check does not move it. A chart without the line starts from its newest dated answer or intake source, never file time or a mode line.
10. When nothing outside `issues/` landed since that sha, only the landed-code read is skipped.
11. Charting runs the check before its next question or paid step when it enters a chart folder that already existed (`pending map` charts included), after compaction, and when the operator's message comes on a later day than the chart's last turn. A check that finds nothing is not reported beyond one line.
12. When a wait ends, its `- wait:` line under `## Autopilot` is replaced by what ended it.

Rejected: 1b costs more than it finds. 2b closes living work. 3b and 3c miss work or pay twice. Standing values: simplicity, speed.

Corrections after leaf review, A, 2026-12-17, binding over the lines above:

13. The read includes the records the chart's Destination or intake points to. One that is missing is named as not checked.
14. Starting point without the line: a chart with a map starts from its newest dated fork answer, a chart without one from its oldest intake source. A message that only switches the mode or hands the chart over never counts.
15. A chart without a map takes its wanted outcomes from its intake and the records that points to. "Not needed any more" is judged before "never started".
16. Broken, replacing 8: the decision cannot be built or proven as written, or clashes with another taken decision. Only this reopens it. Real harm from a decision that can still be built is a finding: reported, recorded under that fork's `## Findings`, no new fork. On an operator's answer it is shown once as keep or change and silence keeps it. The agent weighs its own pick again when charting goes on.
17. Without a `Route:` line yet, the `Checked:` line stands last under `## Destination`.
18. When a close waits for the operator, the proof for each outcome is kept with the `- wait:` line, so a later check that skips the landed-code read still has it.
