# Brief: noop-close

## What

A session whose only intake is one note, with no counting seed decision, may close that note at Open without consultants when A proves the note's whole premise false. Proof is the destination repo's code at its current default-branch head, inspected after `akrogon pull`, tracing the reported trigger through its callers and other copies of the rule as Drain's trace requires, and showing the reported behaviour cannot occur there. A commit alone never proves it: a commit may be cited only beside that inspected code. The proof, with its paths, lines and the head SHA, goes under INTAKE.md `## Agent findings`.

When it holds:
- no consultant starts, restarts or exchanges, no map, and no signposts round or needs sheet;
- under No autopilot the door shows the proof and asks one question, close or chart (reply key `close` or `chart`); `chart` runs the full process; under autopilot A closes;
- on close, CHART.md ends `Closed <YYYY-MM-DD>` with its usage line and `## Left open` section written as for any end marker;
- a GitHub report among the note's sources stays open and is named in `## Left open`; closing it stays the operator's.

Any doubt, a second note, a part that may still need building, or a counting seed decision means the full process. The autopilot first reply and its signposts record line state "none, closed at Open" for such a session, with the other first-reply duties kept.

## Why

Bench runs-r2 p3q: after quality-patches the lean door charted a no-op note with two consultants and closed it for $6.03; base closed the same note alone in p3 for $1.03, and neither lost a review (issues/chart/autopilot-lean/forks/quality.md, operator correction 2026-12-14). Leaf review 5 showed the same note may be a live defect on main today (a later commit restored the line and ad-hoc names bypass it), so the proof is bound to the current head and the full trigger trace.

## Done-criteria

1. skills/chart-issues/SKILL.md's Open-first paragraph holds the rule as stated in What: eligibility (one note, no counting seed decision), the proof bar (current head after pull, trigger traced through callers and copies, commit never alone, cited under `## Agent findings`), no consultant, map, signposts round or needs sheet, the No autopilot close-or-chart question, the `Closed` steps, the report kept open in `## Left open`, and the full process on any doubt. The paragraph's other sentences stay. The rule links no other asset file. Proof: the reviewing seat's reading; the targeted checks below.
2. skills/chart-issues/assets/autopilot.md's first-reply paragraph and its `- signposts:` record line allow "none, closed at Open" for such a session; nothing else in the file changes. Proof: the reviewing seat's reading; the targeted checks below.
3. docs/guide/06-charting-mode.md's first-reply sentence notes the same exception. Proof: the reviewing seat's reading; the targeted checks below.

Targeted checks: `bun test tests/docs-links.test.ts tests/docs-em-dash.test.ts tests/chart-shapes.test.ts`.
