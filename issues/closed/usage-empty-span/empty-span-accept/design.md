# Design: empty-span-accept

## Binding decisions, verbatim

### Fix site (issues/chart/usage-empty-span/forks/fix-site.md `## Taken`)

A's pick (semi-autopilot, 2026-12-06): fix the reader. In `windowsOf`, refuse only `to` before `from` and reword the message to `to must be at or after from`; keep `if (from < endMs)` strict; no change to `windowLine`, `spanEntrySchema`, SKILL.md or shapes.md. Reason: the Destination and signpost 3a (a change at the existing code point, removing a false refusal); evidence above. Rejected: writer-side text rule, removing the check (reasons in Findings). No consultant dissent.

Rejected options' reasons (fix-site `## Findings`): fix at the writer (door text never writes a same-second span, or writes milliseconds): a rule a model must obey on every close, leaves the reader refusing valid half-open data, and forces dropping or stretching a real span. Remove the check entirely: a reversed span would pass silently as empty.

### Session signposts (issues/chart/usage-empty-span/forks/signposts.md `## Taken`, operator 2026-12-06, verbatim)

"1a | 2a | 3a | 4a | 5a | 6a | 7a"

Applying here: 3a code only with real harm at an existing code point, preferring a removal (this removes a false refusal at one comparison); 4a small CLI tests stay kept tests, no build/boot/browser run; 5a akrogon only (framework's stretched record is framework's); 6a no two open leaves edit one file (no open leaf owns these files; shapes.md and SKILL.md are excluded below); 7a no paid model sessions. 1a and 2a do not apply to this leaf.

## Standing design

`/home/ivan/.claude/skills/chart-issues/assets/standing-design.md` (release 5bbb68c4 at handoff) (A,B)

Interpretation for this leaf:
- This is a bug fix. Proof order: the kept small test `tests/chart-usage.test.ts` already runs the CLI on scratch charts, so each criterion is a step added to or changed in a kept test, never a new test file. The red-before and green-after run of that file is the bug record.
- Criterion 1 is a step in the kept test `spans filter records, calls and minutes into their half-open windows`, using its existing `putSeats` and `claude-spans.jsonl` fixture. Wrong outcome it catches: exit 1 on a valid door record, or the empty span's instant counted. Smallest input: one span with `from == to` on the final record of a counted call in `tests/fixtures/chart-usage/claude/claude-spans.jsonl`, for example 2026-10-06T10:36:00Z (group g5's only record, 180 output tokens), alone and trailing after `[10:00, 10:20)`. Not a non-final streamed record such as 10:05:00Z or a user record: `claudeSession` places a call by its group's last record, so those instants would not change a total. (B,C,D)
- Criterion 2 changes the kept case `to not after from` in test `invalid spans exit non-zero, name the field and write no USAGE.md`: its equal-bounds input is a false expectation (reason #167) and becomes a reversed span. Deleting the case without replacement would leave reversed spans untested. The case is renamed (for example `to before from`) and its `field` pattern tightened to `/spans\.0\.to: to must be at or after from/`, the part of the case that is red before the fix; the old pattern `/spans.*to|to.*from/i` also matches the old message, so it would not show the rewording. Deliberate break for the refusal itself: dropping the `to` check turns the case red. (B,C)
- No `akrogon run-check` build/boot/browser run, no model stage, no paid session, no machinery.

## Leaf architecture

Owned surfaces: `skills/chart-issues/scripts/chart-usage.ts` (function `windowsOf` only) and `tests/chart-usage.test.ts`.

Literal interface: the refusal line becomes `<seats file>: field spans.<i>.to: to must be at or after from`, emitted only when `Date.parse(s.to) < from`.

State the change alters and its consumers:
- `windowsOf` now passes an equal-bounds span on to its later checks. The non-last-open check is unaffected (the span has a `to`). The order check `from < Date.parse(prevTo)` already accepts a next span starting at the empty span's instant. The window builder `if (from < endMs) wins.push(...)` already drops the empty window and must stay strict: a zero-length entry in `wins` would make `turnEnd` treat a turn straddling the instant as overlapping.
- An all-empty record gives `wins = []`; `turnEnd` and `main` already handle an empty window list (the kept step "a span starting at or after until counts nothing" runs that path).
- `windowLine` builds its text from `seats.spans`, not from `wins`, so an empty span prints `<t> to <t>`. Kept as is: the line reports the record, as it already does for a span after `<until>`.

Exclusions: `windowLine`, `spanEntrySchema`, the legacy no-`spans` path, `skills/chart-issues/SKILL.md` and `skills/chart-issues/assets/shapes.md` (both already define half-open spans and never require `to > from`; shapes.md is planned for seat-suite-fence's plan-whole-run leaf). No new test file, so no `tests/AREA.md` edit. Framework's hand-stretched record is framework's to restore.

Release note: the fix reaches chart doors only at the next akrogon release link.
