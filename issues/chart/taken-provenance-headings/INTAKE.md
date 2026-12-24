# Intake: taken-provenance-headings

## Scope

Chart-record heading forms that status reads wrong or the door writes wrong: decorated `## Taken` headings (#222), a second `## Provenance` heading (#223) and a `- pending` placeholder written under `## Taken` (#224). Grouped because all three decide which lines of a chart record count as an answer or a source. Full autopilot (operator words below).

## Provenance

- GitHub: Tamdoma/akrogon#222
- GitHub: Tamdoma/akrogon#223
- GitHub: Tamdoma/akrogon#224
- Operator: door t65r, 2026-12-19T10:37Z message

## Source: Tamdoma/akrogon#222

# akrogon status --charts counts a fork open when its answer sits under a decorated Taken heading such as "## Taken (2026-10-13)"

Source: Tamdoma/akrogon#222
URL: https://github.com/Tamdoma/akrogon/issues/222

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

A fork file whose only answer sits under a decorated Taken heading is counted as open in the TAKEN column of `akrogon status --charts`. Decorated forms seen: `## Taken (2026-10-13)`, `## Taken, round 2 and 3, 2026-12-18 (operator, verbatim)`, `## Taken, round 4, 2026-12-18 (operator, verbatim)`, `## Taken (Q1, Q2)`. Seen 2026-12-19 in read-only scans of registered repos' charts: 4 fork files in 3 other registered repos have a decorated Taken heading and no plain one. Found while charting Tamdoma/akrogon#218 (chart `issues/chart/chart-markers-revisit`).

## Location

`akrogon status --charts` (and `--json`), `src/status.ts`, function `chartRow`.

## Reproduction

Create `issues/chart/x/CHART.md` and `issues/chart/x/forks/a.md` holding `## Question`, then `## Taken (2026-10-13)` with one answer line. Run `akrogon status --charts`. Expected from the code: `0/1`. Not run as a fresh repro; inferred from the regex and the scanned files.

## Expected behavior

Not provided. Whether decorated Taken headings are a supported form is not settled; shapes.md's fork shape writes a plain `## Taken`.

## Urgency

Low. A chart whose answers sit under decorated headings looks less answered than it is. Workaround: write a plain `## Taken` heading.

## Suspected cause

Suspected: the pattern `/^## Taken\s*\n\s*\S/m` in `chartRow` requires a newline right after `## Taken` (optional whitespace), so any text after the word on the heading line fails to match.
Whose view: agent.
Files read: src/status.ts (`chartRow`), skills/chart-issues/assets/shapes.md (fork shape).
Not inspected or would disprove: whether any writer is told to decorate the heading; some files with decorated headings also hold a plain `## Taken`, so their count is unaffected.
Related reports: Tamdoma/akrogon#218 (open), empty `## Taken` counted as answered: same reader, different trigger. Searched Tamdoma/akrogon "Taken heading status", all states, limit 8, and the filing account's reports since 2026-12-17.


## Source: Tamdoma/akrogon#223

# akrogon status --reports ignores GitHub sources listed under a second "## Provenance (...)" heading in a chart INTAKE.md

Source: Tamdoma/akrogon#223
URL: https://github.com/Tamdoma/akrogon/issues/223

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

When a chart's INTAKE.md holds a plain `## Provenance` section and a later dated one, such as `## Provenance (imported 2026-12-02)` or `## Provenance 2026-11-13`, the GitHub identities under the later heading are not read as that chart's sources. Seen 2026-12-19 in read-only scans: 2 INTAKE.md files in one other registered repo, together listing more than 20 GitHub identities under their second Provenance heading. Both charts are handed off, so today the effect is limited to the no-owner `ended chart` line. Found while charting Tamdoma/akrogon#218/#219 (chart `issues/chart/chart-markers-revisit`).

## Location

`akrogon status --reports`, `src/status.ts` functions `provenanceSources` and `reportHolders`, reading through `section()` in `src/waiting.ts`.

## Reproduction

Not run as a fresh repro. Inferred from the code: `section()` returns only the first `## ` part whose title starts with `Provenance`, so an open chart holding a report only under the second heading would not own it, and a door could import that report into another chart.

## Expected behavior

Not provided.

## Urgency

Low on current data (both charts ended). On an open chart, a report listed only under the later heading shows no owner. Workaround: list every source under the first `## Provenance` heading.

## Suspected cause

Suspected: `section(markdown, title)` uses `split(/^## /m).find(...)`, which returns the first matching section only.
Whose view: agent.
Files read: src/waiting.ts (`section`), src/status.ts (`provenanceSources`, `reportHolders`), the two INTAKE.md files.
Not inspected or would disprove: whether chart-issues' shapes allow appending a second Provenance section, or expect additions under the first.
Related reports: none found. Searched Tamdoma/akrogon "Provenance INTAKE reports", all states, limit 8, and the filing account's reports since 2026-12-17.


## Source: Tamdoma/akrogon#224

# chart-issues door wrote "- pending" under "## Taken" in unanswered forks, so they count as answered

Source: Tamdoma/akrogon#224
URL: https://github.com/Tamdoma/akrogon/issues/224

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

Two fork files written by a chart-issues door on 2026-12-19, in one chart of another registered repo, hold only `- pending` under `## Taken`; one of them says "Asked 2026-12-19" near its top. `akrogon status --charts` counts both as taken, so a chart waiting on the operator looks answered. Found while charting Tamdoma/akrogon#218 (chart `issues/chart/chart-markers-revisit`).

## Location

chart-issues door fork writing (`skills/chart-issues/assets/shapes.md` fork shape: "A fork file with no operator answer ... under `## Taken` is open"; "Unresolved questions have no invented Taken"), seen through `akrogon status --charts`.

## Reproduction

Seen once, in one door session on the current release (e4a87d1e). Steps not provided.

## Expected behavior

An unanswered fork has no content under `## Taken` (or no `## Taken` heading), per shapes.md.

## Urgency

Low to medium. An open fork reads as answered in the chart list, which can hide a question waiting on the operator. Workaround: remove the placeholder line.

## Suspected cause

No supported hypothesis on why the door wrote the placeholder; the shapes text forbids an invented Taken but does not name placeholders. Evidence needed next: the writing door's transcript for that fork.
Whose view: agent.
Files read: the two fork files, skills/chart-issues/assets/shapes.md (fork shape), src/status.ts (`chartRow`).
Not inspected or would disprove: the writing session's transcript.
Related reports: Tamdoma/akrogon#218 (open), empty `## Taken` counted as answered: same symptom, different cause (reader vs writer). Searched Tamdoma/akrogon "Taken placeholder pending", all states, limit 8, and the filing account's reports since 2026-12-17.


## Source: operator 2026-12-19T10:37Z

Ok, I just pulled more issues, consolidate them all. Full autopilot mode. The only semi-autopilot is the mental model HTML file skill, I want to be involved in that.

## Agent findings

