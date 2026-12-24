# Intake: provenance-line-forms

## Scope

Tamdoma/akrogon#225: `akrogon status --reports` reads no identity from an INTAKE.md `## Provenance` line carrying a comma or several identities after `- GitHub: `. Destination repo: akrogon. Full autopilot, one consultant (operator words below).

## Provenance

- GitHub: Tamdoma/akrogon#225
- Operator: 2026-12-19T14:50Z door message

## Source: Tamdoma/akrogon#225

# akrogon status --reports drops a GitHub source whose Provenance line has a comma or several identities after "- GitHub: "

Source: Tamdoma/akrogon#225
URL: https://github.com/Tamdoma/akrogon/issues/225

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

A chart INTAKE.md `## Provenance` line such as `- GitHub: owner/repo#12, moved to <other chart>` or `- GitHub: owner/repo#12, owner/repo#13` gives the chart no source: the identity is not read for `akrogon status --reports`. Seen 2026-12-19 in read-only scans of the registered repos: 20 identities in 5 ended intakes of one other registered repo (6 on "moved to" lines, 13 on lines listing several identities, 1 on a "filed by" line). Separately, 13 `## Source:` blocks across three repos (akrogon 1) have no provenance line at all, a writer omission. Found while charting Tamdoma/akrogon#223 (chart `issues/chart/taken-provenance-headings`).

## Location

`akrogon status --reports`, `src/status.ts` function `provenanceSources`.

## Reproduction

Not run as a fresh repro. Inferred from the code: `provenanceSources` captures `\S+` after `- GitHub: ` and tests it against the anchored `sourcePattern` (src/state.ts), so `owner/repo#12,` fails.

## Expected behavior

Not provided. Whether a provenance line may carry more than one identity or a comma after it is not settled; the shapes.md intake shape shows one identity per line.

## Urgency

Low on current data (the affected charts are ended). On an open chart, a report on such a line shows no owner and can be imported by a second door. Workaround: one identity per line with only a parenthetical after it.

## Suspected cause

Suspected: the `\S+` capture keeps trailing punctuation, and the line form is not stated as a rule for writers.
Whose view: agent.
Files read: src/status.ts (`provenanceSources`), src/state.ts (`sourcePattern`), skills/chart-issues/assets/shapes.md (intake shape).
Not inspected or would disprove: whether any writer is told to list several identities on one line. Reading identities by pattern would make a chart that gave a report away ("moved to") a second holder of it.
Related reports: Tamdoma/akrogon#223 (open), a second `## Provenance` heading is ignored: same reader, different rule (heading vs line). Searched Tamdoma/akrogon "provenance GitHub line", all states, limit 8, and the filing account's reports since 2026-12-17.

## Source: operator 2026-12-19T14:50Z

1. delete it, I can always reopen a new chart | 2. chart it on full autopilot, gpt 6.3 astra high in pi as consultant, delete the other consultant.

(Item 1 is #221 and was done in mental-model-page. Item 2 is this chart.)

## Agent findings

- none yet
