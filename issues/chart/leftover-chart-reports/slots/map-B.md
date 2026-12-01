# Territory map, slot B: leftover-chart-reports

## Facts the forks rest on

- T1. `pullRepo` in `src/pull.ts` mirrors only open issues and deletes the seed of any issue that closed. A closed report can never be imported again, so a close needs no chart record to stay closed.
- T2. `closeSources` runs only at land (`src/phase.ts`) and only for a leaf's `sources`. `closeCommand` is the one other close. Both write the comment `delivered by <text>` (`closeSource`).
- T3. `lastStage` in `src/status.ts` already reads the chart markers, and `chartFolders` already lists chart folders. `sources` is a parsed field of leaf state (`src/state.ts`). No code reads INTAKE.md provenance.
- T4. The skip counts three owners: open leaf `sources`, closed leaf `sources` and any chart intake (`SKILL.md` `## Open`, import paragraph). Two of the three are not owners. An ended chart does no more work, and a closed leaf does no more work either.
- T5. `## Drain` already picks up an open chart with no marker ("the open chart not waiting whose CHART.md was first committed earliest"). So an open chart is a real owner, and an ended one is not.
- T6. Framework holds a chart named `report-owner-sweep` (no marker) whose destination is this same problem solved by hand for nine reports. The by-hand sweep has already been tried once and the stock grew back to 19.
- T7. Framework records a deliberate rule-out in prose and keeps the report open: `emdash-static-parity/CHART.md` says #893 "Stays open on GitHub", and `satellite-live-edge/CHART.md` puts #855 under Off route.

## Forks

- F1. What counts as owned? F1a (pick) a report is owned only by work that will still act on it: an open or parked leaf carrying it in `sources`, or a chart with no end marker holding it in `## Provenance`. Everything else that is still open on GitHub is unowned. F1b keep ended charts as owners and add a per-report outcome record that the command parses. F1b adds a record format, a parser and a handoff gate, and every old chart lacks the record. F1a needs none of these because of T1.
- F2. What replaces the skip? F2a (pick) the door imports and skips from the command's printout: owned reports are skipped, unowned ones are import candidates with the name of the chart that last held them. The by-hand comparison in `shapes.md` (the paragraph after the INTAKE shape) goes. F2b keep the text comparison and narrow its words. F2b leaves the same rule in text and in code.
- F3. What does "next door open" mean? F3a (pick) the next open in the repo whose seeds hold the report, where the opening map always shows every unowned report, whether or not this open imports seeds. Import stays under today's condition (no operator note, or the note asks). F3b the door must chart every unowned report at each open. F3b turns one operator note into a 19-report drain on the first open after landing.
- F4. A report whose leaves all sit in `issues/closed/` but is open on GitHub: delivered, or reopened? Today the skip hides it forever either way (T4). F4a (pick) the command prints it as its own state, "landed, still open", and the close is proven only when GitHub does not report it as reopened. `closeSource` already runs `gh issue view --json state`. Adding `stateReason` to that read would tell the two apart, if `gh` returns `REOPENED` there, which the plan must confirm with a read-only call. F4b always close. F4b closes a report the reporter reopened, again at every door open. F4c always ask.
- F5. Which closes are "proven" under 3a? F5a (pick) one rule only: F4a's landed and not reopened. Delivered without a leaf, already fixed on main, duplicate and ruled out are judgment. They close inside the handoff review of the chart that found them, where the operator already approves, or the door asks at open. F5b add chart markers such as `Delivered <id>` so the door can close them alone. F5b is F1b again.
- F6. Does a deliberate rule-out close? The signpost says every resolved report closes. T7 shows charts that rule a report out and keep it open. F6a (pick) a rule-out the operator approves closes at the handoff review with the reason and the chart named, and T1 keeps it out for good. A rule-out that waits on something (a need, a grant, a later chart) stays open and unowned, and shows at each open with its last chart. F6b ruled-out reports stay open with a marker. F6b brings back the open-and-skipped stock under a new name.
- F7. Where does the command live? F7a (pick) a flag on `akrogon status` beside `--charts`, since status already holds the chart reader and the leaf scan (T3). It reads local files only: seeds as the open set, leaf states and chart markers across every registered repo. F7b a new verb. F7c print it from `akrogon pull`. F7c ties a read to a network call and to `--all`.
- F8. Withheld reports (`shapes.md`, completion-owner paragraph; #650 is the live case). F8a (pick) no special state. A withheld report in an ended chart prints as unowned with its chart, the door reads that chart's `## Pending steps`, does the step when its precondition holds and closes. F8b the command parses `## Pending steps` into a fourth owner kind. That section is prose, so F8b needs a new fixed line shape.
- F9. The close comment. `closeSource` always writes `delivered by <text>` and closes as completed. For a duplicate or a rule-out that sentence is false. F9a (pick) `akrogon close` writes the `--by` text as the whole comment and land keeps its own `delivered by <slug>`. F9b add a `--reason` flag mapped to GitHub's close reasons. F9c leave it. Changing the text changes what the `commentExists` check in `closeSource` compares, for new closes only.
- F10. What does the handoff check? F10a (pick) the handoff review shows the command's lines for this chart's reports, and the `Handed off` answer the door gives the operator is that printout. No refusal is added, since "next door open" is a valid owner under 4a. F10b refuse the marker while any report is unowned. F10b contradicts 4a.

## Pitfalls and what removes each

- P1. Provenance parsing reads a report body. Mirrored reports are copied verbatim under `## Source` and can contain `- GitHub:` lines. Removed by reading only the `## Provenance` section. 69 of 393 framework intakes hold no GitHub line, which must read as "no reports", not as an error.
- P2. Stale seeds make closed reports look unowned. Removed by the existing rule that a failed refresh blocks the drain (`SKILL.md` `## Open`), and by the door running the command only after its pull.
- P3. A chart left open with nobody working on it owns its reports for good, which is the same leak moved (framework has 3 such charts). Removed by printing the owning chart and its age on each owned line, which `chartRow` already computes, and by T5.
- P4. The first open after landing shows 19 unowned reports in framework. Removed by F3a: shown, not force-charted.
- P5. A report held by an open chart in another registered repo. Removed by scanning charts in every registered repo, as the leaf scan must (6a).
- P6. Under autopilot the judgment closes are recorded only, so those reports stay unowned and show again. That is correct under 3a and needs no extra rule.
- P7. Direct-route limit: no done-criterion may need a live GitHub call. The command is local. Any `closeSource` change is proven through whatever stand-in for `gh` the existing land tests use, or the leaf loses the direct route.

## Practitioner questions

- Q1. Does the printout list every seed, or only the unowned and "landed, still open" ones? I would print only those two groups plus a count of owned.
- Q2. Is a parked leaf an owner? I say yes. It still holds the work.
- Q3. A report in two open charts: which one prints? Both, as the conflict that `shapes.md` (intake-outcome paragraph) already tells the door to show.
- Q4. Legacy `issues/open/<slug>.md` paths stay out. They are not GitHub reports.

## Dead text after F1a, F2a, F5a

- `SKILL.md` `## Open`: "or any chart intake" in the import paragraph, and the sentence offering `akrogon close` for each skipped identity at open.
- `shapes.md`: "and GitHub provenance entries in all chart intakes, including handed-off charts", "A handed-off chart remains part of duplicate detection" (markers paragraph), and "or another chart intake" in the intake-outcome paragraph, which narrows to an open chart.
- `assets/autopilot.md`: "open-time close offers for skipped identities" in the recorded-only line.
- The comparison of closed leaf `sources` as a skip reason, replaced by F4a.
