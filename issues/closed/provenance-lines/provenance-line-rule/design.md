# Design: provenance-line-rule

## Binding decisions, verbatim

From issues/chart/provenance-line-forms/forks/signposts.md `## Taken`:

A's picks, full autopilot, 2026-12-19:
- 1a. Rejected 1b (silent loss of a report is worse than a visible duplicate).
- 2a. Rejected 2b (no current row changes).
- 3a. Rejected 3b (new grammar for ended charts only).
- 4a. Carried operator instruction.

Where 1a: miss when a line's form is unclear (an identity counts only on positive evidence that this chart holds it); 2a: records in any repo are not rewritten; 3a: priorities (1) no false holder, (2) the fewest moving parts that close the cause for future writes, (3) recover old reads only where an open report needs it; 4a: every record this work writes to the public repo names no other registered repo, chart, file or report identity (counts only), and `section()`, `sourcePattern` and leaf `sources` keep their landed behaviour.

From issues/chart/provenance-line-forms/forks/line-rule.md `## Taken`:

A's picks, full autopilot, 2026-12-19:
- Q1: O1. Signpost 3a (fewest moving parts that close the cause) and 1a. Rejected O2 (grammar for no current row), O3 (donor as holder, against 1a), O4 (a moving part ranked below closing the cause).
- Q2: O1. Evidence: the same shapes.md paragraph already owns the rule; scoping to first import keeps SKILL.md:45's later Source copies valid. Rejected O2 (omission stays possible).
- Q3: O1. Standing value removing over adding; LESSONS 2026-10-01 (no wording tests). Rejected O2 (advertises legacy reads).

Binding avoidance for the leaf:
- No change to src/, tests/ or docs/reference/commands.md; the reader keeps reading free text after whitespace.
- The rule is stated once in shapes.md; SKILL.md `## Open`'s provenance sentence carries no second wording that disagrees with it.
- No give-away or "moved to" form is prescribed.

Where Q1 O1: writer text only, the line rule stated for every `- GitHub:` line from the first import on, reader unchanged; Q2 O1: each distinct report gets one provenance line and, at its first import, its Source block, and a later copy of the same report adds a dated Source block and no second line; Q3 O1: no commands.md edit and no wording test.

From issues/chart/provenance-line-forms/forks/split.md `## Taken`: one standalone leaf in akrogon carrying Tamdoma/akrogon#225.

/home/ivan/.akrogon/releases/e5b1c2033d75956a8783b3d577b27f72d0b3d793/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: the change is skill text only, so no test, case or step is added (no vanity tests; LESSONS 2026-10-01: no test asserts wording). Criterion 1 is read by the reviewing seat; the destination's existing `test` and `format` checks run as usual and tests/docs-links.test.ts must stay green with the edited text. Criterion 2 rests on the existing reader's behaviour, observed at charting by the kept test `--reports prints each open report with the owner the leaf and chart files give it` (bare lines and `- GitHub: acme/p#10 (from the operator)` both counted); the leaf changes no reader, so no recorded run is needed. No paid or live run. The skill text reaches doors at the next release link.

## Leaf architecture

- Owned surfaces: skills/chart-issues/assets/shapes.md (the intake shape block and the paragraph starting "An INTAKE.md has one `## Provenance` field"; the paragraph "Each identity compared during intake resolves to one outcome" only if its wording must change to agree), skills/chart-issues/SKILL.md (`## Open`, the provenance sentence in the paragraph starting "Import operator notes").
- Consumers of the written form: src/status.ts `provenanceSources` (first exact field, first token after `- GitHub: ` tested whole against `sourcePattern`) and src/waiting.ts `provenanceLines`/`githubLine` (later dated fields, same capture, plus a matching `## Source:` heading). Both read the prescribed forms today and stay unchanged.
- Exclusions: src/, tests/, docs/reference/commands.md (line-rule Q1, Q3); rewriting existing records (signpost 2a); a give-away form (line-rule binding avoidance); Source blocks with no provenance line in existing records (signpost 2a forbids rewriting them and line-rule Q2 O1 leaves old omissions in place; chart `## Off route` records it).
- Dependencies: none.
- Open for the plan: the exact wording and whether SKILL.md restates the rule or points at shapes.md, within criterion 1.
