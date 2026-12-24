# Provenance line rule

## Question

### Q1 · Where does the fix go?
Research: better-than-training · src/status.ts:480-488, src/waiting.ts:77-107, src/state.ts:59, skills/chart-issues/assets/shapes.md (paragraph "An INTAKE.md has one `## Provenance` field") and a read-only scan of every registered INTAKE.md, read 2026-12-19 at e5b1c203 · the reader drops a line whose first token is not a whole identity; every unread line of the observed forms sits on an ended chart, none of its identities an open report in the local mirrors; no skill tells a writer to list or annotate, and the first import has no stated line rule · made the writer side the main option.
- O1. Writer text only: the line rule stated for every `- GitHub:` line from the first import on; reader unchanged. Reason: closes the instruction gap with no new grammar. Cost: prose cannot enforce it; a writer that still breaks it gets a silent miss (signpost 1a accepts that direction).
- O2. Also read comma lists of whole identities in both readers. Cost: a permanent grammar recovering 5 ended-chart occurrences, no current row.
- O3. Trim punctuation after the first token. Cost: an open or held donor ("moved to") becomes a live holder.
- O4. A loud reader reporting unreadable lines on open or held charts. Cost: a new code path; a door's in-progress intake can fail the command.

### Q2 · Does the same rule name the import unit?
Research: better-than-training · skills/chart-issues/SKILL.md:41 and :45, shapes.md "A confirmed full match ... with a GitHub provenance line", read 2026-12-19 · a later decision section adds a dated Source copy of the same report, and identities are deduplicated · scoped the pairing.
- O1. Yes: each distinct report gets one provenance line and, at its first import, its Source block; a later copy of the same report adds a dated Source block and no second line. Reason: covers omission in the same sentence. Cost: old omissions stay.
- O2. Line syntax only. Cost: a well-formed intake can still omit a report's line.

### Q3 · Does the command reference change?
Research: better-than-training · docs/reference/commands.md:44, tests/status.test.ts:654-725, read 2026-12-19 · the reference describes fields, not the token boundary; Q1 O1 changes no reader behaviour · scoped docs.
- O1. No commands.md edit and no wording test. Cost: the token boundary stays implicit.
- O2. Document the first-token behaviour. Cost: advertises permissive legacy reads as writer syntax.

### Carries
- Signposts (forks/signposts.md `## Taken`): 1a miss when unclear; 2a no record rewritten; 3a no false holder, then fewest moving parts closing the cause, then recovery only for an open report; 4a public-repo records carry counts only, `section()`, `sourcePattern` and leaf `sources` unchanged.
- Landed contract issues/closed/heading-forms/taken-provenance-heading-forms/design.md: later-source line rule, dated Provenance corroboration, comma handling left to #225.

## Findings

Map batch notes A and C and the C rebuttal in slots/merged/map.md (both seats mapped these questions blind, so the map serves as this fork's notes batch; skipped batch, one consultant). No standing dissent: the rebuttal disputed no pick and its five precision points were carried.

## Charting proofs

- 2026-12-19 · `akrogon run-check --holder <chart>/direct --name reports-reader -- bun test ./tests/status.test.ts -t 'reports prints each open report with the owner'` · identity: local user, read-only · version: origin/main e5b1c203 · result: `check reports-reader: 0`, 1 pass (log direct/check-reports-reader-1797692666842-3439336.log) · cleanup: none needed · limits: proves today's reader counts a bare line and a line with a parenthetical after a space, the two forms the rule prescribes; it proves nothing about writers following the text.
- 2026-12-19 · read-only scans of every registered INTAKE.md (map batch A and C) · result: counts quoted under `## Question` · limits: local mirrors at scan time, not live GitHub state.

## Taken

A's picks, full autopilot, 2026-12-19:
- Q1: O1. Signpost 3a (fewest moving parts that close the cause) and 1a. Rejected O2 (grammar for no current row), O3 (donor as holder, against 1a), O4 (a moving part ranked below closing the cause).
- Q2: O1. Evidence: the same shapes.md paragraph already owns the rule; scoping to first import keeps SKILL.md:45's later Source copies valid. Rejected O2 (omission stays possible).
- Q3: O1. Standing value removing over adding; LESSONS 2026-10-01 (no wording tests). Rejected O2 (advertises legacy reads).

Binding avoidance for the leaf:
- No change to src/, tests/ or docs/reference/commands.md; the reader keeps reading free text after whitespace.
- The rule is stated once in shapes.md; SKILL.md `## Open`'s provenance sentence carries no second wording that disagrees with it.
- No give-away or "moved to" form is prescribed.
