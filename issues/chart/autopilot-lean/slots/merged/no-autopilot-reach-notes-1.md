# Merged: no-autopilot-reach-notes-1

Batch relabelled (keys/no-autopilot-reach-notes-1.b64). Returns: -l6, -o0, -u2, -v6. Merged 2026-12-12 by A.

## Measured figures

- Door context before the first map brief: 203,514 at call 44 (this session), 200,243 (morning No autopilot session); first call 61k to 63k [l6]. This session 214,223 before its map, phase-log-eacces 191,578 [u2 v6].
- A fresh door after a handover sent its first map brief at 111,779 context, after 9 calls and 46 s; those calls wrote 88,680 cache tokens [l6 o0].
- Compaction in blind-merge at 366,100 down to 104,414, rewriting 82,281 then 131,522 cache tokens over ten calls, between the last fork answer and the handoff approval [l6 u2]. This session is at 364,280 with no compaction yet [l6].
- Reset helper: 0.45 s after the turn ends, waiting 1.7 to 7 s for the end [l6].

## Q1 Clean start in No autopilot

- After the signposts round, in every mode [l6 u2 v6]. Effect had it applied: 5.1M to 5.8M context removed per session (23 to 24%), 20 to 21% net of the reload [l6]; 7M to 16M estimated [u2]. Operator sees: the screen clears once, about 46 s to the map; the round stays in forks/signposts.md [l6 u2].
- Priced effect [l6]: the reload writes at the double rate, so the priced gain is about 1 to 2% of the door's cost unless the reset keeps the session from a compaction (one compaction about 263,000 priced units). This session would sit near 272,000 instead of 364,280.
- At entry to a used session: yes [u2 v6]; no [l6 o0]. Against: no measured No autopilot case (the operator ran /clear before the morning door), and when the operator asks the door to chart what was just discussed the conversation is the intake [l6]; "used session" does not tell an old chart from the operator returning to answer the current one [o0]. For: codex-worktree-guard started at 301,961 against a fresh 110,495 (an autopilot chart) [u2]; detection by the transcript path appearing in an ended chart's seats.yaml, no reset when entering by a handover start prompt [u2].
- Never, the lock kept [o0]: no new interruption; the operator can scroll back to the round and correct in place; 79,799 at one call is a chart-switch figure, not the proposed boundary.
- Pitfalls:
  - A correction came 25 s after a pick in this session; on `superseded` the handover entry stays unconsumed mid-chart, so the old session must consume it and continue (stated rule and test) [l6].
  - A follow-up in the fresh session refers to the screen ("that s6"): fresh A reads the whole signposts record, Question and Taken [l6].
  - Door probe results from the signposts phase: written to the record's findings before the reset, or repeated and counted by the bench [l6].
  - Typed, unsubmitted text is lost at the clear (handover.md limit) [l6 o0]; one printed line before the reset can warn, which is new operator-facing text under 6a [l6].
  - Reset only after every signposts question has an answer recorded and the summary is printed [u2].
  - The operator's full signposts reply copied verbatim into INTAKE.md and chat-only instructions into the handover entry [u2 v6].

## Q2 Rules by trigger in No autopilot

- Every mode [u2 v6]; autopilot only [o0]; no mode [l6].
- Size of the saving differs: rarely used dedicated sections 8,521 bytes (`## Direct route` 4,621, `## Tie block` 3,900), about 2,100 tokens, 1 to 2% of door context [l6]; seed-decision paragraphs 3,950 bytes [o0]; about 26.8 KB counting seed, grant and proof paragraphs in SKILL.md and shapes.md [u2]. The figures disagree; checked in the rebuttal.
- Firing rates: direct attempt 33 of 207 [l6] or 39 of 205 [u2] charts; seed decision 19; tie block 2 of 205 [u2]; grants in 31 of 357 leaves [l6] or 40 of 205 charts [u2].
- Against: a missed trigger is a rule silently not applied, the loss the operator refused; six bench pairs fire each trigger at most once [l6]; the phase rule already exists and A does not follow it [l6 v6]; "this work needs a grant" and "offer direct" are judgments knowable only after reading the rule [o0]; the direct refusal list is read at every handoff review, so only its steps can move [l6 o0].
- For: gates stay inline (direct eligibility, the operation-proof definition), only the playbooks move; a seed-decision heading is observable by the open script [u2 o0]; one loading path for all modes [u2 l6].
- Operator sees nothing change in every option [l6 o0 u2].

## A's current leaning

Q1: after the signposts round in every mode, with the superseded rule, the full-record read and probe results written first; at entry to a used session in every mode only after the operator's words are copied into INTAKE.md, detected by an ended chart's seats.yaml holding the transcript path. Q2 (changed from my note after o0 and l6): in every mode, move only text whose trigger a script observes or an operator pick fires (seed-decision handling when the open script finds the heading, direct-route steps after the operator picks direct, tie block under autopilot); judgment gates stay loaded at their phase.

## Not carried

- Never in No autopilot [o0]: leaves about 20% of door context and the compaction near 366,000 in place.
- Trigger loading by text instruction alone [none]: the phase rule shows A does not follow one.

## Open

- Which unit decides Q1: context tokens or price [l6].
- Whether a line printed before the reset is wanted (new text under 6a) [l6].

## Rebuttal: no-autopilot-reach-rebuttal-1 (2026-12-12)

Batch relabelled (keys/no-autopilot-reach-rebuttal-1.b64): -t3, -w4, -y0. The first send carried empty briefs (a failed edit by A); all three were resent and answered the written brief.

- Q1 effect [y0 t3]: without a reset the door compacts near 366,000, 57 to 85 calls after the round; one reset removes at most 5.2M to 7.5M, and in a longer session the running saving moves between about 0.5M and 5.2M. The figures are counterfactual estimates, not measured savings. Outcome: carried; the round states the saving as a range that depends on session length.
- Q1 price [w4 against l6]: the 1 to 2% priced figure did not count the smaller reload after rule-split; w4 estimates 10 to 20%. Outcome: contested, both shown; the bench reports the measured figure.
- Q1 entry reset in No autopilot [y0 t3 w4]: the one measured case in six days (2026-12-06, 485 calls, 169,294 context) is the case where it loses the intake: an attached image and "I was wondering if we could also optimize this par…", pointing at the conversation. The INTAKE copy keeps neither. Outcome: A's leaning changes: no entry reset in No autopilot.
- Q1 "never" [y0]: the lock door-cost/forks/carry-rules.md:21 is reopened only by the operator. Outcome: carried as the lock-kept option.
- Q1 re-read [w4 t3]: "that s6" was recorded against split, not signposts; fresh A reads `## Taken` and `## Needs` of the signposts record and every fork answered in the session, and opens `## Question` only when a follow-up names a printed option absent from Taken. Outcome: carried.
- Q1 warning line [w4]: the existing footer `Next: none handover queued to a fresh A in <address>` already prints before every handover. Outcome: no new line. Typed, unsubmitted text is lost at the clear [t3]: stated as a remaining loss.
- Q1 proof [y0]: the bench never runs the superseded path. Outcome: carried: the clean-start leaf proves the superseded case on the fixture door and one narrow live reset after a printed round.
- Q1 Full autopilot [w4]: after autopilot-record the signposts round may add only 15k to 25k, so a reset after it could lose there. Outcome: finding for the clean-start leaf under 3a, not this fork; the leaf's live check reads the context at that boundary.
- Q2 size [w4 y0 t3]: the leaning moves 9,056 bytes [y0] to 14,290 [w4], about 1,600 to 4,800 tokens, under 1% to about 2% of door context; 26.8 KB counted the kept judgment gates. Outcome: carried.
- Q2 triggers [y0 t3]: the tie block's trigger is A's own judgment, and the direct-route steps need a new script step (step 1 writes files before `akrogon direct` runs); a seed-decision heading inside a fenced example does not count, and a decision appearing later on a mirror must also fire [t3 w4]. Outcome: A's leaning changes: no trigger loading in any mode.
- Q2 tie block [w4]: used only under autopilot (assets/autopilot.md:19, the only reference). Outcome: it moves to the autopilot-only file as part of rule-split's split by mode, not as a trigger; No autopilot never uses it.
- Q2 grants, fixtures, secret save as mechanical triggers [w4]: 3,291 bytes. Not carried: the needs row is written by A's judgment at the signposts round, so the trigger inherits the judgment; the saving is under 1%.

## A's leaning after rebuttal

Q1: a fresh start after the answered signposts round in No autopilot, reading Taken and Needs; no reset at entry to a used session in No autopilot. Q2: no trigger loading in any mode; the tie block moves with rule-split's mode split.
