# Merged: map

Skipped batch (one consultant return, no relabelling): seat C, address t6yg, session /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T14-56-37-104Z_5be544f5-8634-47cd-b417-af21c5cf9112.jsonl, collected 2026-12-19T15:02Z. Points tagged A (door's note, slots/map-A.md) or C (slots/map-C.md).

## Trace and facts

- P1. The rule that fails is the whole-token test of the `\S+` capture after `- GitHub: ` (src/status.ts:484-485 against src/state.ts:59); later dated fields run the same capture first (src/waiting.ts:77, 103), so a fix at one site alone leaves the other. [A, C]
- P2. One caller: `reportHolders` behind `status --reports`; the door's import skip, prior-wait read and `## Left open` read it. [A, C]
- P3. A miss on an open or held chart can duplicate an import; a false holder suppresses import; on an ended chart only the history label under `none` is lost. [A, C]
- P4. Every unread line is on an ended chart; no missed identity is an open mirrored report. [A, C]
- P5. No skill tells a writer to list identities or annotate a give-away; shapes.md states one identity per line only for a later source, the first import by example. [A, C]
- P6. Reading free text after whitespace is landed, tested behaviour (100-101 lines). [A, C]
- P7. Source headings with no provenance line: all on ended charts, none an open report; a Source heading alone proves no ownership (transferred reports keep theirs). [A, C]

## Q1 · Where does the fix go?

- O1 writer text only: the line rule stated for every `- GitHub:` line, initial import included; reader unchanged. Reason: closes the instruction gap, no new grammar. Cost: prose cannot enforce; a breaking writer still gets a silent miss (accepted by signpost 1a). [A, C]
- O1b close with no change: the example and the later-source rule suffice. Cost: the first batch has no explicit rule. [C]
- O2 read comma lists of whole identities. Cost: recovers 5 ended-chart occurrences, permanent grammar, both readers must change. [A, C]
- O3 trim punctuation. Cost: donors become holders (against signpost 1a). [A, C]
- O4 loud reader for open or held charts. Cost: new code path; a door's in-progress intake could fail the command. [A]
- A's leaning: O1.

## Q2 · Does the writer text also name the import unit (one report, one line, one Source block)?

- 2a yes, in the same sentence. Reason: covers omission with no new mechanism. Cost: cannot detect old omissions. [C]
- 2b line syntax only. Cost: a well-formed intake can still omit a report's line. [C]
- A's leaning: 2a, as part of O1's text; shapes.md already says a full match is copied under its own Source heading with a GitHub provenance line, so the sentence restates one rule in one place.

## Q3 · Command reference

- 3a no commands.md edit and no wording test. [C] O1 changes no reader behaviour. [A]
- 3b document the first-token behaviour. Cost: advertises permissive legacy reads as writer syntax. [C]
- A's leaning: 3a.

## Pitfalls

- A trailing note after whitespace keeps the donor readable; never prescribe a trailing note as a give-away. [C] Removed by: no give-away form is written by this chart. [A]
- A reader rejecting non-date suffixes drops 100+ read lines. Removed by: reader unchanged. [A, C]
- Plain and dated fields reading one line differently. Removed by: changing neither reader. [A, C]

## Not carried

- O2, O3, O4 [A, C]: signposts 3a and 1a (grammar for no current row; donor as holder; a new moving part ranked below closing the cause).
- O1b [C]: the first import has no stated rule (P5), and the text change is one clause.
- 3b [C]: concrete cost, it advertises legacy reads.
- G1 (were the unmatched Source headings real imports?) [C]: needs no answer for future writes; the records stay unread and unrewritten (signpost 2a).

## Open questions

- none

## Where positions differ

- none

## map-rebuttal (2026-12-19)

Skipped batch: seat C, address t6yg, collected 2026-12-19T15:03Z (slots/map-rebuttal-C.md). No defence of a not-carried point; five precision points, each carried:

- P1 and the plain/dated pitfall: dated fields keep their own Source corroboration; the risk is inconsistent token extraction, not one line read differently. Outcome: carried as wording; no reader changes, so nothing to preserve beyond landed behaviour.
- P3 and O3: an ended chart's label tells the importing door which waits to read and feeds `## Left open`; trimming commas makes a donor a live holder only when the donor is open or held. Outcome: carried as wording; O3 stays not carried (signpost 1a).
- P4 and P7: scoped to the observed forms and to the local mirrors at scan time. Outcome: carried.
- P6: the test proves a parenthetical after whitespace counts, not every suffix as a contract; a date-only reader would lose recognized lines, not necessarily holders or rows. Outcome: carried.
- Q2 2a: "one report, one line, one Source block" is false over an intake's life, since a later decision section adds a dated Source copy (skills/chart-issues/SKILL.md:45). Outcome: carried; the pairing is scoped to the first import of each distinct report, one provenance line per identity however many Source copies follow.
