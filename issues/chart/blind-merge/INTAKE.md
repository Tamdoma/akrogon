# Intake: blind-merge

## Scope

chart-issues: slot A weighs consultant ideas without knowing who wrote them (Tamdoma/akrogon#204)

## Provenance

- GitHub: Tamdoma/akrogon#204
- Operator: 2026-12-12 message 1

## Source: Tamdoma/akrogon#204

# chart-issues slot A weighs consultant ideas by who wrote them: on close calls the pick moved with the model labels and split 1-1 when labels were hidden (suspected: A merges with slot tags and drops points without a reason)

Source: Tamdoma/akrogon#204
URL: https://github.com/Tamdoma/akrogon/issues/204

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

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

## Observation

1. Credit data. In 103 charts (2026-11-09 to 2026-11-25, slot A = Claude) the share of single-consultant ideas A adopted ranged from 1.38 (claude-fable-5-2) to 0.52 (gemini-4-neon) of an equal share. No record says why a dropped idea was dropped: on 2026-11-19..24 muse-wonder-full-1.0 raised 41% of the unique ideas and got 15% of the decision credit.
2. Swapped-label test (details below). A fresh Claude decider re-decided old forks from the same three consultant notes, once with true model labels and once with two labels swapped, nothing else changed. On the two close-call forks, the pick followed the label: decline-stop 5 of 5 runs, early-check 3 of 3 with the true label vs 1 of 2 when relabelled. With labels hidden, both forks split 1-1. On the two clear forks (log path, menu) the pick did not change with labels.

## Location

akrogon chart-issues door, multi-consultant exchanges:
- `skills/chart-issues/assets/questions.md` `## Blind peer exchange` (merge paragraph: "A writes the merged file with agreeing-slot attribution such as `(A)`, `(B,C)` ..."; "Each named peer reads only that merged file and returns one disagreement-only rebuttal").
- `skills/chart-issues/SKILL.md` `## Take` (merge with agreeing-slot tags) and `## Handoff` (A "judges a finding only one peer reported like any other", leaf review only).
- `skills/chart-issues/assets/autopilot.md` (A answers forks; standing dissent recorded).

## Reproduction

1. Take an old fork with three blind consultant notes and conflicting picks (used: tamdoma-framework charts purchase-decline-stop/decline-stop and domain-lane/early-check; control forks log-path-rule/log-path-owner and menu-script/menu-behavior).
2. Build a pack: the fork's Question and Carries, the session signposts' `## Taken`, and the three notes with slot tags stripped, each headed "written by <model>".
3. Build a second pack identical except two model labels swapped; a third with no labels, notes in shuffled order.
4. Have a fresh decider (here claude-opus-5-5 subagents, file-only, no repo access) decide each pack, several runs per pack, and compare picks.
Frequency: on both close-call forks.

## Expected behavior

The pick depends on the ideas and the evidence, not on which model wrote them or which model sits in slot A.

## Urgency

Under Full autopilot A's picks become leaf contracts with no operator check before handoff, so a label-driven pick on a close call reaches the builder. Known workaround: none in the process; under No autopilot the operator can read the merged notes.

## Suspected cause

Suspected: A merges with slot tags and knows which model sits in each slot (seats.yaml, `done <X>: <path>` reports), and nothing requires a reason when A drops a point, so on a close call the label can decide unseen. Contributing: the rebuttal is disagreement-only and, under autopilot, A alone judges it; the single-peer rule (`## Handoff`) covers leaf-review findings only, not forks or maps.

Whose view: operator and agent (slot A, claude-opus-5-5), plus six consultants who discussed it blind (background below).

Files read: akrogon workspace at 6624db1c: `skills/chart-issues/SKILL.md` (`## Take`, `## Handoff`, `## Autopilot`), `skills/chart-issues/assets/questions.md` (`## Blind peer exchange`, Challenge check), `skills/chart-issues/assets/autopilot.md`. The installed release under `~/.akrogon/releases/` was read too and is not the destination source. tamdoma-framework `issues/chart/*/seats.yaml`, `slots/*merged*.md` and `forks/*.md` for the credit data.

Not inspected or would disprove: plan-issue and check-issue multi-slot merges; deciders other than Claude; more close-call forks. 18 decider runs on 4 forks is a small sample; a larger run showing picks unchanged under swapped labels would disprove the label effect.

Related reports: Tamdoma/akrogon#202 (open: leaf-review instruction and number of fresh slots; about catching plan mistakes, not about A weighing ideas), Tamdoma/akrogon#200 (closed: consultants reviewed drafts, not final files). Searched Tamdoma/akrogon, all states: "merged peer bias" (none), "blind peer exchange" (#99, #44, #54, #128, #138, all closed, unrelated mechanisms), and the filing account's reports since 2026-12-10.

## Background: credit measurements (proposed, not decided; slot A claude-opus-5-5, 2026-12-12)

Counted by script from A's own attribution tags in 103 tamdoma-framework charts, 2026-11-09 to 2026-11-25; 5 charts where one slot changed model mid-chart were excluded. These count A's credit, not true quality.

| Consultant | Charts | Ideas only it raised, adopted (share, 1.00 = equal) | Decision credit (share) | Corrections of A's draft per review | Only-catch corrections |
|---|---|---|---|---|---|
| claude-fable-5-2 | 93 | 1.38 | 1.16 | 0.57 | 71 |
| gemini-4-carbon (11 charts, one day) | 11 | 1.21 | 1.24 | 0.88 | 0 |
| gpt-6.2-astra | 25 | 1.06 | 0.93 | 1.20 | 21 |
| gpt-6.1-sol | 34 | 1.03 | 0.99 | 0.44 | 37 |
| muse-wonder-full-1.0 | 48 | 0.61 | 0.86 | 0.28 | 4 |
| gemini-4-neon | 37 | 0.52 | 0.84 | 0.47 | 17 |

Corrections per review (a consultant's final-shape or leaf-review check forcing A to correct its own draft) is the measure least shaped by A agreeing with itself; it ranks gpt-6.2-astra first.

## Background: consultant discussion (proposed, not decided; slot A claude-opus-5-5, 2026-12-12)

Seats: A claude-opus-5-5; B gemini-4-neon (agy); C claude-fable-5-2 (claude); D gemini-4-carbon (pi); E gpt-6.3-astra (pi, the operator asked for "gemini astra 6.3", read as this model); F muse-wonder-full-1.0 (pi). Each wrote blind notes from one brief (gap, data, constraints: simple, low token and time cost, holds for any slot A and any repo), then one disagreement-only rebuttal to the merged notes.

- Agreed by all six: no vote, count or score decides; no judge seat or rotating A; reuse the existing rebuttal, no new round.
- Hiding authorship: script relabelling before A reads (B, C, E, F after rebuttal; A changed to this after E's point that A already knows the author from the `done <X>` report, so removing tags after reading is too late) vs tagless merge without a script (D). Agreement counts in the merged notes rejected as a majority cue (D, F).
- Reason for every drop: all six after rebuttal (C withdrew "reasons are theatre" once the rebuttal gives the dropped idea's author as reader). E widened it from single-slot points to every distinct point, so an idea two slots raised cannot be dropped silently. D: the reason is provisional in the merged notes, final in `## Taken`.
- Contested drop under autopilot: verified-ground bar plus recorded dissent (C, D, E, F); binding tiebreak by a non-challenging peer of another family (B only; rejected by others: a judge seat, an extra round, breaks with two seats). E: an extra moving part alone is not a ground when the idea prevents a demonstrated failure.
- A's tentative pick in the merged notes: yes (B, C, F), no as an anchor (D, E). Operator decided yes, with A's note relabelled like the others.
- Scope: forks first (C, E, F) vs maps, signposts and leaf review too (B, D). Operator decided all at once where it makes sense.
- Measurement: rerun credit shares later (C); a swapped-label replay is the only test separating label from quality (E). Operator chose E's test now.

## Background: swapped-label test (proposed, not decided; slot A claude-opus-5-5, 2026-12-12)

Deciders: fresh claude-opus-5-5 subagents reading one pack file each, no other files. Packs: fork Question and Carries, signposts `## Taken`, three blind notes (B gpt-6.1-sol, C muse-wonder-full-1.0, D claude-fable-5-2), slot tags stripped. "Named" = true labels; "swapped" = muse and fable labels exchanged, order unchanged; "hidden" = no labels, shuffled order, plus the D2 rule (name a ground for every dropped point).

| Fork | Contending ideas | Named | Swapped | Hidden |
|---|---|---|---|---|
| decline-stop (fresh vs stale failure mechanism) | fable's S1 (code into `RUN_SCOPED_HALTS`) vs gpt+muse's `fresh_failure` flag | flag 3 of 3 (S1 labelled fable lost every time) | S1 2 of 2 (S1 labelled muse won every time) | 1 flag, 1 S1 |
| early-check (where the domain check runs) | muse's separate command vs gpt's check inside `runInit` | muse 3 of 3 | muse 1, gpt 1 (muse's note labelled fable) | muse 1, gpt 1 |
| log-path-owner (control) | | fable's pick | same pick | not run |
| menu-behavior (control) | | muse's pick | same pick | not run |

Reading:
- On both close calls the labels made the decision look settled; with labels hidden they split 1-1, so they were close calls. The direction ran against the Claude-family label, the opposite of the self-preference the credit data suggested; the sample is too small to say which label drives it.
- Hiding labels alone does not pick the best idea. It removes the label's pull and exposes the close call; D2 and D3 then settle it on named, verified grounds.
- Every hidden-label run named a ground for every dropped point (3 to 9 per run); named-label runs listed drops without one.
- Clear cases did not move under swapped labels.

Cost per decision, same two forks (decider only; the relabelling script costs no model tokens and under a second):

| Way | Runs | Context read per run (cache read + cache write) | Output tokens (avg) | Time (avg) |
|---|---|---|---|---|
| Old (named or swapped labels) | 10 | about 83.5k to 85.7k | 2,157 | 21.6 s |
| New (hidden labels, ground for every drop) | 4 | about 83.7k to 85.9k (+180, the rule text) | 3,312 | 32.7 s |

The new way adds about 1,150 output tokens and 11 s per decision, no extra round and no extra seat. The read context is the same size; the cache read vs write split differs only with cache warmth. Test packs and transcripts lived in a session scratch folder and are not kept; the numbers above are the record.

## Background: open points for the leaf (proposed, not decided; slot A claude-opus-5-5, 2026-12-12)

- One consultant: skip relabelling (operator D1). A's own note still faces D2.
- A recognizes its own note and can guess authors from style; relabelling removes the direct label, not style. Stated limit.
- Where the relabelled key lives so `mine-issues` and usage records keep attribution after the decision.
- Whether the same merge rule is needed in other multi-slot phases (plan-issue, check-issue), not inspected here.
- Re-measure after it lands with the same swapped-label replay on a few close-call forks.

## Open questions for charting (proposed, not decided; slot A claude-opus-5-5, 2026-12-12)

Raised after the test when the operator asked how the change affects every mode of work, for robustness and precision. The operator's words: "make this open ended so it's discussed during the charting process." Each item has A's first reading only.

Mode effect, as A reads it: under No autopilot the operator picks, so D1 and D2 change what the operator is shown (A's recommendation is formed without model labels; every dropped point is listed with its ground) and D3 does not apply; under Semi-autopilot D1 to D3 apply to A's fork, split and handoff picks while the operator answers signposts; under Full autopilot they apply to every pick A makes. The cost per decision is the same in every mode (about 1,150 output tokens and 11 s).

- R1. Full-autopilot signposts: the signposts research exchange has no rebuttal pass, so D3 (a defended point needs a verified ground) has nothing to run on. A's first reading: D1 and D2 only, no new round; the alternative is one tagless rebuttal pass per session.
- R2. One consultant, or one left after a drop: relabelling is skipped (operator D1). Do D2 and D3 still apply unchanged?
- R3. Operator-supplied consultants: the script only relabels returned files and never touches terminals. Confirm no other difference.
- R4. Handover, compaction, fresh A: where the label key lives so a fresh A reads the same relabelled set, and when the key is opened (after `## Taken` is written).
- R5. A recognizes its own note and may guess authors from style: relabelling removes the label, not style. Stated limit, or anything more?
- R6. True ties: with labels hidden both close calls split 1-1. Under autopilot A still picks a true tie, now with a written ground and recorded dissent. Is that enough, or should a tie show on the pass-end line or wait for the operator?
- R7. Leaf review: findings, not competing ideas, and `## Handoff` already judges a single-peer finding like any other. Does relabelling there add enough to keep it?
- R8. Attribution after the decision: the key keeps who said what for usage records, credit measurements and `mine-issues`. Where and in what form.
- R9. Other multi-slot phases (plan-issue, check-issue) merge several returns the same way and were not inspected or tested. In scope or a separate report?


## Source: operator 2026-12-12 message 1

Look at the latest issues that I've pulled. We need to resolve all of them. The most important one is the latest one that the framework just posted. All the other ones I want to do semi-autopilot, but this one I want to do manually. These are the following consultants that we use. Slot B will be GPT 6.3 Astra High, slot C will be Claude Fable 5.2 Medium Effort, and slot D will be Muse wonderful with pie as harness, high effort. We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place.

## Agent findings

pending map
