# Intake: final-contract-check

## Scope

One chart for both handed reports, on the operator's word "consolidate". #200 is the buildable work: consultants check the exact contracts that get handed off. #198 is a dated reading for 2026-12-21 with nothing to build, so it becomes a pending step and its report stays open.

## Provenance

- GitHub: Tamdoma/akrogon#198
- GitHub: Tamdoma/akrogon#200
- Operator: 2026-12-11 message 1

## Source: Tamdoma/akrogon#198

# Pair-repair two-week reading: read B pair repairs across every repo 14 days after the release

Source: Tamdoma/akrogon#198
URL: https://github.com/Tamdoma/akrogon/issues/198

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

Chart `issues/chart/pair-repair` handed off two leaves on 2026-12-07:
- `issues/open/pair-repair/pair-repair-switch`: the `--pairs` log marker and two scoreboard lines.
- `pair-repair-rule`, blocked-by the switch leaf: B repairs code-plus-proof pairs in check.repair.

Operator 2026-12-07: "We'll run it everywhere immediately ... but we'll still keep the log so we know what happens after two weeks." The rule turns on in every repo at the release that carries both leaves, with no key and no trial gate. This issue is the dated two-week reading.

## Location

akrogon lifecycle: `skills/check-issue/SKILL.md` `## check.repair`, `akrogon phase --pairs`, `akrogon scoreboard`.

## Reproduction

The reading is due 14 days after the release that carries both leaves. The door records that date in a comment here.

1. In each registered repo, run `akrogon scoreboard --since <release date>`.
2. Read the B pair repairs line (slug, merge date, pairs per leaf) and A trips per merged leaf.
3. For any leaf with a `check.repair -> failed` row, also read its `review-B.md`. Pairs repaired in a visit that ends `failed` carry no `--pairs` marker.

## Expected behavior

Report to the operator, per repo:
- How many B pair-repaired leaves are 7 days past merge.
- Escapes traced to a repaired behaviour and its SHA: a repeat finding, a leaf-caused land red, or a post-merge fix of that behaviour. Conflicts, base reds and bare path touches are excluded.
- Leaf-caused land reds.
- A trips per merged leaf against the period before the release.
- The reviewing model per leaf.

The akrogon baseline is 0 leaf-caused returns in 45 leaves since 2026-11-23 (all six returns were conflicts). That is an all-leaf baseline, not a pair rate.

Nothing changes automatically. The operator decides what follows.

## Urgency

The rule is live everywhere, so an escape pattern would only be seen through this reading.

## Suspected cause

This is not a defect. It is a planned reading the door files at handoff (agent's view).

Evidence is the replay in `issues/chart/pair-repair/forks/replay.md` `## Charting proofs`. On A's shipped tests, B passed 19 of 20 and A's first repair passed 19 of 20.

One case to watch is replay case 15, where B rewrote existing expectations to fit its own output.

Related reports: none found ("pair repair trial", all states, limit 5).

## Source: Tamdoma/akrogon#200

# chart-issues hands off leaves that consultants reviewed only as drafts: nothing has them check the corrected final files

Source: Tamdoma/akrogon#200
URL: https://github.com/Tamdoma/akrogon/issues/200

Origin repo: withheld (private consumer repository)

Unverified intake.

## Observation

A semi-autopilot `/chart-issues` session with three consultants (B, C, D) handed off five leaves on 2026-12-11. Each consultant reviewed the scratchpad drafts once. The door merged their corrections, some of which changed contracts, wrote the files to `issues/open/` and started the first leaf. No consultant saw the corrected files.

The operator then asked whether the consultants had been consulted about the handoff files. Only then did the door run a check of the final files. Results:

- B: 1 of 5 leaves READY, 4 NOT READY.
- C: 1 of 5 READY, 4 NOT READY.
- D: 0 of 5 READY.

Findings included identity mismatches that could drop or wrongly link a person, ambiguous matching that could exclude real payments, and functions called across leaves without the input they need. The first leaf was already in `implement`.

## Location

Akrogon, the chart-issues skill, leaf writing before handoff: `skills/chart-issues/SKILL.md:83`. Related rule: `skills/chart-issues/assets/questions.md:66`.

## Reproduction

1. Run `/chart-issues` with named consultants.
2. Let them review the leaf drafts and return disagreements.
3. Have the door apply corrections that add a mechanism or change a contract.
4. Hand off. The written rule leads from correction to transfer with no further consultant check.

Seen once. Frequency not provided.

## Expected behavior

The operator's words: "They should be able to do this every time at the end." That is, consultants check the final handoff files at the end of every chart.

## Urgency

Builders can start on contracts with defects the consultants can already find. Here four leaves were still waiting on the first, so they had not started. Workaround: the operator asks for a final check by hand.

## Suspected cause

Supported hypothesis: `SKILL.md:83` defines one review, of the drafts, and then says the door corrects them and the corrected files are transferred. It names no check after correction. `questions.md:66` does require another check when a correction adds a mechanism or changes a contract, but that text is about fork rounds, and it says leaf review keeps its own trigger. Leaf writing defines no such trigger, so the last consultant look comes before the last contract change.

Contributing condition: `shapes.md:431` has the files read "as an implementer" before writing, without saying that the consultants do it, so the door that wrote the corrections may be their only reader.

Whose view: both. The operator suspected a systemic gap and the agent inspected the rule.

Files read: lines 63 and 83 of `SKILL.md`, 62 and 66 of `assets/questions.md`, and an excerpt of line 431 of `assets/shapes.md`, in the akrogon workspace. Its `SKILL.md` is identical to the installed release's.

Not inspected: the drafts were not compared with the final files, so some findings may have been in the drafts and missed at the first review rather than introduced by the corrections. Most findings predating the corrections would weaken this hypothesis.

Related reports: none found covering this. Searched Tamdoma/akrogon, all states: own reports since 2026-12-09 (limit 20), "handoff review peers", "leaf draft recheck" and "leaf writing" (limit 10 each).

## Source: operator 2026-12-11 message 1

I just pulled two issues. Look at them, consolidate them, and consult with all the active agents that are active right now in this herdr tab. They will be your consultants for this. Semi autopilot mode.

## Agent findings

Read by A on 2026-12-11. The reporting repo is withheld in #200 and akrogon is public, so this chart never names that repo, its client, its people or its services.

- F1. Neither seed holds an operator decision section. The quoted words in #200 are plain intake.
- F2. #198 is due 2026-12-21 (its own comment of 2026-12-07). Both pair-repair leaves are live since 2026-12-07 12:13Z. No code or text change is asked for.
- F3. The two reports share no outcome. One link exists: #198 compares A trips per merged leaf from 2026-12-08 to 2026-12-21 with the period before. A contract-quality change landing inside that window moves the same number, as do the review-rule change of 2026-12-10 and the new slot A model of 2026-12-11.
- F4. `skills/chart-issues/SKILL.md` `## Handoff`, the "When peers are named, leaf writing is a mandatory exchange" paragraph: draft, one peer review, A corrects, transfer. No later check. `assets/questions.md` `## Blind peer exchange` gives "A correction adopted after the check gets another check only when it adds a mechanism or changes the contract" and then "leaf review keep their own triggers"; leaf writing defines none.
- F5. In the reported session, the five drafts the consultants reviewed were 1.0 to 1.8 KB notes plus one shared 1.9 KB note. The handed-off files were newly worded. Drafts and handed-off files were compared: the terms behind most final-check findings are in the handed-off files and absent from the drafts. Examples: an undefined date setting (draft 0 files, handed off 2), a payment-label match (0, 1), a caller start-date rule (0, 1), a cross-leaf call without its input (0, 1), a link-queue rule (0, 1). At least one finding, a read that hides cancelled entries by default, was in neither text, so it was missed the first time. This answers #200's "not inspected" point: mostly new text, not a weak first review.
- F6. Same session, the three rounds after handoff: round 1 found 13 of 15 leaf verdicts NOT READY (B 1 of 5 ready, C 1 of 5, D 0 of 5), round 2 found 8 of 15 NOT READY with new failures the corrections brought in, round 3 found 15 of 15 READY with no new failure. Rounds took about 2 minutes each of consultant time.
- F7. Doors already re-check by hand now and then: 7 charts of about 50 handed off since 2026-11-28 hold a second leaf check (run-check-truth, seat-suite-fence here, five in another registered repo). All 7 found at least one contract defect, and seat-suite-fence's blocked the handoff: an adopted correction turned two kept tests red in a file the leaf does not own.
- F8. The operator guide states today's order in `docs/guide/08-hand-off.md`: drafts reviewed once, fixes applied, files written.
- F9. (B, E) The reported door also broke a rule it already had: the leaf-writing paragraph says "no contract is written a second time", and it wrote new text after the review. So the gap is both a missing rule and a rule that was easy to break.
- F10. (B) The leaf-writing paragraph names only `brief` and `design`. `readiness.yaml` is handed off unreviewed.
- F11. (C, D, E) The seven re-checks in F7 were run by doors that already had a reason to look, so they give no rate for the other charts.
- F12. (E) #198's comment says `--since 2026-12-08`, which misses the akrogon leaves merged on 2026-12-07 after the release went live.

## Source: operator 2026-12-11 message 2

This is worth it. Wait for the consumer agent to give you more insight so you can put it into the fix for this particular issue. He will file another issue and notify you.

## Source: Tamdoma/akrogon#202

GitHub provenance: Tamdoma/akrogon#202, mirrored by `akrogon pull` 2026-12-12T01:14:40Z as `issues/seeds/202-chart-issues-consultant-review-lets-plan.md`

# chart-issues consultant review lets plan mistakes through: four rewritten review prompts found no more than the implementer reading on 18 unseen handoffs, extra fresh slots nearly doubled the catch

Source: Tamdoma/akrogon#202
URL: https://github.com/Tamdoma/akrogon/issues/202

Origin repo: withheld (private consumer repository)

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-12)

The operator, after the tests below: "Yes, this should be the solution. Make it the operators' choice."

Decided:

- D1. Consultants check the final leaf files, the ones that will be handed off, not only the drafts. After a fix to those files, every task the fix touches is checked again before handoff. (This is the fix for #200.)
- D2. Every consultant slot gets the same review instruction: today's implementer reading (`shapes.md:431`: each criterion can be fulfilled within its task and dependencies, cross-leaf promises have an owner, binding decisions have a home, and what would make the builder guess, build something wrong, be unable to prove a criterion, or mix up a person, message or money). No cap on the number of findings and no word limit, each slot in a fresh context. The number of slots stays the operator's (one or more, same model with fresh context allowed). More fresh slots is the lever that measurably finds more.
- D3. The door checks each returned finding against the whole task, not only its quoted line, before changing a contract, and keeps a finding that only one slot reported.

Not in scope: a new or longer review prompt, giving each slot a different question or role, debate between slots, and voting findings out.

Done when: the chart-issues leaf-writing step names the final-file check with the recheck after fixes, the review instruction and its no-cap rule, and the door's per-finding check, and a chart run with any number of consultants follows it.

## Observation

Plan mistakes reach builders even when consultants review the leaf files. To find a review instruction that catches more, the same handed-off leaf files were reviewed by fresh slots (claude-fable-5-2 medium, gpt-6.2-astra high, gemini-4-neon high) with different instructions. A finding counted as a real mistake only when independent judges (claude-sonnet-5-5 and gpt-6.1-sol) accepted it, and duplicates were grouped. Plans and pass marks were locked with hashes before each run.

Round 4, 18 handed-off projects none of the idea writers had seen, 270 reviews, 4,038 findings, each finding judged four times (two judges, two passes), real = at least 3 of 4 votes. Distinct real mistakes found, summed over the 18 projects:

| Instruction | 3 mixed slots | One slot (claude / codex / agy) | Findings per review | vs today's, p |
|---|---|---|---|---|
| Today's implementer reading, no cap | 58 | 31 / 37 / 29 | 13.6 | - |
| Today's + follow states and timing, guard missing on a sibling path | 58 | 35 / 32 / 34 | 22.8 | 0.79 |
| Today's + change one fact a rule allows and check the promise | 54 | 30 / 31 / 30 | 15.0 | 0.52 |
| Builder questions + apply two rules to one case in order | 51 | 25 / 27 / 33 | 12.1 | 0.32 |
| Today's + cross-check every line touching the same thing, cap 12, skip rare timing | 45 | 27 / 20 / 27 | 11.2 | 0.03 (worse) |

Earlier rounds: on 3 other unseen projects, three questions in one prompt scored 7.59 against 6.93 for today's (p = 0.15) with 70% more findings, one question per slot scored 6.00, and another rewrite scored 5.37. A prompt written around one project's known later mistakes scored well there and did not carry over.

What did move the result: fresh slots. One slot found about 31 real mistakes over the 18 projects, three mixed slots 58. Same pattern in every round.

## Location

Akrogon, the chart-issues skill, leaf writing before handoff: `skills/chart-issues/SKILL.md:83`, the implementer reading in `skills/chart-issues/assets/shapes.md:431`, peer briefs in `skills/chart-issues/assets/questions.md:62`.

## Reproduction

Test material is kept in the private consumer repository (packets, prompts, locked plans, judge votes and scoring scripts). Not public.

## Expected behavior

See the operator decision.

## Urgency

Mistakes a consultant could find reach builders and later leaves. Workaround: the operator asks for a final check by hand and the door writes the review brief itself, which in the observed session added a cap of 12 findings and a 450-word limit.

## Suspected cause

Supported hypothesis: the skill defines one consultant review, of the drafts (`SKILL.md:83`), and does not state the review instruction or its limits, so the door writes them per chart. In the observed session the door-written briefs capped findings (55 of 60 answers in one test had exactly 12) and the corrected final files got no consultant look until the operator asked (#200).

Whose view: both. The operator chose the fix after the tests. The agent ran them.

Files read: `SKILL.md:83`, `assets/shapes.md:431`, `assets/questions.md:62,66` in the akrogon workspace, identical to the installed release.

Not inspected or would disprove: the judges see only text and may reject mistakes that need outside evidence. The answer key holds only mistakes some review found, so mistakes every review missed are invisible. All projects had already passed one review.

Related reports: #200 (no check of the corrected final files; D1 settles it), #201 (same session, different defect). Searched Tamdoma/akrogon, all states: own reports since 2026-12-10 (limit 20), "leaf review consultants" (limit 8).

## Source: operator 2026-12-12 message 1

Full autopilot mode, I agree with those results, we need implementation. Full autopilot mode, manual route (you do it yourself).
