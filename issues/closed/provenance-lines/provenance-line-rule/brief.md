# Brief: provenance-line-rule

## What

- skills/chart-issues/assets/shapes.md states the provenance line rule for every `- GitHub:` line of an INTAKE.md `## Provenance` field, from the first import on, not only for a later source: the line holds one whole identity (`owner/repo#n`) right after `- GitHub: `, with no second identity, `#n` shorthand or note joined to it (no comma list, no "moved to", no "filed by"); a later source's line carries only a dated parenthetical after a space, as today. Each distinct report gets one such line and, at its first import, its `## Source` block; a later copy of the same report (such as a decision section read at a later open) adds a dated `## Source` block and no second line.
- skills/chart-issues/SKILL.md `## Open`, the sentence starting "An INTAKE.md has one `## Provenance` field", states the same rule or points at shapes.md, with no second wording that disagrees.

No reader, test or command-reference change. No record in any repo is rewritten.

## Why

`akrogon status --reports` reads the first whitespace-separated token after `- GitHub: ` and keeps it only when the whole token is an identity (src/status.ts `provenanceSources`, src/waiting.ts `githubLine`). Doors wrote lines such as `- GitHub: owner/repo#12, owner/repo#13` and `- GitHub: owner/repo#12, moved to ...`, which give the chart no source, so on an open chart a report could show no owner and be imported by a second door (Tamdoma/akrogon#225). The writer text states the one-identity rule only for a later source; the first import has the rule only by example. The chart chose to state the rule for every line and leave the reader as is: reading more forms would make a chart that gave a report away a second holder.

## Done-criteria

1. shapes.md's intake section states the rule in the What for every `- GitHub:` line from the first import on: one whole identity right after `- GitHub: `, nothing joined to it, no second identity or shorthand on the line, a later source's line carrying only a dated parenthetical after a space; one line per distinct report with its `## Source` block at first import; a later copy of the same report adding a dated `## Source` block and no second line. It prescribes no give-away or "moved to" form. SKILL.md `## Open`'s provenance sentence agrees with it. The reviewing seat judges this by reading; the repo's `test` check (tests/docs-links.test.ts included) stays green.
2. Every example `- GitHub:` line the changed text shows is a form `akrogon status --reports` counts today: a bare identity, or an identity followed by a space and a parenthetical (charting proof `reports-reader`). The diff touches no file under src/, tests/ or docs/. The reviewing seat judges this by reading the diff.
