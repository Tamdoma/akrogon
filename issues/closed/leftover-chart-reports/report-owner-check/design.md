# Design: report-owner-check

## Binding decisions, verbatim

### Signposts (issues/chart/leftover-chart-reports/forks/signposts.md)

Operator, 2026-12-01, verbatim: "1a | 2 - what finished reports? | 3a | 4a | 5a | 6a | 7a", then for question 2: "When you say closing, that means closing it on GitHub, right? In fact, all of the issues should be closed and never deleted. Challenge me."

1. 1a, 2. 2a (close on GitHub, never delete), 3. 3a, 4. 4a, 5. 5a, 6. 6a, 7. 7a.

Correction 2026-12-01, operator verbatim: "No, I meant, the resolved issues should always close, and never be deleted on Github. If that's not the case now, we need to make it like that."

Meaning: 1a less code and fewer moving parts first, then cost per door open, then breadth; 2a every resolved report closes on GitHub with a comment naming what resolved it, never deleted; 3a the door closes on its own only on a proven rule, lists each close, asks about judgment; 4a every report has one next owner at handoff (a leaf, a close, or the next door open); 5a a small akrogon command decides ownership from leaf sources and chart markers and the door reads the printout; 6a every registered repo, backlog picked up by the first door open after landing, no migration; 7a no GitHub closes before landing.

### Report owner (issues/chart/leftover-chart-reports/forks/report-owner.md)

Operator, 2026-12-01, verbatim: "1a | 2a | 3a | 4a | 5a | 6a"

1a derived owner; 2a `akrogon status --reports [--chart <slug>]`, local read, the door closes "fixed, still open" lines from the printout and lists each, skipping reports the reporter reopened, and a close removes its local seed; 3a decisions not to fix, already fixed and duplicates close with the reason in that chart's handoff review, recorded only under autopilot; 4a no waiting format, the next door reads the last chart's waiting steps before importing; 5a `--by` text is the whole close comment, land keeps `delivered by <leaf>`; 6a after leaf writes and before `Handed off`, the check runs for the chart as ended and its lines are recorded, no refusal. Rejected: 1b written per-report record, 2b new verb, 2c pull closing, 3b reports back every open, 4b fixed waiting line, 5b `--reason`, 6b refusal. Held dissent: C on 2, 4, 5 and 6.

Correction 2026-12-01, operator verbatim, answering whether the door closes judgment reports under autopilot: "Yes, consult with consultants. We need a pipeline that removes the human from the loop as much as possible. But at the same time, it needs to be elegant and clear without cramming on more unnecessary code. If anything, we should remove redundant code." Binding: the report lifecycle keeps a person out of every step an agent can take with a reversible action; redundant code and text go.

Correction 2026-12-01, operator verbatim: "go", approving slots/human-loop-final-shape.md. Binding: judgment closes (decided not to fix, already fixed, duplicate) are the door's in every mode with the reason as the close comment, A's under autopilot; this replaces 3a's "asks about anything needing judgment" for closes. Detail in forks/report-owner.md, last correction.

Correction 2026-12-01, operator verbatim: "go", approving slots/human-loop-final-shape.md (after "Yes, consult with consultants. We need a pipeline that removes the human from the loop as much as possible. But at the same time, it needs to be elegant and clear without cramming on more unnecessary code. If anything, we should remove redundant code."). Binding: judgment closes (decided not to fix, already fixed, duplicate) are the door's in every mode with the reason as the close comment, A's under autopilot, listed under `## Autopilot` `- closed:`; no needs-sheet close rows; no "fixed, still open" or "reopened" state, no open-time close, no `state_reason` in pull; no `--chart`: after the end marker the door runs plain `akrogon status --reports` and records the lines this chart leaves behind as `- ` items under CHART.md `## Left open`; a no-owner line names every ended chart and closed leaf listing the report; `closeSource` removes the matching seed, a missing seed is normal; redundant skill text per the final shape item 8 goes.

Final shape: issues/chart/leftover-chart-reports/slots/human-loop-final-shape.md (items and the adopted check section are binding).

### Standing design

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md. Interpretation: every owner state has one right answer from files, so the command decides it and tests prove it at the CLI boundary on temporary fixture repos with the existing `gh` stub in tests/helpers.ts. Whether a report is resolved, not worth fixing or a duplicate is a judgment: the door (A under autopilot) makes it and records the reason in the close comment; no script decides it. No machinery; reuse the existing status scan, chart reader and close path.

## Leaf architecture

Owned surfaces:
- `src/status.ts`: a `--reports` view beside `--charts`, reusing `chartFolders` and `lastStage`, reading leaf inventories (open, parked, closed), CHART.md last marker and INTAKE.md `## Provenance` across `readGlobal().repos`, and the current repo's seeds. Open for the plan: use the leaf inventory, not the full `scanRepo` (logs, timings, readiness are not needed).
- `src/akrogon.ts` and `src/usage.ts` (`VERB_OPTIONS` status flags): `--reports` parsing, rejecting combinations the way `--charts` does (B,C).
- `docs/reference/commands.md` (`akrogon status` and `akrogon close` rows) and `tests/command-reference.test.ts` (`contracts.status`) (B,C).
- `src/pull.ts`: `closeCommand` posts `--by` text whole and prints `closed <id> with <text>` (C); `closeSource` removes the current repo's seed whose `Source:` line names the report after a close or when GitHub already reports it closed; missing seed is normal. The `commentExists` retry compares the new comment text.
- `skills/chart-issues/SKILL.md` `## Open` (import skip, close paragraph, needs sheet), `## Handoff` (judgment closes, `## Left open` record after the end marker), `## Direct route` (the record after `Closed` or `Held`) (C), and autopilot.md's pass-end line (judgment closes listed) (B,C); `assets/shapes.md` `## Chart records` (CHART.md template gains `## Left open`, `## Autopilot` gains `- closed:` and loses "close offer", intake comparison sentence, markers paragraph) and the completion-owner (`--by` is the whole comment, the one copy of the withheld rule) and intake-outcome paragraphs (conflict only with an open or parked leaf or another open chart); `assets/autopilot.md` recorded-only line.
- Tests: the existing status, pull and close test files (`tests/close.test.ts` asserts the close stdout) (C), and the land tests that exercise `closeSource` (`tests/direct-land.test.ts`, `tests/phase.test.ts`) (B).

State and consumers:
- `akrogon close` comment text: consumers are chart records holding old `--by` commands; their comment now reads as that text.
- Seeds removed on close: consumer is the door's printout in the same pass; `pullRepo` rewrites seeds on the next pull anyway.
- `lastStage` reads any line starting with a marker word: `## Left open` lines are `- ` items, so they never read as a marker.
- Open for the plan: `status --json` stays unchanged.

Exclusions: no GitHub writes in tests; no deletion path; GitHub close reasons ("not planned") not used; legacy `issues/open/<slug>.md` paths not tracked; no reopened tracking; the 19 framework reports are not touched by this leaf (signposts 6a, 7a).
