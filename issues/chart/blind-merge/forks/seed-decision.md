# Seed decision: hide authorship from slot A, reason every drop

## Question

Tamdoma/akrogon#204 · `## Operator decision (Ivan Juras, 2026-12-12)`

## Findings

Check record, pull started 2026-12-12T09:57:44Z:
- `gh api graphql ... issue(number:204){author{login} lastEditedAt userContentEdits(first:50){...}}`: author ivanjuras; lastEditedAt 2026-12-12T09:53:09Z; totalCount 2; editors ivanjuras 09:53:09Z, ivanjuras 09:48:00Z. All edits before the pull.
- `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`: admin.

## Taken

## Operator decision (Ivan Juras, 2026-12-12)

The operator's words, answering the proposal in the background sections below: "d1 - The problem hiding the names is what happens when we only have one model as a consultant? That would be a complete waste. Otherwise, I'm okay if the script is small, does not overwhelm the system, and actually serves a purpose. | d2 - agree | d3 - agree | d4 - do it all at once if it makes sense. | q1 - yes, But in this context, you are just another consultant, right? You are not special in anything except for the fact that I'm talking to you. They should not be tackling your opinion directly, but everyone's opinion. Am I correct? | q2 - no | q3 - E, let's test it right away", then "It has to be viable, efficient and effective." The end goal, in the operator's words: "make sure that the best idea for the particular repo where Akrogon is in, including Akrogon itself, always passes without any bias and independently of who slot A is."

Decided:

- D1. Slot A does not see which consultant wrote which note before the decision is recorded. A small script relabels the returned notes (and the rebuttals) with fresh random labels and order before A reads them, and the label key is opened only after the decision is recorded. The script is skipped when only one consultant returns. It stays small, adds no load and does a real job.
- D2. Every distinct point A does not carry gets a one-line reason in the merged notes, on a named ground: a repo fact, a lock or taken answer, the operator's words or a signpost, a concrete cost or extra moving part, or a duplicate of a carried point. A's own points face the same test.
- D3. Under autopilot, a point a consultant defends in the rebuttal is dropped only on a verified ground, with disputed facts checked first; a drop that passes is recorded as standing dissent in `## Taken` and in the leaf's held disagreements.
- D4. All at once where it makes sense: every exchange where A merges several consultants' returns (opening map, fork rounds, final-shape check, leaf review), not forks first.
- Q1. A is one consultant among the others until the decision. A's own note goes into the relabelled set like the rest, the merged notes state the current leaning, and rebuttals challenge every position, not A's in particular.
- Q2. No tiebreak by another consultant.
- Q3. The swapped-label test was run before filing; results are in the background sections.
- R1 to R9 in the section "Open questions for charting" below stay open: they are discussed during charting, not decided here.

Not in scope: voting, scoring or counting picks; a judge seat; rotating slot A.

seed decision from Tamdoma/akrogon#204, taken at import on 2026-12-12, not asked, decided by ivanjuras
