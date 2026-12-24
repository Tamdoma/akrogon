# Signposts: taken-provenance-headings

Original for this chart, answered by A under full autopilot (operator words: INTAKE.md `## Source: operator 2026-12-19T10:37Z`). The session's needs sheet is in issues/chart/mental-model-page/forks/signposts.md `## Needs`, copied below.

## Question

### 1 · Which error wins on an unclear heading: an answered fork shown open, or an open fork shown answered?
Research: better-than-training · src/status.ts `chartRow`, shapes.md fork shape ("partial answers stay under `## Findings`"), a fork file in another registered repo (`## Taken (Q1, Q2)`) and issues/chart/chart-markers-revisit/forks/signposts.md `## Taken` (operator 1a, keep when unsure), read 2026-12-19 · a decorated heading can scope a partial answer, and the operator chose "keep when unsure" this morning for the same records · made the error direction a signpost.
- 1a. Count unclear forms open; only known real forms count taken. Reason: never hides a question waiting on the operator; matches operator 1a. Cost: a few answered forks may still show open.
- 1b. Count any Taken-like heading with content as taken. Reason: recovers more answers. Cost: reopens the #218/#224 error, hiding a waiting question.

### 2 · Are records in any repo rewritten to fix the counts?
Research: operator · chart-markers-revisit signposts 2a ("leaving other repos' records untouched"), read 2026-12-19 · the operator ruled out rewriting records the same day · carried.
- 2a. No; read records as they are. Reason: operator 2a. Cost: the 2 placeholder files and 2 ended intakes stay as they are.
- 2b. Edit akrogon's own records only. Cost: none in akrogon are affected (scan: 0), so it changes nothing.

### 3 · When does this chart's leaf build relative to one-chart-reader?
Research: better-than-training · issues/open/chart-record-readers/one-chart-reader/state.yaml (implement), design.md Q1, Q3 and criterion 5 (`## Provenance (example)` is a decoy), read 2026-12-19 · the in-flight leaf replaces the taken predicate and `section()` this chart changes · made order a signpost.
- 3a. After it lands (`blocked-by`), building on its shared reader. Reason: actual dependency: the fix extends that leaf's predicate and section reader. Cost: waits for that leaf.
- 3b. Now, in parallel. Cost: two leaves editing the same functions to different rules; second to land rewrites.
- 3c. Fold into that leaf. Cost: changes a contract already in implement.

### 4 · Fix where: the reader, the writer rules, or both?
Research: better-than-training · shapes.md ("Append each explicit operator correction with its date" with no heading form; one Provenance block in the intake shape), u3's transcript evidence of explicit `- pending` writes, read 2026-12-19 · the writer text is silent on decorations and placeholders · made fix side a signpost.
- 4a. Both: the reader accepts the forms the writer rule names, and shapes.md names where dates, rounds and later sources go and forbids placeholders. Reason: removes the cause and the miscount. Cost: two surfaces.
- 4b. Reader only. Cost: writers keep inventing forms.
- 4c. Writer only. Cost: the existing miscounts stay.

### 5 · Chart order this session
Research: none needed; both charts are handed and independent.
- 5a. taken-provenance-headings first, then mental-model-page. Reason: needs no operator input beyond the page signposts; its leaf waits on one-chart-reader anyway, so handing it early costs nothing. Cost: none.
- 5b. mental-model-page first. Cost: none material.

## Findings

Research returns: issues/chart/mental-model-page/slots/signposts-research-r0.md and -u3.md, merged in issues/chart/mental-model-page/slots/merged/signposts-research.md (batch shared, originating there). No standing dissent: both returns proposed the picks below (r0 P1a, P3a, P4a, P2a; u3 Q5 O1, Q7).

## Taken

A's picks, full autopilot, 2026-12-19:
- 1a. Rejected 1b (hides waiting questions; against operator 1a of this morning).
- 2a. Rejected 2b (changes nothing; 0 akrogon records affected).
- 3a. Rejected 3b (two rules in one function) and 3c (edits a contract in implement).
- 4a. Rejected 4b (cause stays) and 4c (miscounts stay).
- 5a. Rejected 5b (no difference in cost; this order keeps the operator's chart last so their answer is in by then).

Account: 1a avoids hiding a question waiting on the operator; 2a avoids rewriting records the operator ruled untouched; 3a avoids two rules racing in the same functions; 4a avoids writers inventing the next form.

## Needs

Verbatim copy of issues/chart/mental-model-page/forks/signposts.md `## Needs` (original):

- N1 · May the cold-email page, or anything taken from it, go into the public akrogon repo as an example or test input? Consumer: the mental-model-page leaf's test sample. Destination: this record. Status: pending (asked 2026-12-19).
- 2026-12-19 N1 supplied: operator "n1 no" (no part of the cold-email page enters the public repo; the leaf builds a neutral sample).
