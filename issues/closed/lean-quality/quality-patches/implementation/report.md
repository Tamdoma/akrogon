# Report: quality-patches

Base cf0aff80 (equal to origin/main at the refresh; no move). Committed head d7f4151c.

## Changed files

- skills/chart-issues/SKILL.md: new first paragraph of `## Open` (What 2). Runs `bun <skill-folder>/scripts/door-open.ts` and writes INTAKE.md, CHART.md and seats.yaml before investigating or answering a note taken up for charting, fix/commit/push notes included. A no-build note ends with findings under INTAKE.md `## Agent findings` and `Closed <YYYY-MM-DD>`, never chat alone. Under autopilot the door does not implement the intake's work. Skipped, signpost-dropped and owned notes and the other endings keep their own rules. No link to handoff.md or round.md (gap decisions 3, 4).
- skills/chart-issues/assets/autopilot.md:5, shapes.md signposts paragraph, signposts template and fork template: each question under `## Question` carries its research line with the four fields inline (tier, source with path or URL and the date read, a one-sentence finding, what it changed in the question). Exclusions kept (gap decisions 1, 2).
- docs/guide/05-signposts.md:44, docs/guide/06-charting-mode.md:48: the same research line in plain words.
- skills/chart-issues/assets/questions.md:36: not-carried list also covers every named place or sub-claim a carried point asks to change or asserts that A does not carry, with the point's tags and one named ground. The existing "restatements, evidence and sources travel with their point" sentence stays (gap decision 5).

## Proof

| Criterion | Evidence | Commit | Result |
|---|---|---|---|
| 1 research line | reviewing seat's reading of the six places; `test` check | d7f4151c | test green |
| 2 Open-first, Closed | reviewing seat's reading; `git diff cf0aff80 -- skills/chart-issues/assets/handoff.md` empty; new paragraph has no handoff.md/round.md link; `test` check | d7f4151c | test green, diff empty |
| 3 not-carried | reviewing seat's reading of questions.md:36; `test` check | d7f4151c | test green |

Commands:

- `akrogon run-check --name docs-links -- bun test ./tests/docs-links.test.ts ./tests/docs-em-dash.test.ts ./tests/chart-shapes.test.ts`: 25 pass, 0 fail. `check docs-links: 0 implementation/check-docs-links-1797236292170-109009.log`.
- `akrogon verify` on d7f4151c: setup 0, format 0, typecheck 0, test 0, `verify leaf d7f4151c...: green`. Wall time 2m45s. Logs: implementation/check-{setup,format,typecheck,test}-*.log.

## Known limitations

- The door's actual read order (door-reads.e2e.ts, paid) was not run, per design. The p2/p3 rerun outside the leaf measures whether the losses are gone.
- A no-build `Closed` chart may lack the `## Left open` section handoff.md asks for after an end marker, since that rule is read only at the handoff step (plan gap decision 3).
- docs/guide/05 and 06 already failed `prettier --check` on base. Docs are outside the `format` check scope, so nothing changed there.

No tests added or changed. No paid run, grant or credential.
