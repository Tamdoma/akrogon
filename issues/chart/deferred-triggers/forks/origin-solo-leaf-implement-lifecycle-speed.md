Verbatim copy made 2026-12-12 by the deferred-triggers sweep; the original is issues/chart/solo-leaf-implement/forks/lifecycle-speed.md.

# Lifecycle bottlenecks, planning first

## Question

Q1. Where does a leaf spend its time and tokens across the whole lifecycle (plan.synthesis, implement, review, repair, merge), and how is each bottleneck cut to the minimum without losing quality?

Operator, 2026-12-05, verbatim: "okay, after the tests are done, we can create another fork and look into the planning process and how we can optimized it to the maximum without losing any quality. Elegance, simplicity and clarity, followed by price in token amount and speed. All consultants must participate in this. Find the bottlenecks in the process, it doesn't have to be just implementation, but what you had just found (the planning). That's why we're testing."

### Carries

- Operator, 2026-12-05, verbatim: "I forgot, you have to take into token account, but also the caching as well. So, even if the token count is a bit higher, in some cases, you have to take into account the caching. And that is model neutral. Do not count only on Devon SWE 2.1 because we can swap the models at any time. I just need a good overall trend, not specific deterministic. Bottlenecking into specific models, etc. Do you understand?"
- Cost is read as uncached input, cache reads, cache writes and output, each reported, and compared with a cache-weighted estimate over a range of common price ratios (not one provider's price list). A finding counts only as a trend that holds across that range and is not tied to one model; the Claude run 1 tally data and the cross-harness records serve as the second model where they exist.
- Order of judgement (operator): no quality loss; then elegance, simplicity and clarity; then token price; then speed.
- Starts after the 10-case trial ends (forks/trial.md), with its per-phase measures as the first evidence: on pi swe-2-1-max planning took 12 to 28 min and implementing alone 3 to 6 min (trial snapshot 2026-12-05 11:13, /tmp/claude-1000/s/536786591203/scratchpad/cases/score.json).
- Every consultant (B, C, D) maps it independently before A merges.

## Round 1 (2026-12-05): Q7–Q10 on slots/speed-map-merged.md

Operator, verbatim: "7 o1 | 8 o1 | 9 o1 - For question 9, you found that it is repeating the design. What is the fastest way to get from that particular design to implementation? Is O1 the recommended answer, or is there something even faster or better? Try being creative and ask the consultants. Is there a way to speed it up even more without sacrificing any quality?"

- Q7 Taken O1: planning runs the criterion tests red once, in one command; a deliberate break only for a test that never went red, at implement on the real code, one edit and one revert. The planning violation proof goes.
- Q8 Taken O1: A's own review is dropped on solo leaves; B reviews alone; plan.md lists every decision that fills a gap in the brief, judged by B against the brief; a blocked B is restarted.
- Q9 Taken O1 (terse plan.md, known paths in A's prompt), with a follow-up: find the fastest design-to-implementation path without quality loss; consultants asked (slots/design-to-impl-brief.md).
- Q10 not answered yet.
- Q10 Taken O1 (operator, 2026-12-05, verbatim: "10 o1"). The parallel-tests arm (W2) is not in the rerun: akrogon cannot start B during implement, so a faithful arm needs code first. The lower-effort arm runs A at medium in every phase (akrogon sets effort per repo, not per phase).
- Q11 O1, Q12 O1, Q13 O1: A's picks under semi-autopilot (the operator answered Q10 only), on slots/design-to-impl-merged.md and its rebuttals; the operator may correct them.
- Q14 (which chart next) Taken O1, operator verbatim: "o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays." #187 is folded in as forks/test-stacking.md and forks/test-step-fit.md.

## Proof rerun result (run 4, 2026-12-05 15:06–15:45, pi devin/swe-2-1-max, B codex)

Arms: new = Q7, Q8, Q11–Q13 skill text at high effort (tally-new); newlo = the same at medium effort in every phase (tally-newlo). Baseline: run-3 fresh on the same ten cases (locking corrected to its real start). Earlier trial data, reference answers and hidden tests were unreadable during the run and the old trial repos unregistered. Scores: scratchpad cases/score4.py, score4.json.

| Arm | Median to review end | Worst | Median plan | Median implement | First-review Fixes | Clean | Hidden fails | Cost units (sum) | Raw tokens |
|---|---|---|---|---|---|---|---|---|---|
| fresh (run 3) | 37.7 | 73.1 | 25.1 | 5.6 | 8 | 4 | docs 13/14 (B flagged it) | 9.07–17.02M | 35.7M |
| new | 26.2 | 36.1 | 15.6 | 7.4 | 11 | 4 | tally 14/17 (B F1 flagged it), docs 13/14 (default path from another cwd, not flagged) | 5.89–11.44M | 25.2M |
| newlo | 25.4 | 40.2 | 13.7 | 7.8 | 8 | 3 | none | 5.33–10.40M | 22.9M |

- Leak scan: newlo parser's implement session read new's parser plan, report and tests (8 calls from 14:39:49Z); that pair is void. Other cross-arm calls found nothing of the other arm's solution (newlo docs inspected tally-new git history, newlo perf and new tally found no sibling plan, new migration read akrogon history). Agents look for sibling plans as examples on their own: a sandbox per leaf is a build input.
- Result: time to the end of first review about 30% lower, planning 40–45% lower, cache-weighted cost 35–40% lower; quality level overall (new more Fixes and one unflagged docs miss of the same kind warm had in run 3; newlo equal Fixes and no hidden failure). Q10's proof holds for Q7, Q8 and Q11–Q13.
- Medium effort was not worse on any measure here (one model, one run per case, parser void); the earlier snapshot that favoured high reversed once all ten finished.
- Correction (operator, 2026-12-05, verbatim: "Medium versus different effort doesn't mean anything here because the model effort is set by the model choosing. Look at the name of the model, it's SWE 2.1 Max."). Sessions record pi requesting high (new) and medium (newlo); median output 27.3k against 22.0k tokens and thinking 29.5k against 23.4k characters per session, a gap within run-to-run spread for one run per case. newlo is read as a second run of the same new process, not an effort arm. Q16 (effort) dropped; slot A's settings stay.

## Handoff split (2026-12-05)

Operator, verbatim: "Yes, just use Opus 5.5 high for slot A for the implementation lifecycle for this epic, ok?" (reply to Q17: O1, five leaves L1 implement-seat-restart, L2 test-step, L3 b-only-review, L4 added-test-gate, L5 test-brake-e2e blocked by L2 and L4). Slot A for this issue's leaves: harness claude, model claude-opus-5-5, effort high, set in the issue's ISSUE.md front matter (`slots: a:`, read by src/config.ts indexSlots/seats); slot B and other repos keep their configured seats.

Operator, 2026-12-05, verbatim: "Tell the watcher to pause everything inside of Akrogon until we merge this. We are changing the infrastructure here with the lifecycle, and this is the most important change. So let's do it. In fact, if you want to, you can do it here with the manual route yourself and then use GPT 6.1 Soul as the sub agent to check your work. If you think the implementation is going to be faster."

- Sent to the akrogon watcher's session (t346, ak-watch t5bq): stop every other akrogon leaf and start none outside issues/open/solo-leaf-implement until its leaves merge; repo stays unpaused.
- Route: lifecycle (A's call, offered by the operator). Direct is refused by chart-issues `## Direct route` on four counts: five outcomes, live-run criteria (L1, L5), grants in readiness.yaml, and this door runs semi-autopilot. It would also run the five leaves one after another in this door's long session, while the lifecycle runs four at once on fresh Opus 5.5 seats.

Q11–Q13 picks as asked in the round (slots/design-to-impl-merged.md), recorded in full so a design can carry them (A, 2026-12-05, after handoff review B V2):
- Q11 O1: planning becomes a test step under the existing phase name and plan.md: session 1 writes the criterion tests, shows them red once, and keeps plan.md short, holding only gap-filling choices with their reasons and anything the tests cannot check (live checks, reviewer judgment); no implementation steps, no criterion-to-test table, no restated design; session 2 decides the implementation once, in code.
- Q12 O1: A commits and moves the phase in one shell command instead of several turns; no new akrogon code; the commit still carries the `Test-Change` trailers.
- Q13 O1: the prompt names the leaf folder and A reads brief, design and plan there without searching; akrogon does not paste their bodies into the prompt.
