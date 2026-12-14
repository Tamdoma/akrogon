# Design: door-text

## Binding decisions, verbatim

## Taken

Operator, 2026-12-13, verbatim: "Let's go with recommendations. Start the entire process and notify that other test charting agent that is running the tests. Communicate with each other."

Taken: Q1 yes, Q2 yes, Q3 yes, with the door's positions in slots/merged/opt-1.md: consultant restarts stay as today (chart entry, leaf review); keep the other six merged changes; the fixes in its agreed list plus the done-marker report; no handoff script (chart-cost/forks/handoff-script.md lock); no price or rate in a skill script (chart-cost/forks/proof-of-saving.md Taken Q2 = 2a), so prices live in the bench runner. Seats: the door's report said it would hand off the fixes "for the same seats as before (Claude builds, Astra reviews)", the autopilot-lean slots block; taken with this answer.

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

Door positions taken with the answer (slots/merged/opt-1.md): consultant restarts stay as today (chart entry, leaf review); keep the six other merged changes; no handoff script (chart-cost/forks/handoff-script.md Taken, "No handoff script", 2026-10-06); no price or rate in a skill script (chart-cost/forks/proof-of-saving.md Taken, operator 2026-10-06, Q2 = 2a: "Tokens by class and minutes only. No model name, price or rate in the script or skill."); both pruned in 622d3302 and readable with `git show 622d3302^:<path>`.

Standing design: /home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md applies to this leaf.

Proof order: the reviewing seat's reading for rule text (no script judges meaning); the repo's test check for the removed e2e file's absence of consumers. No live run: the change removes a trigger and restores text a door ran before 8a4a2ebd; the bench rerun measures it.

## Leaf architecture

Owned: the 8 files of `git diff 8a4a2ebd 3fc72b6b`, limited to the text that range changed; in skills/chart-issues/assets/handoff.md the presence-check sentence.

Reused, preconditions checked: skills/chart-issues/scripts/door-reset.ts and its tests are unchanged (the chart switch uses them; clean-start did not change them).

Exclusions: the exchange text and the report step (exchange-fixes); assets/round.md and the Full autopilot read list (leaf review 2 showed round.md holds rules a Full autopilot door needs, so it is not trimmed).
