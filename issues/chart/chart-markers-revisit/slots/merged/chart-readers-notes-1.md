# Merged: chart-readers-notes-1

Batch chart-readers-notes-1, returns p1, q3, t3 (relabelled 2026-12-19). The body names no seat letter, model or harness of its writer.

## Q1 Taken
- Pick O1 [p1 q3 t3]. Every exact `## Taken` section examined; a body in any one counts the file once [p1 q3]; the full-form seed heading stays inside Taken but is not itself an answer [p1 q3 t3]; one shared predicate with door-open.ts:105 [p1 q3 t3]; no footer requirement (a fork in another registered repo) [p1].
- "Not a heading" means any heading level, so a Taken holding only `### Q1` reads open [t3].
- Corpus simulation: all seed forks stay taken; a signposts file and a fork in two other registered repos turn open [p1 t3].
- Placeholder `- pending` under Taken (two forks in another registered repo) reads taken under O1 [t3]: name in the proof as known, do not widen O1.
- Rejected O2 (open-ended next headings) and O3 (signpost 2a) [p1 q3 t3].
- Pitfalls: seed heading with no body, fenced fake Taken, CRLF, empty-first-answered-second (a split.md in another registered repo), list and JSON agree [p1 q3 t3].

## Q2 End lines
- Pick O1 [p1 q3 t3], dateless end → nothing cut, captures included. t3 reverses its map position: once prune reads the loose grammar, a prose line can end a chart, so "no date, no deletion" restores the old guard. No bare marker line exists on disk; the one dateless last line (in another registered repo) has no direct/ folder [t3].
- Date token: complete `YYYY-MM-DD` right after the word, followed by end of line or a non-digit; calendar-valid by round trip, never `Date.UTC` normalisation; word boundary after the marker (`Closedown`) [p1 q3 t3].
- A future date gives a negative age and is never cut; state it in a test [t3].
- Pitfalls: old close then suffixed hold, recent handoff, impossible date, dateless close, exactly 60 days and just below, preview and apply on disposable fixtures, root and Held lose nothing [p1 q3 t3]; delete `lastStage` and `chartEnd` [t3].

## Q3 section()
- Pick O1 [p1 q3 t3]. Exact-title, fence-aware comparison changed zero lists across 536 charts and 531 intakes [p1]. Wrapped prose ``## Taken`); ...`` breaks a non-word rule [t3].
- Pitfalls: tilde and backtick fences, longer closers, CRLF, a real due check after a decoy runs only the genuine harmless command [p1 q3]; `# ` or `### ` lines do not end a section [t3].

## Q4 Pending
- Pick O1 [p1 q3 t3], folder and captures, same leaf as Q2. Prune's predicate gets its own name so `waitingCharts` cannot pick it up [t3].
- another registered repo's case: exactly 60 days, future log check, suffixed handoff: test that combination [p1 q3 t3].
- Docs: docs/reference/commands.md:66 and skills/prune-issues/SKILL.md:18 state Pending protection; docs/guide/09-lifecycle.md:178 stays true [p1 q3 t3].

## Q5 Held
- Pick O1 [p1 q3 t3]; keep the age on the held line [p1 t3]; ownership from the stage, never the date [p1]; leaf precedence unchanged, one test [p1 t3].
- `--reports` lists only mirrored open reports; the proof says which case it saw for a chart in another registered repo [p1 t3].

## A's current leaning
O1 on Q1 to Q5 with every refinement above.

## Not carried
- Counting decorated Taken titles [p1]: ground, duplicate of map P4, decided in the map rebuttal (trigger does not reach it; open-fork harm in another registered repo).
- Filing the placeholder `- pending` case [t3]: ground, a writer error in another repo's records, not a reader defect; named in the proof only.

## Open questions and differences
- None among the three.

## Rebuttals: chart-readers-rebuttal-1 (2026-12-19), returns i3, k6

- i3 on Q2 date boundary: "followed by a non-digit" accepts `2026-01-01oops` and `2026-01-01-02`. Outcome: carried. The date must be followed by end of line, horizontal whitespace or a colon; any other continuation sets the stage and proves no age.
- i3 on Q2 future dates: prune.ts:175-181 falls through to capture removal when the whole-folder test fails, so a future date trims captures. Outcome: carried. A future-dated end cuts nothing, captures included.
- i3 on Q3: a level-1 heading inside a level-2 field does not end it today, so a due bullet after `# Appendix` runs. Outcome: carried. A field ends at an unfenced level-1 or level-2 heading; level-3 stays inside. Same for Taken.
- i3 on Not carried (decorated Taken): the open-fork harm conflated files; another registered repo's chart records the decorated rounds as taken. Outcome: ground corrected to scope only (trigger does not reach); exclusion stands.
- k6 on Q4 docs: skills/prune-issues/SKILL.md:18 says plain status names every chart prune leaves alone; false for Pending- and dateless-kept charts. Outcome: carried. The leaf rewrites that sentence.
- k6 on Not carried (placeholder): a fork file in another registered repo was written 2026-12-19 by the current door with `- pending` under Taken, against shapes.md "Unresolved questions have no invented Taken". Outcome: carried. File the writer observation through seed-issue; O1 unchanged; name the files in the proof.
- No disagreement from k6 on Q1, Q2, Q3, Q5.
