# Does a finished epic or issue get one review as a whole?

## Question

Q1. Should Akrogon review a whole epic, or a single issue, as one thing?
Q2. If yes, when does it run and what starts it?
Q3. What does it do with what it finds, and how do the fixes land?
Q4. Which form fits Akrogon best: "a secondary charting process with just one reviewer model or something similar" (operator), or something else?

## Findings

- 2026-12-24: consultants' and door's notes merged in [epic-review-notes-1](../slots/merged/epic-review-notes-1.md). All say: not yet, count the faults between leaves on the existing records first.

## Charting proofs

### Catch-all fixer, set 2026-12-24T08:57:06Z before any run

- Question: after a leaf went through B and the attacker and merged, does one more agent that finds and fixes in one go help?
- Start: the ten landed copies of the fifth live run's attacker version (`faults-before-merge/direct/live/graded5`). 24 faults worth a repair are left in them by that run's grading, 29 with the contrived ones.
- Run: one session per leaf, claude-sonnet-5-6 high, sealed copy with the code and the contract only. It sees no grade, no known fault and no later Frelm code. Brief: `faults-before-merge/direct/live/fixer/BRIEF.md`. Limit 45 minutes. Claude plan only, no Codex.
- Graded by fresh agents of another model: each of the 29 gone, partly there or present, every other fix it claims real or not, and every serious fault its changes brought in.
- It helps when all three hold: at least 8 of the 24 gone, faults brought in at most a quarter of the real faults removed (known and newly found together), and fewer faults worth a repair on at least 5 of 10 leaves.
- Limits: ten leaves picked because they had faults, one run each. Each copy is one leaf, so faults between leaves are not measured. The same model family attacked these leaves before. A miss on the known list can still be a find outside it, which is why new finds are counted too.

Result, 2026-12-24, ten sessions, all ended by themselves, six blind graders (Opus 5.6). Tally: `faults-before-merge/direct/live/fixer/tally.py`.

| | before | after |
|---|---|---|
| faults worth a repair, known and newly found | 44 | 26 |
| of those with harm 4 or 5 | 26 | 13 |
| the 24 known ones | 24 | 13 (11 gone, 3 of the 13 only partly left) |

- Marks: 11 of 24 gone (8 needed), yes. 7 leaves better, 0 worse, 3 equal (5 needed), yes. Brought in 6 against 24 removed, exactly on the limit of a quarter. One removed fault in writing-check-repairs (N11) is part of another one (K3), without it 6 of 23, just over. So this mark is a toss-up, not a pass.
- One of the 6 has harm 4 (repair-jobs N9), the others 2 or 3.
- Median 9.2 minutes, worst 15.4. $2.13 list price a leaf on the Claude plan, no Codex. 31 commits.
- The newly found faults show up because the graders compared the two versions, so the 44 is not a full count of what is wrong.
- Full suite, lint, typecheck and chain on the ten after versions: all pass, 0 failed tests (`fixer/suite/`). So the suite sees none of the 6 faults brought in.

- 2026-12-24: second look by both peers with the fixer's result, merged in [fixer-notes-1](../slots/merged/fixer-notes-1.md). Both now want it before the merge inside an ordinary leaf. They differ on every leaf or only the last leaf of an issue.

- 2026-12-24, operator, partial reply: "q1 - it's okay, yes." About 9 extra minutes, once per issue, are fine. The test on five finished issues is not answered yet.

- 2026-12-24, operator (INTAKE message 9), locks for the leaf: Akrogon's documentation is updated in the same change, and the fixer's model is set in the config. The name is open. The door's proposal: phase `harden`, skill `harden-issue`, config `slots.d`, because `check.fix` is already a phase of slot A and `fix` a verdict. A web search found no standard term: planner, implementer or coder, reviewer and tester or debugger recur, products say "autofix" (Cursor Bugbot, Sentry).
- 2026-12-24, rebuttals [a9](../slots/fixer-rebuttal-1-a9.md) and [m2](../slots/fixer-rebuttal-1-m2.md): the mix (last leaf of every issue, before its merge) stands. To settle in the design:
  - When "last" is decided: on the move to merge, with queued siblings counted as done (a9), or at the head of the merge queue with all siblings really merged (m2). The door leans to m2's, because main then holds the whole issue.
  - It works on the leaf brought onto current main, in its own worktree, and the reviewed branch stays untouched (m2), so dropping its work needs no reset.
  - Its work has to pass the checks before it is taken (a9). If main moves and it then fails, it is dropped and the reviewed leaf lands (m2).
  - A leaf sent back or added later: once per leaf (a9), or once per issue with a record (m2).
  - Leaves on the direct route are not dispatched by the command today (m2).

- 2026-12-24, operator: "q1 - yes, ok": the step is `harden`, the agent slot D. "q2 - yes, run it": the test below.

### Harden over a whole issue, set 2026-12-24T12:58:21Z before any run

- Question: does one run hold up when the issue has several leaves?
- Start: five finished Frelm issues at the commit where their last leaf landed, named by a consultant before any fault was counted: post-merge-fixes-69, -10, -24, -5, -6 with 2, 4, 5, 7 and 30 leaves. Frelm's epic has issues of 4, 6, 22 and 44 leaves, so the big one counts.
- Run: one session per issue, claude-sonnet-5-6 high, sealed, 45 minutes at most, the issue's commits and contracts, no later code, no known fault. Claude plan only.
- Graded blind like the last test: known faults first, then every difference in both directions. Known faults are the watcher's later findings on these leaves, frozen before grading.
- Works when all hold: at least 3 of 5 issues better and none worse, the harm 4 or 5 count down by at least a third, none of that harm brought in, at most one brought in for four removed, all checks pass. The 30-leaf issue is also told on its own.
- Limits: one run each. These issues never had the attacker, so more is left to find than there will be. The comparison only sees what the run changed.

- 2026-12-24, operator (INTAKE message 11), lock for the handoff: the documentation of this change is written by pi with Neon at high effort. Recipe: `a: { harness: pi, model: google-ai-ultra/gemini-4-neon, effort: high }`, the model name as `pi --list-models` prints it. Seats are set per issue and not per leaf (`docs/reference/config.md`, "slots front matter"), so the docs are their own issue beside the code issue in one epic, with this block in its ISSUE.md, and its leaf is blocked by the code leaf. The recipe stays out of skills and docs. To prove before handoff: one small pi call with this model and effort.

- 2026-12-24, operator (INTAKE message 12), lock: harden fixes only the most important things that break, never everything, never without end.

Result over whole issues, 2026-12-24, five sessions, blind graders (Opus 5.6). Tally: `faults-before-merge/direct/live/harden/tally.py`. Contrived faults left out.

| Issue | faults before | after | serious (harm 4, 5) before | after | serious added |
|---|---|---|---|---|---|
| 69, 2 leaves | 10 | 8 | 6 | 5 | 1 |
| 10, 4 leaves | 6 | 4 | 3 | 2 | 0 |
| 24, 5 leaves | 8 | 4 | 2 | 1 | 0 |
| 5, 7 leaves | 11 | 4 | 3 | 1 | 0 |
| 6, 30 leaves | 9 | 4 | 3 | 1 | 0 |
| all | 44 | 24 | 17 | 10 | 1 |

- Marks: 5 better and 0 worse, yes. Serious down 41% (a third needed), yes. At most one added for four removed, 1 against 21, yes. No serious one added, **missed** by one (69 N2: a paid job is refused at its end on every retry). Checks: no test fails after that did not fail before, but 5, 6 and 69 are not green in the box before either (2 and 65 tests, and the chain step 02-real-update timing out at 60 s), so "all pass" is not shown for them. By the marks as set the test is **not a pass**.
- Of the watcher's later faults that were really there and not contrived (24): 4 gone, 4 partly.
- 4 of the 21 removed faults needed several leaves together.
- Minutes 10.4 to 19.7, cost 2.56 to 4.86 dollars list price (the figure for 10 may miss a part, its report covers only the last turn). Size did not raise either: the 30-leaf run was the shortest, with 5 fixes.
- Limits: one run each, these issues never had the attacker, the comparison sees only what the run changed.

### The same five issues with another model

Asked by the operator 2026-12-24 (INTAKE message 13). Same start copies, same brief, same box; only model and effort change: `claude-opus-5-6` medium against `claude-sonnet-5-6` high. Set before the runs:
- All three versions (before, Sonnet, Opus) are graded again together, blind, by new graders, so both models are measured on one list of faults. The earlier two-way grades are not mixed in.
- Opus is better when more serious faults (harm 4, 5) are gone over the five issues with no more serious ones added than Sonnet, or as many gone with fewer added. A difference of one serious fault is a tie, and then the cheaper and faster one wins.
- Same checks as before: nothing may fail that did not fail in the before version.
- Limits: one run each; the graders are Opus too and may share its blind spots.

- 2026-12-24, operator (INTAKE message 14): "Let's forget about it. Let's go with Sonnet and let's chart it out." The Opus runs were stopped, not graded, no result counts. Slot D starts as Sonnet 5.6 high in this operator's config. The missed mark (one serious fault added) was told with the result, the operator goes on.

### Neon proof, 2026-12-24T15:10:00Z

- operation: a pi session with the docs recipe. Command: `pi -p --model google-ai-ultra/gemini-4-neon --thinking high "<write one word to a file, then answer done>"`, pi 1.11.0, the machine's own pi login, in a scratch folder. Result: exit 0, the file written, answer `done`. No cleanup needed. Limits: shows that model, effort and login start and can write a file, not the quality of docs, and not the interactive launch through hc.

### Time limit proof, 2026-12-24

- `systemd-run --user --scope -q -p RuntimeMaxSec=3 sleep 30`, systemd 263, the operator's user manager: ended after 3 s, exit 143, the scope is gone. Limits: not run on a seat started through hc.

## Taken

- Q1, one look at the whole: per issue, a single-leaf issue included. An epic gets one per child issue and none of its own. Operator: "q1 - it's okay, yes.", "q1 - yes, ok".
- Q2, when: by itself, in the last leaf of the issue, after its review and repair and before it lands. Operator: "will this be automatically built into Akrogon so nobody has to remember?"
- Q3, the findings: the same agent fixes the serious ones at once and writes the others down. No new issues, no second run. Operator: "I only want to fix the most important things that break, not everything ad infinitum."
- Q4, the form: phase `harden`, skill `harden-issue`, optional slot D with its model in the config. Operator: "Let's go with Sonnet and let's chart it out."
- Layout: D at the bottom of the right column, below B and C. Operator: "Just put that slot D at the bottom below the two"
- Foreclosed: a run on every leaf, an extra closing leaf, new fix leaves through the whole lifecycle, a reviewer for its changes, another model for now.
- The mechanics are the door's, checked by both peers: [final-shape-1](../slots/merged/final-shape-1.md).
