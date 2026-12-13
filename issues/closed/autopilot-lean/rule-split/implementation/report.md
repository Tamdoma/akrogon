# Report: rule-split

Base `a9bd0a45` (refreshed from `94e3e574`), committed head `8619da52`.

## Changed files

- `skills/chart-issues/assets/handoff.md` (new): the handoff step's rules. SKILL.md `## Handoff` body (except the destination check) and the whole `## Direct route`, shapes.md `## Handoff tree`, `## Leaf files`, `### readiness.yaml`, `## Preflight and validation`, and questions.md's leaf-review brief. Read at the handoff step.
- `skills/chart-issues/assets/round.md` (new): questions.md's round template, shape and register rules, answer rule and signposts-round paragraph. Read after the session's first research and consultant exchange, right before its first round.
- `skills/chart-issues/assets/autopilot.md`: takes the tie block, the CHART.md `## Autopilot` lines and SKILL.md Drain's autopilot sentence.
- `skills/chart-issues/SKILL.md`, `assets/shapes.md`, `assets/questions.md`: lose the moved text and keep reading rules that name each file's step.
- `skills/AREA.md`, `tests/AREA.md`: asset list and e2e tier line.
- Tests (planning commit `ba87ea7b`, unchanged here): `tests/docs-links.test.ts`, `tests/chart-shapes.test.ts`, `tests/e2e/door-reads.e2e.ts`.

## Section map (base `94e3e574` → head)

Every base sentence is in the head text. `sentence-diff.txt` in this folder is the sorted sentence-set diff against base `a9bd0a45`. Its 20 `<` lines are the reference renames below, and its `>` lines are the new headings, reading lines, placeholders and fence lines.

| # | Old location | New location | Reference changes |
|---|---|---|---|
| M1 | SKILL `## Shared context` reading rule | same place | names questions (first research or exchange), shapes (creating a chart), round (after the first research and exchange, never at open), standing design |
| M2 | SKILL `## Shared context` "Decision rounds ... follow [questions]" | same place | link → round.md |
| M3 | SKILL `## Open` door-address paragraph, "this file, questions.md and handover.md" | same place | adds handoff.md, which now holds the Direct route's report line |
| M4 | SKILL `## Open` restart paragraph, sentence "They also restart before each leaf-review check ..." | handoff.md `## Handoff`, paragraph 2 | "They" → "Door-created consultants" |
| M5 | SKILL `## Open` signposts paragraph, "rules live in questions.md" | same place | → round.md |
| M6 | SKILL `## Drain` chart-order paragraph, last sentence "Under autopilot the drain takes only the handed list ..." | autopilot.md, own paragraph before "Under autopilot every handed chart takes the lifecycle route" | link → "per this file" |
| M7 | SKILL `## Take` seed-decision paragraph | same place | "shapes audit" → "handoff.md audit"; conflict link → round.md |
| M8 | SKILL `## Handoff` paragraph "Prepare the complete contracts ..." | handoff.md `## Handoff`, paragraph 1 | "using shapes" → "using this file"; autopilot.md link path |
| M9 | SKILL `## Handoff` paragraph "When peers are named, leaf writing ..." | handoff.md `## Handoff`, paragraph 3 | "leaf-review brief in questions.md" → "in this file" |
| M10 | SKILL `## Handoff` paragraph "Check destinations ..." | SKILL `## Handoff`, after the new handoff.md reading rule | none |
| M11 | SKILL `## Handoff` paragraph "Audit the proposed contracts ..." | handoff.md `## Handoff` | "preflight in shapes" → "in this file"; "shapes audit" → "handoff.md audit" |
| M12 | SKILL `## Handoff` presence check (paragraph, bash block, paragraph) | handoff.md `## Handoff` | none |
| M13 | SKILL `## Handoff` end-marker paragraph "On the direct route `Closed` ..." | handoff.md `## Handoff` | none |
| M14 | SKILL `## Direct route`, whole | handoff.md `## Direct route` | none |
| M15 | questions.md opening paragraph | round.md opening paragraph | "Read before presenting an operator round." → round.md's reading line. questions.md gets "Read before the first research or consultant exchange." |
| M16 | questions.md round template, shape and register paragraph, answer-rule paragraph, signposts-round paragraph | round.md, same order | none |
| M17 | questions.md `## Blind peer exchange` leaf-review brief paragraph | handoff.md `## Handoff`, after M9 | "shapes.md `## Preflight and validation`" → "handoff.md ..." |
| M18 | questions.md `## Blind peer exchange` merged-file paragraph, last sentence "Leaf review writes one line per finding ..." | handoff.md `## Handoff`, after M17 | none |
| M19 | questions.md `## Research`, rest of `## Blind peer exchange`, `## Optional measurement` | same place | none |
| M20 | shapes.md title and reading line | shapes.md "# Chart shapes", "Read before creating a chart." | rest of the paragraph unchanged |
| M21 | shapes.md CHART.md template `## Autopilot` lines | autopilot.md, fenced block after the pass-end paragraph | placeholder in the template names autopilot.md (G7) |
| M22 | shapes.md CHART.md template `## Direct attempt` body | handoff.md `## Direct route`, fenced block after step 7 | placeholder in the template names handoff.md (G7) |
| M23 | shapes.md "The CHART.md carries ..." paragraph, sentence "After valid handoff, append `Handed off` ... without moving it." | handoff.md `## Handoff`, after M13 | none |
| M24 | shapes.md `## Leaf files` paragraph "Each identity compared during intake resolves to one outcome ..." | shapes.md `## Chart records`, after the intake provenance paragraph (used at intake and the destination check) | none |
| M25 | shapes.md fork template | same place, plus `## Charting proofs` heading and placeholder after `## Findings` (G8) | none |
| M26 | shapes.md `## Handoff tree` up to `### seats.yaml` | handoff.md `## Handoff tree` | none |
| M27 | shapes.md `### seats.yaml` with its two paragraphs | shapes.md, end of `## Chart records` (G1) | none |
| M28 | shapes.md `## Leaf files` brief and design templates and the "Each design is self-contained" paragraph | handoff.md `## Leaf files` | "SKILL.md `## Handoff`" → "handoff.md `## Handoff`"; "shapes audit" → "handoff.md audit" |
| M29 | shapes.md design template `## Tie block` body (fields, builder steps, report evidence, reviewing-seat checks) | autopilot.md `## Tie block`, fenced (G4) | handoff.md's design template keeps the `## Tie block` heading with a placeholder naming autopilot.md |
| M30 | shapes.md `### readiness.yaml`, both yaml blocks, "Replace sample values ...", "A GitHub report has exactly one completion owner ..." | handoff.md `### readiness.yaml` | none |
| M31 | shapes.md `## Preflight and validation` | handoff.md `## Preflight and validation` | `[SKILL.md](../SKILL.md#handoff)` → `[handoff.md](#handoff)` |
| M32 | autopilot.md, the two `[questions.md]` links to the answer rule and the operator-answer conflict rule | same place | → round.md, where both rules now are |

Upstream `a9bd0a45` added door-open.ts text to SKILL.md `## Open`. That text is open-time and stays where it landed.

Mixed sentences kept whole under G5, in files read at open. Examples: Open's first-reply rule ("under autopilot the first reply follows autopilot.md"), Take's grant paragraph ("confirmed at handoff review"), the CHART.md `## Mode record` and `## Left open` template lines, and questions.md's exchange sentences naming autopilot drops.

## Criterion evidence

- C1, placement: the section map above and `sentence-diff.txt`, for the reviewing seat. The free check from the plan prints nothing on the head: `grep -n -x -E '#{2,3} (Handoff tree|Leaf files|readiness\.yaml|Preflight and validation|Direct route|Tie block)' skills/chart-issues/SKILL.md skills/chart-issues/assets/{questions,shapes,standing-design}.md` gives exit 1 and no lines.
- C2, read steps under No autopilot. handoff.md is read at the handoff step: the first leaf draft (the draft `readiness.yaml` in `## Take` included), the handoff review or an end marker, which every chart reaches. Every moved handoff sentence (M4, M8–M14, M17, M18, M22, M23, M26, M28, M30, M31) is used at or after that step. round.md is read after the first research and exchange, before the first round. Every moved round rule (M15, M16) is used in writing or reading a round. A conflict between operator answers is asked in a round, so its rule is read before that round. autopilot.md is read at open under autopilot, so the tie block (M29), the Autopilot record lines (M21) and M6 load at open in that mode and never under No autopilot. No reading rule names a conditional event.
- C3: `akrogon run-check --name c3-tests -- bun test ./tests/docs-links.test.ts ./tests/chart-shapes.test.ts` on `8619da52`: `check c3-tests: 0 .../check-c3-tests-1797110992508-4172032.log`, 21 pass, 0 fail. That includes "chart-issues section references name an existing heading in the file they name" and "handoff.md readiness.yaml example parses against readinessSchema", which were red in the plan's `criteria-red` run.
- C4, the recorded run, one paid launch per head:
  - `2d503ba8`, red: `check door-reads: 1 .../check-door-reads-1797110706804-3689624.log`. The test reported `+ "assets/round.md"`. `door-reads/steps.json` step 4 is `cat lifecycle-rules.md lesson-rule.md assets/questions.md assets/round.md` at open. Cause: round.md's reading rule said only "before writing the session's first round". Repaired in `94f35b0e` (plan.md `## Implementation notes`).
  - `94f35b0e`, green: `check door-reads: 0 .../check-door-reads-1797110804189-3709509.log`, 57 s.
  - `8619da52` (after the refresh changed SKILL.md `## Open`), green: `check door-reads: 0 .../check-door-reads-1797111081521-2481.log`, 82 s. `door-reads-3/read-before-first-exchange.json` holds `SKILL.md`, `assets/questions.md`, `assets/shapes.md`, `lesson-rule.md`, `lifecycle-rules.md`. The first ask is the signposts-research exchange. `absence.txt` holds `{"left":[]}`.

## Paid runs

- Grant: readiness `grants[0]` (`by: standing`, 2026-11-23), operation "the live run in done-criterion 4". Three launches, each one door plus one consultant in throwaway session `akr-e2e-door` with a scratch home and repo under `$TMPDIR/dr`. Each tier stop left nothing (`absence.txt` `{"left":[]}` in `door-reads`, `door-reads-2` and `door-reads-3`).
- Budget: `AKROGON_SESSIONS=4 AKROGON_SESSION_MINUTES=40`, the plan's figure. There is no `door-reads` history in `timings.jsonl`. Two planned sessions plus spare, and minutes far above the 68 s planning run.
- Second launch after the red: the free check of the repaired cause is SKILL.md:21 and round.md's reading line, which now say "never at open" and "after the session's first research and consultant exchange". The launch was a live-only diagnostic of an observation no earlier run had made: whether a door under the revised rule defers round.md past its first ask. It was green.

## Commands and results

| Command | Head | Result | Wall time |
|---|---|---|---|
| `akrogon verify` | `2d503ba8` | green | 2 m 53 s |
| `akrogon verify` | `94f35b0e` | green | 2 m 38 s |
| `akrogon verify` | `8619da52` | green: `check-test-1797111280976-261756.log`, format, typecheck and setup 0 | 3 m 16 s |
| door-reads tier, three runs | as above | red, green, green | 67 s, 57 s, 82 s |

## Refresh

- After `94f35b0e`, `origin/main` had moved to `a9bd0a45`. Prior base `94e3e574` → new base `a9bd0a45`. Prior head `94f35b0e` → new head `8619da52`.
- Conflict in `skills/AREA.md`'s chart-issues line, resolved keeping both sides: upstream's `door-open.ts` script entry and this leaf's asset list. After the refresh, C3, C4 and verify were rerun on `8619da52`, all green.

## Known limitations

- Whether a door reads a file early is the model's choice. The tier shows one green door per head on the fixture note (No autopilot, one created consultant). Other notes or harnesses are not observed.
- Old-name grep (lesson line 17): `docs/reference/files.md`'s chart row links `shapes.md` for chart records, which stays true. No doc or area file names a moved section.
- `docs/guide/08-hand-off.md` "On the Direct route" is the guide's own heading. It needs no change.
