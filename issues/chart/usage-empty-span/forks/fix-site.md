# Fix site: which span bounds chart-usage.ts accepts

## Question

Q1. Where does the fix for #167 go, and what does chart-usage.ts still refuse? The door writes second-precision times, so a span opened and closed in one second has `from == to`, which `windowsOf` refuses today.

### Carries

- Destination (CHART.md): chart-usage.ts accepts a seats.yaml span with equal bounds as empty and still refuses a reversed one.
- Signposts 3a (code only with real harm at an existing code point, preferring a removal), 4a (small CLI tests stay), 6a (no two open leaves edit one file), 7a (no paid sessions). Full record forks/signposts.md.

## Findings

Map exchange 2026-12-06, returns slots/map-A.md, map-B.md, map-C.md, map-D.md. All four slots: no open fork (A,B,C,D).

- Fix point is one comparison in `skills/chart-issues/scripts/chart-usage.ts` `windowsOf`: `Date.parse(s.to) <= from` becomes `<` (A,B,C,D). The window builder's `if (from < endMs)` already drops an empty window and must stay strict (C: a zero-length window pushed into `wins` would make `turnEnd` return the span instant for a straddling turn). The order check `from < Date.parse(prevTo)` already accepts `[a,b) [b,b) [b,c)` (A,B,C).
- The refusal message `to must be after from` becomes wrong for the reversed case it keeps refusing; reword to `to must be at or after from`, matching the neighbouring `must be at or after spans.N.to` (A,B,C,D). The kept test regex `/spans.*to|to.*from/i` accepts it (B,C).
- `windowLine` prints the record, not the counted windows, and already prints spans that count nothing (a span after `<until>`); an empty span prints `t to t`. No change (A,B,C,D).
- `spanEntrySchema` compares nothing; `Date.parse` makes `...Z` and `...000Z` equal (B,C). No change.
- Only code reader of `spans` is chart-usage.ts; the writer is the door under SKILL.md `## Open` and shapes.md `### seats.yaml`, which define spans as half-open `[from, to)` and never require `to > from` (A,B,C,D). No skill text edit (B,C; C called a clarifying phrase optional). shapes.md is also planned for seat-suite-fence's plan-whole-run leaf (B), so an edit would break 6a.
- `tests/chart-usage.test.ts` test `invalid spans exit non-zero, name the field and write no USAGE.md` holds case `to not after from` with equal bounds: an outdated expectation that pins the bug, and the file has no reversed-bounds case (A,B,C,D).
- No open leaf owns chart-usage.ts, its test, shapes.md or SKILL.md (A,B,C,D). No new test file means no `tests/AREA.md` edit, so the consolidation note "#167 would wait on land-leg-deadline" does not apply (B).
- All-empty record gives `wins = []`, already handled by `turnEnd` and the `main` output path (B,C).
- Release lag: framework's hand-stretched record (`to` + 60 s) stays valid; restoring it is framework's under 5a (B). The fix reaches doors only at the next release link (C).

Rejected: fix at the writer (door text never writes a same-second span, or writes milliseconds): a rule a model must obey on every close, leaves the reader refusing valid half-open data, and forces dropping or stretching a real span (A,B,C,D). Remove the check entirely: a reversed span would pass silently as empty (B,C,D).

## Charting proofs

Budget: none; every observation was free (no paid call).

- 2026-12-06, A: akrogon HEAD ffd8d1c0, bun 1.4.5, identity: local user, no credential. Command: `bun skills/chart-issues/scripts/chart-usage.ts <scratch chart> 2026-12-06T20:30:00Z` on a scratch seats.yaml with one span `from == to` (20:17:23Z), then one with `to` one second before `from`. Result: both exit 1, stderr `field spans.0.to: to must be after from`, no USAGE.md. Cleanup: scratch folder in the session scratchpad, nothing in the repo. Limits: shows today's refusal of both cases; does not show the fixed behavior or totals.
- 2026-12-06, B: same HEAD, span `from == to == 2026-12-01T14:37:26Z` (the report's instant), until `2026-12-02T00:00:00Z`: exit 1, same message, no USAGE.md. Limits: as above.
- 2026-12-06, C and D (read, not run): fixture `tests/fixtures/chart-usage/claude/claude-spans.jsonl` used by the kept span tests has records at 10:05:00Z, 10:19Z and 10:31:00Z on 2026-10-06, so an equal span placed on one of those instants catches a fix that counts the instant. Limits: read from the test file; the leaf's own run proves it.
- 2026-12-06, B (leaf review, slots/leaf-review-B.md): akrogon HEAD 5bbb68c4 (chart-usage.ts, its test and fixtures unchanged since ffd8d1c0), bun 1.4.5, local user, no paid call. A scratch copy of chart-usage.ts with only the `windowsOf` line changed (`<` and message `to must be at or after from`), seat A on a copy of `claude-spans.jsonl`, until 2026-10-06T12:00:00Z. Equal span `[10:36:00Z, 10:36:00Z)` (g5's only record) alone: exit 0, calls 0, working minutes 0.0, output_tokens 0. `[10:00, 10:20)` alone: calls 2, working minutes 20.0, output_tokens 250. Same plus trailing equal span: same totals, USAGE.md differs only in chart name and window line. Reversed `10:36:00Z` to `10:35:59Z`: exit 1, `field spans.0.to: to must be at or after from`, no USAGE.md. Kept tests at HEAD: 21 pass, 0 fail. Cleanup: scratch removed. Limits: a scratch copy, not the leaf's diff; the leaf's own run is the record.

## Taken

A's pick (semi-autopilot, 2026-12-06): fix the reader. In `windowsOf`, refuse only `to` before `from` and reword the message to `to must be at or after from`; keep `if (from < endMs)` strict; no change to `windowLine`, `spanEntrySchema`, SKILL.md or shapes.md. Reason: the Destination and signpost 3a (a change at the existing code point, removing a false refusal); evidence above. Rejected: writer-side text rule, removing the check (reasons in Findings). No consultant dissent.
