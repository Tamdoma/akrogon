# Design: waiting-steps

## Binding decisions, verbatim

### deferral-carrier (issues/chart/deferred-triggers/forks/deferral-carrier.md `## Taken`, A's pick under Full autopilot, 2026-12-12, with its dated correction)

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

Exclusion for this leaf: item 5 (the sweep of akrogon's existing lines) is a door step on main, done 2026-12-12 (issues/chart/deferred-triggers/CHART.md `## Waiting steps` and `## Done steps`); this leaf edits no file under `issues/`.

### Session signposts (issues/chart/codex-transcript/forks/signposts.md `## Taken`, A's picks under Full autopilot, 2026-12-12)

- 4a, removing over adding, within the operator's "GitHub issues hold only actual issues". Avoids a new record type that also rots. (Option text: "Remove the practice before adding a tracker: a deferral becomes a real leaf (waiting with `blocked-by`), a Pending step with an owner, or it is dropped, and Off route keeps exclusions only. A tracker is added only if this cannot carry a case." Rejected 4b: keep deferrals in Off route and add a status line listing them.)
- 5a, the earlier signpost 5a plus the standing paid grant. Avoids a fix that passes only on a stand-in. (This leaf owes free proofs only: it makes no model or outside call.)
- 6a, nothing in the charts needs a write elsewhere. Avoids writes on client repos' main. (This leaf changes no other repo; other repos' legacy `## Pending steps` text stays unread by the new code by design.)

Signposts 1a, 2a and 3a steer other charts and do not apply here.

### Standing design

Installed path: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. Here: criteria 1 to 3 take the first proof form that holds, a recorded run of the real `akrogon status` and `akrogon prune` on a throwaway repo built with the existing test helpers (tests/status-fixture.ts, tests/prune.test.ts helpers), or a step added to a kept test in tests/status.test.ts or tests/prune.test.ts under the keep rule (the later change that could pass green: a reader keyed on `## Pending steps` again, or prune ignoring waiting steps, losing owed work); no new machinery. Criterion 4 is prose the reviewing seat reads; a literal check that shapes.md's template holds no `## Pending steps` heading and no `pending step:` line is a one-right-answer text check on fixed references and may be quoted as a recorded run. No vanity tests, no hand-copied lists of chart names.

## Held disagreements

- Not a decision, the decision stands. Against: criterion 2's proof. Fact: a review asked that today's `--charts` and `--json` output on a mixed-layout fixture be recorded at charting before handoff (tests/status-json.test.ts builds no such fixture). Consequence claimed: a green run could hide a changed chart list. Raised by chart deferred-triggers, batch leaf-review-1, label j3. State: overruled by A at leaf review on 2026-12-12: criterion 2 now requires the before and after runs on one fixture with the clock fixed, and the leaf's before run on its own base commit is the right baseline; a charting-time recording on today's HEAD could differ from the leaf's base.

## Leaf architecture

Owned surfaces: `src/status.ts`, `src/prune.ts` (or one small shared module both import), their tests, `skills/chart-issues/SKILL.md`, `skills/chart-issues/assets/shapes.md`, `skills/chart-issues/assets/autopilot.md`, `skills/prune-issues/SKILL.md`, `docs/guide/04-a-charting-session.md`, `docs/guide/08-hand-off.md`, `docs/guide/09-lifecycle.md`, `docs/reference/commands.md`. Nothing under `issues/`.

Literal interfaces:
- Section heading `## Waiting steps`; a step is a bullet line matching the rule in `src/status.ts` `section` (`^\s*[-*]\s*\S` and not `^\s*[-*]\s*(none|nothing)\b`, case-insensitive). `section` finds the section by `startsWith(title)` after splitting on `^## `.
- Plain status line: one line per registered repo with at least one such chart, naming the chart folder names (the root layout named as `chart`, as `chartRows` does), printed only in plain status: `statusCommand` prints the repo header and then `continue`s on `--charts`, so the line goes after that branch. Exact wording is the plan's.

State and consumers:
- `src/status.ts` `chartFolders(root)` returns only `issues/chart` when `issues/chart/CHART.md` exists, so a slug chart beside a root CHART.md is invisible to it. The waiting read must cover both layouts. Open for the plan: a new folder walk for the waiting read only, leaving `chartFolders` and `chartRows` as they are (criterion 2).
- `src/prune.ts` `chartCuts` walks only child folders of `issues/chart` (never the root CHART.md) and has two outcomes for an ended chart: past `WINDOW_MS` a whole cut, otherwise a `direct/` capture trim via `directCaptures`. A chart holding a waiting step is skipped before both, like an un-ended chart (criterion 3); adding the condition only to the whole-cut `if` would fall through to the capture trim and is wrong. Un-ended charts are already never cut.
- `src/status.ts` `section` is module-private today; Open for the plan: export it or move it with the new read so status and prune share one definition (one rule, one definition).
- Consumers of plain status output: the watch-issues skill and the operator read it as text; tests/status.test.ts may compare output. Open for the plan: which kept status test gains the step.
- `--charts` output and JSON stay as today (criterion 2). tests/status-json.test.ts does not build a mixed-layout fixture or compare rows, so criterion 2's proof is a recorded run of both commands before and after the change on one fixture with both layouts and a waiting chart, clock fixed.

Exclusions with owners:
- Other registered repos' chart records: untouched (signpost 6a); their legacy sections stay unread history.
- The sweep of akrogon's existing lines: done by the door on main 2026-12-12.
- No GitHub reminder issue per step (operator: issues hold only actual issues).
- The withheld-source closure rule (issues/chart/main-step-carrier/forks/waiting-edit.md) is unchanged.

- The #201 fixture text comes from issues/seeds/206-chart-issues-off-route-holds-deferred.md `## Observation`; the origin chart now holds a dated pointer instead.

Stated limit: the skill text reaches doors only at the next release link; until the release carrying this leaf is active, `akrogon prune` does not protect waiting steps.
