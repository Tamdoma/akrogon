# Design: b-only-review

## Binding decisions, verbatim

### Lifecycle speed, round 1 (forks/lifecycle-speed.md)

## Round 1 (2026-12-05): Q7–Q10 on slots/speed-map-merged.md

Operator, verbatim: "7 o1 | 8 o1 | 9 o1 - For question 9, you found that it is repeating the design. What is the fastest way to get from that particular design to implementation? Is O1 the recommended answer, or is there something even faster or better? Try being creative and ask the consultants. Is there a way to speed it up even more without sacrificing any quality?"

- Q7 Taken O1: planning runs the criterion tests red once, in one command; a deliberate break only for a test that never went red, at implement on the real code, one edit and one revert. The planning violation proof goes.
- Q8 Taken O1: A's own review is dropped on solo leaves; B reviews alone; plan.md lists every decision that fills a gap in the brief, judged by B against the brief; a blocked B is restarted.
- Q9 Taken O1 (terse plan.md, known paths in A's prompt), with a follow-up: find the fastest design-to-implementation path without quality loss; consultants asked (slots/design-to-impl-brief.md).
- Q10 not answered yet.
- Q10 Taken O1 (operator, 2026-12-05, verbatim: "10 o1"). The parallel-tests arm (W2) is not in the rerun: akrogon cannot start B during implement, so a faithful arm needs code first. The lower-effort arm runs A at medium in every phase (akrogon sets effort per repo, not per phase).
- Q11 O1, Q12 O1, Q13 O1: A's picks under semi-autopilot (the operator answered Q10 only), on slots/design-to-impl-merged.md and its rebuttals; the operator may correct them.
- Q14 (which chart next) Taken O1, operator verbatim: "o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays." #187 is folded in as forks/test-stacking.md and forks/test-step-fit.md.

Q11–Q13 picks as asked in the round (slots/design-to-impl-merged.md), recorded in full so a design can carry them (A, 2026-12-05, after handoff review B V2):
- Q11 O1: planning becomes a test step under the existing phase name and plan.md: session 1 writes the criterion tests, shows them red once, and keeps plan.md short, holding only gap-filling choices with their reasons and anything the tests cannot check (live checks, reviewer judgment); no implementation steps, no criterion-to-test table, no restated design; session 2 decides the implementation once, in code.
- Q12 O1: A commits and moves the phase in one shell command instead of several turns; no new akrogon code; the commit still carries the `Test-Change` trailers.
- Q13 O1: the prompt names the leaf folder and A reads brief, design and plan there without searching; akrogon does not paste their bodies into the prompt.

### Handoff split and seats (forks/lifecycle-speed.md)

## Handoff split (2026-12-05)

Operator, verbatim: "Yes, just use Opus 5.5 high for slot A for the implementation lifecycle for this epic, ok?" (reply to Q17: O1, five leaves L1 implement-seat-restart, L2 test-step, L3 b-only-review, L4 added-test-gate, L5 test-brake-e2e blocked by L2 and L4). Slot A for this issue's leaves: harness claude, model claude-opus-5-5, effort high, set in the issue's ISSUE.md front matter (`slots: a:`, read by src/config.ts indexSlots/seats); slot B and other repos keep their configured seats.

Operator, 2026-12-05, verbatim: "Tell the watcher to pause everything inside of Akrogon until we merge this. We are changing the infrastructure here with the lifecycle, and this is the most important change. So let's do it. In fact, if you want to, you can do it here with the manual route yourself and then use GPT 6.1 Soul as the sub agent to check your work. If you think the implementation is going to be faster."

- Sent to the akrogon watcher's session (t346, ak-watch t5bq): stop every other akrogon leaf and start none outside issues/open/solo-leaf-implement until its leaves merge; repo stays unpaused.
- Route: lifecycle (A's call, offered by the operator). Direct is refused by chart-issues `## Direct route` on four counts: five outcomes, live-run criteria (L1, L5), grants in readiness.yaml, and this door runs semi-autopilot. It would also run the five leaves one after another in this door's long session, while the lifecycle runs four at once on fresh Opus 5.5 seats.

Exclusions: the review text (leaf test-step owns check-issue's wording, including what B judges); the seat reset (implement-seat-restart).

### Standing design

/home/ivan/.akrogon/releases/080fa0ff7e2979015a8e9c8fc05d33c120f0a839/skills/chart-issues/assets/standing-design.md. Criteria 1 to 3 are dispatch behaviour, proven on the real hc core fixture (`tests/hc-fixture.ts`) with stand-in seats, in the `test` check; criterion 3 drives a stand-in B into hc `error`. Each new behaviour shows one deliberate break turning its test red.

## Leaf architecture

Owned: `src/routing.ts` (`requiredSlots`, which already returns `['B']` for direct leaves and for `check.review` after round 0), its callers' arguments where the repo's `implement` setting must reach it (`src/phase.ts` `transition` and verdict aggregation, `src/next.ts` dispatch, `src/status.ts` `waits_on`), `src/next.ts` (`dispatchSlot`: the B `error` branch), tests beside the existing dispatch and phase tests, and `src/AREA.md` / `tests/AREA.md` lines.

State and consumers:
- `requiredSlots(phase, rounds, direct)`: adding the inline case changes who the verdict aggregation in `src/phase.ts` waits on and what `src/status.ts` prints; Open for the plan: pass the effective `implement` value or a derived flag, without a new config key.
- A leaf that entered `check.review` before this release with both slots required: Open for the plan: it finishes under the rule it started with, or the plan states why switching mid-review is safe.
- B `error`: today `dispatchSlot` acts only on `idle` and `done` (`src/next.ts`); the new branch reads hc status `error` for B. Open for the plan: whether `lost.B` or `attempts.B` already count something similar, so the restart is not double counted, and the notice uses the existing `akrogon notice` path.

Exclusions: no change to slot A's prompts outside `check.review`; no config key.
