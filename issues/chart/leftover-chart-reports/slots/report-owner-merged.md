# Merged notes: fork report-owner (from the blind maps map-A.md, map-B.md, map-C.md)

The three maps were written blind and each picked on these questions, so they serve as this fork's blind notes (A's reading). One fork, six questions shown together, because each answer changes the others.

## Q1 Who owns an open report?
- 1a (A,B,C) Derived, never written: an open or parked leaf in any registered repo carrying it in `sources`, or a chart with no end marker listing it in INTAKE.md `## Provenance`. Ended charts and closed leaves own nothing. Only-closed-leaf carriers = "landed, still open". Cost: an abandoned open chart still owns (A,B P3, C): printed with chart name and age.
- 1b ended charts keep owning through a per-report record the command parses. Rejected (A,B,C): new format, parser, gate; old charts lack it.
- Precedence when several apply: open/parked leaf > open chart > landed still open > unowned (C F1, B Q3: two open charts print both as a conflict).
- Pitfalls: provenance read only from `## Provenance`, lines `- GitHub: owner/repo#n` with optional trailing text (B P1, C); 69 of 393 framework intakes have no GitHub line = no reports (B); cross-repo leaves and charts scanned across `akrogon config` repos (A,B P5,C); stale seeds after a failed pull (A,B P2).

## Q2 Where does the command live and who closes "landed, still open"?
- 2a (B) `akrogon status --reports`, local read beside `--charts` (status has the chart reader and leaf scan). The door closes landed-still-open lines with `akrogon close`, listing each.
- 2b (C) a new verb `akrogon reports [--chart <slug>]`, one machine-checkable line per seed.
- 2c (A) `akrogon pull` sorts after mirroring and closes landed-still-open itself. Cost: pull gains a write beyond mirroring; ties a read to network (B,C).
- Pitfalls: a reporter reopened a landed report: close only when GitHub does not say reopened; `closeSource` reads `gh issue view --json state` and could add `stateReason` (B F4, needs a read-only proof that gh returns REOPENED). A closed seed stays on disk until the next pull: `closeSource` removes the matching seed after closing (C).

## Q3 Reports a chart decides not to fix, already fixed without a leaf, or duplicates
- 3a (A,B,C) closed with the reason inside that chart's handoff review, where the operator already approves; nothing parses Off route prose (C F3). Under autopilot these closes stay recorded only, so the report shows again at the next open (B P6).
- 3b stay open and come back every open. Cost: re-imported forever (C).

## Q4 Reports waiting on an operator row or a withheld step after handoff (#650 #896 #682 #848)
- 4a (A,B) no special state: shown as unowned with its last chart; the next door reads that chart's `## Pending steps` and finishes or re-asks.
- 4b (C) a fixed line in `## Pending steps` naming the report and its leaf; the command prints `withheld` while the leaf is open and `withheld-ready` after it lands. Cost: a new line format; prose sections today.

## Q5 The close comment
- `closeSource` always writes `delivered by <text>`, false for a duplicate or a decision not to fix (B F9, C F4).
- 5a (B) `akrogon close --by` text becomes the whole comment; land keeps `delivered by <slug>`.
- 5b (C) add `--reason <text>`, exclusive with `--by`.

## Q6 What the handoff checks
- 6a (A,B) the handoff review shows the command's lines for this chart's reports; any answer to "is everything handed off" quotes that printout. No refusal, since "next door open" is a valid owner (4a signpost).
- 6b (C) refuse `Handed off` while any report lacks a recorded next owner.

## Dead text (A,B,C agree)
SKILL.md ## Open: "or any chart intake" in the import skip, and the close-offer sentence for skipped identities. shapes.md: "including handed-off charts" in the intake comparison, "A handed-off chart remains part of duplicate detection", "or another chart intake" narrowed to open charts. autopilot.md: "open-time close offers for skipped identities" in the recorded-only line.

## Where slots differ
Q2 (A 2c, B 2a, C 2b), Q4 (A,B 4a; C 4b), Q5 (B 5a, C 5b), Q6 (A,B 6a; C 6b).
