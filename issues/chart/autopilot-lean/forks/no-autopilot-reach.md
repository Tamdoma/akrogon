# How far the savings reach into No autopilot

## Question

Q1. Clean start in No autopilot. Under Semi and Full autopilot A starts a fresh session (door-reset.ts, the existing handover) after the signposts round and when a new pass starts in a used session (signposts 3a). In No autopilot that reset is visible: the operator's terminal clears and a fresh session continues with the operator's instructions copied verbatim. Options: a fresh start after the signposts round and at a new pass in No autopilot too; only at a new pass on a used session; never in No autopilot (today, lock "never at session end", door-cost/forks/carry-rules.md:21).

Q2. Rules loaded by trigger in No autopilot. Rule-split defers handoff rules to handoff in every mode (phase order, every rule still read). Rarely used rules (direct route, seed decisions, grants and fixtures, tie block) can also be loaded only when their trigger fires. Signpost 6a says No autopilot "still reads every rule it reads today". Options: trigger loading in every mode, each trigger hung on a step the door already runs or a script that prints the read; trigger loading under autopilot only, No autopilot reads every rule at its phase.

### Carries

- Signposts Taken (forks/signposts.md): 3a reopens the reset timing for autopilot passes; 6a with the door's reading; operator words "is it possible to cut the costs down even for manual mode where I'm fully involved?".
- Split Taken (forks/split.md): leaves clean-start and rule-split.
- Map (slots/merged/map.md): L2 and L2b (clean start, post-signposts reset, 2x one-hour cache write), L3 (phase order against trigger loading), rebuttal lines on L2b and L3; this session reached 214,223 context before its map.
- Handover rules: skills/chart-issues/SKILL.md `## Handover`, assets/handover.md.

## Findings

Notes, rebuttal and outcomes: slots/merged/no-autopilot-reach-notes-1.md (batches no-autopilot-reach-notes-1 and no-autopilot-reach-rebuttal-1, relabelled).

## Taken

Operator, 2026-12-12, verbatim: "1a 2a" (round reprinted in plain words on "elid").

Taken: Q1 1a, Q2 2a.

Binding decisions:
- In No autopilot A starts a fresh session after the answered signposts round, by the existing handover (door-reset.ts), once per door session; the lock "attended handover at chart switches only" (door-cost/forks/carry-rules.md:21) is reopened for this one boundary by the operator's answer. No reset at entry to a used session in No autopilot.
- The reset runs only after every signposts question has an answer recorded and the summary is printed; the operator's full reply is in INTAKE.md and chat-only instructions in the handover entry. The existing handover footer is the only printed line; no new text.
- Fresh A reads `## Taken` and `## Needs` of the signposts record and of every fork answered in the session, and opens `## Question` only when a follow-up names a printed option absent from Taken.
- On `superseded` (operator input at the boundary) the old session consumes the handover entry and continues.
- Proof sits in the clean-start leaf: the superseded case on the fixture door and one narrow live reset after a printed round. Stated remaining loss: typed, unsubmitted text at the clear.
- No trigger loading in any mode. No autopilot reads every rule it reads today at its phase; the tie block, used only under autopilot (assets/autopilot.md:19), moves with rule-split's mode split.

Reason: the signposts round leaves about 90,000 tokens per later call that the map does not use; the one measured used-session entry would have lost its intake (an image and a reference to the conversation); trigger loading saves under 2% and rests on A's judgment. Foreclosed: entry reset in No autopilot, never resetting in No autopilot, trigger loading.


Correction 2026-12-13 (forks/optimize.md Taken, operator "Let's go with recommendations."): the fresh A after the signposts round is removed in every mode; A resets only on a chart switch, as before this chart. Reason: p1 measured $0.81 to $1.21 per chart spent against $0.14 to $0.25 of reads removed (slots/merged/opt-1.md).
