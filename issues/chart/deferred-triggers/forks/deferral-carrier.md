# Deferral carrier

## Question

Charts promise later work ("after X lands", "after 15 leaves", "a later chart decides") and nothing reads the promise once the chart ends. This round settles what counts as a promise, where it is written, what reads it, how it leaves, and what happens to the promises already sitting in akrogon's charts.

### 1 · When is a line "work owed later" rather than "work we chose not to do"?

Off route today mixes both. Example: solo-leaf-implement's "delete the worker path in a later chart after 15 inline leaves" was a decision the operator took (signpost 4a there); host-test-load's "herdr per-tab restore opt-out: possible later chart" was only an idea.

- **1a** Owed = someone agreed to act or observe later: a fork's Taken or the operator's words say so. Everything else is an exclusion; an exclusion may say what evidence would reopen it, and nothing watches that.
- **1b** Owed = any line naming a future event (a landing, a count, a date). Cost: ideas become chores.

### 2 · Where is owed work written?

Same-repo code that needs another leaf first already works as a leaf with `blocked-by` (`src/next.ts` wakes it on merge). Everything else (an edit under `issues/`, host config, a reading or count, a deploy wait, another repo's step, "open a door on question Q") has no read home today. `## Pending steps` exists, but ~40 akrogon and ~80 other-repo charts hold done history in it as free text.

- **2a** Code waiting on a leaf: a leaf with `blocked-by`. All else: a new section `## Waiting steps`, waiting items only, each with owner, origin (fork or operator words), action, due check (how the door tells it has fired, a command or read) and done check. It replaces `## Pending steps` in the template; old Pending steps sections stay as unread history. Off route holds exclusions only.
- **2b** Same, but keep the `## Pending steps` name. Cost: every legacy section reads as waiting, about 120 charts, and 6a forbids cleaning other repos.

### 3 · What reads a waiting step?

- **3a** One shared read of `## Waiting steps` used by plain `akrogon status` (one line per repo naming charts with waiting steps, no counts, chart rows and JSON unchanged) and by `akrogon prune` (a chart with waiting steps is not cut). SKILL.md `## Open` runs each step's due check and shows due steps as intake candidates, apart from not-yet-due ones.
- **3b** Skill only: the door reads the sections at Open. Cost: prune still deletes waiting charts after 60 days, and nothing outside a door sees them.

### 4 · How does a step leave, and who sees drops?

- **4a** Done or dropped steps are deleted from `## Waiting steps`. Under autopilot the completion goes on the existing `main step:` line and a drop on a `dropped:` line plus the pass-end line; with the operator at the door, the operator sees it in the round. A may drop only on a recorded fact: delivered, superseded, or the trigger can no longer fire.
- **4b** Keep a `## Done steps` section. Cost: a second new section where `main step:` already exists.

### 5 · What happens to akrogon's existing promises?

21 Off route lines name a future trigger and about 40 charts hold Pending steps text. Some already fired unread (#201; fix-loop.py still in framework; lesson-guards' recurrence reading never ran). Prune can cut charts ended before about 2026-10-13 at its next run.

- **5a** Door step on main this pass, by judgment per chart: each item a Taken or operator words still want becomes a waiting step; items whose chart prune could cut before the reader ships move to this chart's `## Waiting steps` with origin and a dated pointer left behind; delivered items are noted done; loose ideas stay where they are. Other repos untouched (6a).
- **5b** Only fix the rule; old promises stay as they are. Cost: #201-type promises already in the charts stay unread.

### Carries

- Signposts (forks/signposts.md Taken): 4a remove the practice before adding a tracker, a tracker only if the three carriers cannot carry a case; 5a free proofs at charting; 6a no edits in other repos.
- Operator: GitHub issues hold only actual issues.
- Leaf branches carry code only; chart-record edits are door steps on main.
- The withheld-source closure rule (issues/chart/main-step-carrier/forks/waiting-edit.md Taken) stays: a waiting step never replaces it.
- Map: slots/merged/map.md, with its rebuttal section.

## Findings

Map batch slots/merged/map.md (returns a5, b4, h2; rebuttals i3, w0). Notes batch slots/merged/deferral-carrier-notes-1.md (notes d5, i6; rebuttals p6, q3; final-shape check f2, o1).

Charting proofs (free reads, 2026-12-12, identity: the door's own shell):
- `akrogon prune akrogon` (dry run, release 92d8b127): 45 akrogon charts would be deleted whole today, among them lesson-guards, merge-covers, realistic-fix-bar, leaf-speed-era charts. Limits: dry run only, nothing applied.
- `grep -rn "Off route\|Pending steps" src/` (HEAD 92d8b127): no src file reads either section. `src/status.ts` `section`: keeps `^\s*[-*]\s*\S` bullets and drops ones starting `none`/`nothing` (run on a sample by f2). `chartFolders` returns only issues/chart when issues/chart/CHART.md exists.
- `bun probe.ts` (verbatim copy of `src/status.ts` `section` at 92d8b127 on six samples, scratch removed): `- Owner:` bullet 1; `- none` 0; empty 0; prose 0; numbered `1.` 0; same text only under `## Pending steps` 0. Limits: the helper's current rule only.
- Old owed steps fact check (Explore agent, read-only, 2026-12-12): see `## Sweep` in this file's Taken.

Remaining dissent: none standing; every point raised was carried or dropped on a ground recorded in the merged file.

## Taken

A's pick under Full autopilot, 2026-12-12: 1a 2a 3a 4b 5a, final shape slots/deferral-carrier-final-shape-1.md as corrected by slots/merged/deferral-carrier-notes-1.md `## Final-shape check`. Decided by signpost 4a (remove the practice; a tracker only where the three carriers cannot carry a case: #201's unsourced count trigger is that case, so one reader of the existing record is added) and the standing values function over form and removing over adding.

1. Owed work is later work a fork's Taken or the operator's words commit someone to act on or observe; the test is the agreed action or observation, never the trigger's likelihood. Everything else is an exclusion, which may name unwatched reopen evidence. Off route holds exclusions only. Rejected 1b: sorts by wording and turns about 17 reopen notes into chores.
2. Same-repo code consuming another leaf's merged output is a leaf with `blocked-by`. Everything else owed is one bullet under a new CHART.md section `## Waiting steps`, opening `- Owner:` and naming origin (fork path or operator words), action, a free read-only due check and a done check; counts carry baseline, population and evidence source. No owner, no step: the fork goes back. `## Waiting steps` replaces `## Pending steps` in the template; changed with it: shapes.md `## Chart records` (adds `## Done steps`, a `- dropped:` pointer line under `## Autopilot`, the `main step:` wording excluding Waiting-step completions, and deletes the `pending step:` line), shapes.md `## Preflight and validation`, SKILL.md `## Handoff`, SKILL.md `## Take` cut rule ("an Off route entry" only for a cut part no longer wanted), docs/guide/04-a-charting-session.md, docs/guide/08-hand-off.md. A waiting step never waives prerequisites, approvals or required proofs, and never replaces the withheld-source closure rule. The `## Open` import still reads a legacy `## Pending steps` section for a chart a no-owner report line names. Rejected 2b: legacy text listed and never pruned, uncleanable under 6a.
3. One shared src read of `## Waiting steps` through `section` (absent, empty and `none`/`nothing` bullets mean nothing waits), covering the root issues/chart/CHART.md and every issues/chart/<slug>/CHART.md. Plain `akrogon status` prints one line per repo naming charts with waiting steps (no counts; chart rows and JSON unchanged); `akrogon prune` does not cut a chart with waiting steps. At every door Open (note-only and autopilot included, independent of import) the door runs each due check and shows due steps first, then not-yet-due, then failed or unrunnable checks with owner and missing evidence; a due check is a read, never authority: under autopilot a step outside the handed list is named in the terminal, not done. Rejected 3b: prune deletes the step before a later Open.
4. A step leaves when done, moot (its target no longer exists or already holds the result, with the observed fact's path or command), superseded (record path) or withdrawn (operator words): the door deletes it from `## Waiting steps` and writes one dated line under `## Done steps`, the one record; a trigger that can no longer fire is not a drop ground by itself. Before repeating an action the door rechecks the target. Under autopilot each drop is also named in the pass-end line, and `- dropped:` under `## Autopilot` points at its Done steps line. The handoff review lists each waiting step the chart writes and each drop. Rejected 4a: no record outside autopilot (14 of 40 substantive sections have no `## Autopilot`).
5. akrogon's existing owed lines: one door step on main this pass, by judgment per chart, other repos untouched (6a). Every unsettled item a Taken or operator words still want moves into this chart's `## Waiting steps` with its origin, decision and baseline text, leaving a dated pointer at the origin; delivered items are recorded done, not acted on; loose ideas stay; cancelled work (#198) is not revived. Stated limit: until the release carrying the reader is active, prune can cut this chart no earlier than 2027-02-10. Rejected 5b: leaves #201-type promises unread.

Drawing kept with the pick:

```
2a/3a  fork Taken ─► - Owner: ... (## Waiting steps)
                     │
       akrogon status ─► "waiting steps: <charts>"
       akrogon prune  ─► chart kept
       door Open      ─► due check ─► due │ not yet │ unknown
                     │
       done/moot/superseded/withdrawn ─► ## Done steps line
```

Binding avoidance mechanisms (carried into the leaf): the reader reads a heading legacy charts lack; one bullet per step; one shared function for status and prune; the due check is a read only; drops need a recorded ground.

Correction 2026-12-12, A at leaf review (slots/merged/leaf-review-1.md), narrowing the pick, no option changed:
- Item 3 scope: plain `akrogon status` names waiting charts for every registered repo; at a door Open the door runs the due checks of its own registered repo's charts, ended or open. Under autopilot a step in a chart outside the handed list is named in the terminal, not done; an operator-owned due step is named to the operator. The status line prints only in plain status, not in `--charts` or `--json`.
- Item 3 prune: a chart holding a waiting step is left untouched, like an un-ended chart: no whole cut and no direct-capture trim. The root `issues/chart/CHART.md` is never cut, as today.
- Item 3 import: the `## Open` no-owner import reads the chart's `## Waiting steps` and, for legacy charts, `## Pending steps`, plus wait lines.
- Item 4 form: each `## Done steps` entry is one `- <date> <ground>: ...` bullet (done, moot, superseded or withdrawn) carrying origin and the proof, observed fact, superseding record path or operator words, so no line parses as a chart marker.
