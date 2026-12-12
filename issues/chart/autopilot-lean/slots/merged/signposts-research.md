# Merged: signposts-research

Batch relabelled (keys/signposts-research.b64). Returns: signposts-research-i8.md, -j0.md, -k4.md, -l6.md. Merged 2026-12-12 by A.

## Points

- P1 [i8 j0 k4 l6] A's spend is carried context times calls: 52 to 83 calls at 174k to 231k average context, 9M to 16.6M cache-read tokens against 46k to 89k output per chart (pair-repair-cleanup, deferred-triggers, codex-worktree-guard USAGE.md lines 14 to 21). Price-weighted, about 55% cache read, 15 to 20% cache write, 25 to 30% output [i8, derived from prompt-caching rates, not a bill].
- P2 [i8 j0] A new chart handed to an A session that already ran a chart starts on the old context: codex-worktree-guard started at 301,961 and ran 34 calls at 302k to 365k until compaction, about 11M of 17.9M context tokens; codex-transcript started at 165k. Cause: SKILL.md `## Handover` resets only at a mid-Drain switch, never at pass end (lock door-cost/forks/carry-rules.md:21 "never at session end"). Checked: both USAGE.md line 10 name transcript a476483e.
- P3 [i8 j0 k4] Process text is 167 KB, about half of the tool-result characters a fresh A reads, carried for every later call (46 to 50% [i8]; A reaches 110k context before chart work [j0]).
- P4 [j0 i8] Plumbing calls run at full context: hc wait wakes (7 to 13 per chart), per-seat duplicate brief writes, transcript lookups, column helper, relabel, two usage runs; 25 to 45% of A's calls. A deterministic helper could do several in one call. Reading rule batches reads for consultants, not A [i8 R4].
- P5 [i8 j0, checked] The full fork round the rule demands under autopilot was not written in the 2026-12-12 charts: fork files hold no Research, Pitfalls or Challenge lines (grep 0 in unknown-process.md, deferral-carrier.md, removal.md); only signposts.md holds them (13 each). No `breach:` line records the gap. Saving from dropping fork-round shape is near zero against practice; the rule and practice disagree.
- P6 [i8 j0 l6] The Full autopilot signposts round is the one full-shape round written: 10 to 12 KB with six drawings, about 4,865 output tokens, a verbatim copy in every chart, plus one research turn per consultant. Under Full autopilot no human reads it when written; under Semi the operator does.
- P7 [i8 j0 l6] Consultant passes catch real defects: leaf review 30 of 31 [i8] or 43 of 43 [j0, four charts] findings fixed; final-shape checks changed shapes before record; map rebuttal corrected "18 refusals" to four [l6]. Earlier: 78 of 81 rebuttals carried a disagreement (chart-cost/CHART.md:23). Each reviewer caught things the other missed [i8].
- P8 [i8 j0] Earlier locks closing the cheapest-looking cuts: "every blind step stays", "no prose caps", handover "never at session end" (door-cost 2026-10-26); relabel on every 2+ batch (blind-merge 2026-12-12); "we should not omit any elements" of a round (round-rewrites); "runs every step it runs today" (autopilot).
- P9 [i8 k4 l6] Quality definition fork: the step's function (independent views, surfaced disagreement, pick with reason and dissent, fresh contract review, proofs) or today's files. l6 adds: a final contract alone cannot show a rejected alternative or contradicting lock was weighed, so the decision record stays.
- P10 [i8 k4 l6] Reader fork: who reads an autopilot record later (operator audit, grader, fresh A after handover, leaf seats). Options: full round kept, decision record only, full shape only for flagged picks.
- P11 [i8 j0 k4 l6] Proof of no quality loss: function checks plus a reviewing seat's reading; or a paid replay of a past chart compared by a reviewing seat; or watching downstream Fix rates. i8: remove one component at a time (Anthropic harness-design post), a bundled cut cannot be told apart.
- P12 [i8 j0 k4 l6] No autopilot scope: shared text (questions.md shapes) holds in every mode. Options: override in autopilot.md only; split files so autopilot loads less while No autopilot reads the same rules; change shared shapes.
- P13 [j0] Consultant context snowballs across exchanges in a chart (B 43k to 95k, C 82k to 156k average); restart before leaf review then pays 101k to 109k cache creation for C.
- P14 [i8] USAGE.md does not count subagents: a cut that moves reading into a subagent shows as a saving without being one.
- P15 [j0] A 1-fork chart ran six consultant exchanges (map, map-rebuttal, notes, rebuttal, final-check, leaf-review) in two charts and four in a third; whether the fork notes add catches beyond the map on a 1-fork chart is untested.
- P16 [i8 l6] Outside practice: one writer, clean-context read-only reviewers pay (Cognition 2025/2026, Anthropic harness design 2026-03); debate past one or two rounds gives diminishing returns (Smit et al. ICML 2024); KV-cache hit rate and a stable prefix are the main cost lever (Manus 2025-07); smallest high-signal context (Anthropic context engineering 2025-09).

## A's current leaning

Quality is the function: every consultant read and check, every proof, every pick's reason, rejected options and dissent stay. The largest saving is carried context (P2, P3) and plumbing calls (P4), not files. Round shape follows its reader. Consultant passes unchanged this chart.

## Not carried

- Price-weighted reading in skill or script [i8 M6b]: lock "tokens and minutes only, no model name or price in script or skill" (chart-cost/forks/proof-of-saving.md).
- Dropping relabel keys and merged notes under autopilot [j0 option 3b]: lock blind-merge 2026-12-12, two days old, and the operator's new words name file ceremony for an absent operator, not grading.
- Scaling depth per chart by A's judgment [i8 M9b]: conflicts with "every blind step stays"; kept as a question only if the operator reopens that lock.
- Separate wall-clock-first priority [j0 1]: the operator asked for tokens; minutes stay a reported figure.

## Open

- Whether the operator reads full rounds after a pass (only the operator knows).
- Whether the "never at session end" lock covers an autopilot pass start.

## Positions differ

- j0 sees plumbing scripts as the largest zero-risk lever; i8 ranks carried context first and calls second. Both agree written text is the smallest layer.
