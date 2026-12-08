# Signposts: test-keep-reason (verbatim copy)

Copy for chart state-home-scratch; the original is issues/chart/test-keep-reason/forks/signposts.md.


Original for the door session opened 2026-12-07T16:53:25Z by t57w (full autopilot). Other charts of this session get a verbatim copy.

## Question

This round sets the rules for this session's 2 charts: run-check-truth (a ready code fix for 2 false results in `akrogon run-check`, #176 and #171) and test-keep-reason (#197: akrogon's tests keep growing). Under full autopilot I answer it myself and record each pick as mine. Last session's answers are the proposed picks: the close rule (1a) is used up, since #196 and #175 are closed and #198 waits until 2026-12-21. Its "your decisions hold" (2a), "code only with harm" (3a), "akrogon only" (5a) and "no paid sessions" (7a) carry into questions 2, 3, 4 and 6 below. Its test line (4a) and chart order (6a) no longer fit and are replaced by questions 1 and 5. Still in force: your words "fastest, cheapest, no quality loss, or a little quality loss when the gain is large", your 2026-12-06 "o1" (no chart to cut akrogon's existing tests), and your 2026-12-07 direction quoted in #197: "We're removing all the test bloat, and keeping them at minimum to keep the quality as high as possible". The needs sheet has 0 rows under the recommended answers.

### 1 · When a change is proven, does its proof stay in the test suite forever?

Today a planner proves each goal of a change with a test that then runs on every later change. Example: the land-check-deadline change added 18 test cases and 847 lines to 9 existing files. The 2026-12-04 rule only stopped new test files, so growth moved inside existing files: about 106 cases added and 4 deleted since 2026-12-05, with 17 more since (B). A "recorded run" is a command the change runs once, through `akrogon run-check`, with its output quoted in the report.

Research: better-than-training · #197 intake and git on main 496da8fe..63576bc9, read 2026-12-07 · 29 of 58 planned goals became steps in existing files, 6 used a recorded run; suite-guard, whose design named recorded runs, added 0 cases (C) · this is why the question is about any added case, not files. Practitioner: Schmalbach (about 6,000 tests to 63, kept only "things that would really hurt") and Steinberger's test-audit ("Can the existing suite catch this defect?") keep a test only for a reason; Clipboard's Rocky Warren kept 87 of 174 after owners found coverage a first cut missed, so the reason is judged per case, not by a count.

- **1a (recommended)** Every goal and every fixed bug is proven by a recorded run by default. A test case, step or assertion joins the suite, in a new or existing file, only with a stated reason it must keep running and only when no kept test already catches it. A new case that fully replaces an old one deletes it. Covers planning (about 92% of the growth) and fixes (about 8%). Cost: an old goal with no kept test can break later without anything going red.
- **1b** Fixes only: a fixed bug's red-then-green run is the record. Planned goals keep today's rule. Stops about 8% of the growth.
- **1c** Today's rule, plus a new case that replaces an old one deletes it. Stops little for new behavior.

```
affects 4 decisions in 2 charts
1a  goal or bug -> run once, quote output in report
    kept case   -> only with a reason, nothing else catches it
1b  bug  -> run once, quote output
    goal -> kept case (as today)
1c  goal or bug -> kept case (as today)
    replaced old case -> deleted
```

How to choose: 1a follows your 2026-12-07 words. Pick 1b if you trust planned tests and only fixes look wasteful.

Pitfalls avoided: 1a: the suite growing with every change and nothing ever removing it. 1b: rewriting planning rules that only cause part of the growth. 1c: dropping a real check while trimming.

Steers: the keep rule and which seat skills change (test-keep-reason), the fix-time rule (test-keep-reason), which tests the run-check-truth leaf may keep (run-check-truth).

### 2 · Who decides whether a kept test's reason is good enough?

A reason can be judged by the model that plans (and then the reviewer reading it), or by a counter in `akrogon phase` that refuses a change adding too many cases. akrogon already refuses any test-file change without a `Test-Change:` line naming why (src/phase.ts `requireTestChangeCitations`). The review skill today calls extra cases minor notes ("Nits"), which never force a repair.

Research: better-than-training · src/phase.ts and the installed check-issue `## check.review` and standing-design.md, read 2026-12-07 · the trailer gate exists; standing-design forbids a count standing in for a model's choice unless your words supply the number, and under autopilot my pick cannot supply it. Operator: framework regrowth 2b (2026-12-04), "akrogon's planner keeps the keep-or-not decision". Practitioner: myco PR #2196's line-ratio gate names its own gaming risk; xqa's team blocks only objective faults.

- **2a (recommended)** The planner decides and writes the reason in the plan and the `Test-Change:` line. The reviewer reads it, and a case with no real reason is a required fix, not a minor note. No new counter. Text change only.
- **2b** A per-change count or line limit in `akrogon phase`. Needs your number, so this chart would wait for you.
- **2c** Both.

```
affects 3 decisions in 1 chart
2a  planner writes reason -> reviewer reads -> weak = Fix
2b  phase move counts new cases -> over limit = refused
2c  2a, then 2b's counter on top
```

How to choose: 2a is the cheap one and needs nothing from you. Pick 2b only if reasons turn into boilerplate later.

Pitfalls avoided: 2a: a counter that cannot tell a needed race test from padding. 2b: a reason that becomes a copy-pasted sentence. 2c: neither alone being enough.

Steers: the gate (test-keep-reason), whether src/phase.ts changes (test-keep-reason), the reviewer's Nit-or-Fix line (test-keep-reason).

### 3 · Does the rule reach every repo, and how is a reason worded?

The rule lives in the shared seat skills, so it reaches all 12 registered repos at the next release. A fixed list of "keep" kinds (login, money, data loss, races, migrations) fits the framework, but most akrogon code is gates and records, so a loose list would keep nearly everything.

Research: better-than-training · ~/.akrogon/config.yaml (12 repos) and src/install.ts `planSkillLinks`, read 2026-12-07 · one skill text serves every repo. Operator: framework cut-rule 1a (2026-12-05), "a test stays only with a named keep reason ... A small detail ... is not a keep reason even when silent". D: a global list exports framework policy to unrelated repos.

- **3a (recommended)** One shared rule for every repo. The reason answers one question: what later change could pass green while a user gets a wrong result, and which kept test would miss it? Example kinds (login and access, money, data loss, outside contracts, crash and recovery, races, migrations) are listed as examples, and a repo's own docs may add its own. No setting.
- **3b** One shared fixed list of kinds, nothing else counts.
- **3c** akrogon only, through a new repo setting. Two rules live side by side.

```
affects 3 decisions in 1 chart
3a  all 12 repos -> "what wrong result passes green
                     without it?" + example kinds
3b  all 12 repos -> fixed kinds list only
3c  akrogon -> new rule ; other repos -> old rule
```

How to choose: 3a fits small and large repos. Pick 3b if you want the framework's list everywhere.

Pitfalls avoided: 3a: a label anyone can attach. 3b: a repo's own critical checks falling outside a foreign list. 3c: a setting nobody turns on.

Steers: where the text lives and the reason wording (test-keep-reason), whether a config key is added (test-keep-reason).

### 4 · Does this cut any tests akrogon already has?

On 2026-12-06 you said no to cutting akrogon's existing suite ("o1"). #197 also notes slow cases (5 over 10 s on the latest merge, slowest 23 s) and a 120-second per-test timeout. Some slow cases are the only check that seats get their messages.

Research: operator · lean-proofs CHART.md Off route ("o1", 2026-12-06) · still about 2 minutes per test leg on the last six merges (B, C). Better-than-training: issues/verify-runs.jsonl, read 2026-12-07 · the one 392 s leg came from a change that edited many test files, each rerun 5 more times.

- **4a (recommended)** No. Existing tests stay, your "o1" holds. The new rule covers added tests only. The slow cases and the timeout are written down for you, with no leaf.
- **4b** Same, plus a new kept case that runs for seconds says why it must be slow.
- **4c** Reopen "o1": cut slow cases and lower the timeout. Only you can reopen it, so this chart would wait for you.

```
affects 3 decisions in 1 chart
4a  old tests: untouched   new tests: new rule
    slow cases, timeout: written down only
4b  4a + slow new case: states why
4c  old tests: cut slow ones, timeout lowered (waits on you)
```

How to choose: 4a keeps your earlier answer. 4c is yours alone to pick.

Pitfalls avoided: 4a: losing the only check of seat delivery. 4b: slow new cases creeping in. 4c: a 2-minute suite that keeps growing anyway.

Steers: test-keep-reason scope, whether issues/config.yaml and old test files enter it (test-keep-reason), the Off route record (test-keep-reason).

### 5 · Which chart goes first, and does the run-check fix wait for the new rule?

run-check-truth's leaf is fully decided, and its goals are already written as runs through the leaf's own `run-check`. Both charts might edit docs/reference/checks.md (C), and no two open leaves may edit one file.

Research: better-than-training · run-check-truth slots/final-shape.md items 3 and 10, `akrogon status` (no open leaves), read 2026-12-07 · the fix needs nothing from #197; #176 gave 2 of 2 false greens.

- **5a (recommended)** run-check-truth's leaf is written now, its design naming the recorded runs as the proof and keeping a test only with a reason. Then `akrogon next`. Then test-keep-reason is charted and handed off, keeping checks.md out or waiting if the first leaf is still open. Then `akrogon next`.
- **5b** test-keep-reason first and landed, then run-check-truth under the new rule. The false-green fix waits about a day.
- **5c** 5a's order, but run-check-truth's tests follow today's rule.

```
affects 3 decisions in 2 charts
5a  run-check-truth leaf -> next -> test-keep-reason -> next
5b  test-keep-reason -> lands -> run-check-truth -> next
5c  5a order, run-check-truth keeps cases as today
```

How to choose: 5a fixes the false greens first. 5b only if every new test must follow the new rule.

Pitfalls avoided: 5a: the false-green fix waiting on a rule change. 5b: two leaves editing one file. 5c: hundreds of new test lines right before the rule lands.

Steers: run-check-truth's pending step and tests (run-check-truth), session order (both charts), test-keep-reason's file list (test-keep-reason).

### 6 · Do I pay for real model sessions to prove the new rule, and how do we see if it works?

The rule is text in the skills. A reviewer can read it. The 2026-12-04 brake test costs 3 paid sessions of up to 30 minutes and only checks for new files, which this growth goes around. #194's effect was never measured.

Research: better-than-training · tests/e2e/brake.e2e.ts header, issues/log.jsonl (30 leaves merged since 2026-12-05), read 2026-12-07 · a free count from git after 10 leaves shows whether seats follow the text.

- **6a (recommended)** No paid sessions. The reviewer reads the text. #197 closes when its leaf merges. A dated step reads cases and lines added per leaf from git after the next 10 leaves, for you.
- **6b** Rerun the brake test under the new text: 3 paid sessions, standing 2026-11-23 grant.
- **6c** No paid sessions and no later count.

```
affects 3 decisions in 2 charts
6a  $0: reviewer reads -> merge -> 10 leaves -> git count
6b  3 paid sessions -> brake test -> merge
6c  $0: reviewer reads -> merge
```

How to choose: 6a is free and checks real leaves. Pick 6b if you doubt seats follow text at all.

Pitfalls avoided: 6a: paying to prove text a reviewer can read. 6b: a third test rule with no evidence it works. 6c: never learning whether it worked.

Steers: test-keep-reason's goals and pending step (test-keep-reason), run-check-truth's proofs (run-check-truth), #197's close (test-keep-reason).

Reply `1a 2a 3a 4a 5a 6a`, or a numbered free-text answer.

Challenge check
A practitioner could say 1a lets an old goal break silently, and that seats ignored the last two text rules, so 6b's paid check is the honest proof (B). B also notes your 2026-12-07 words ("cutting and trimming the fat") could be read as reopening "o1"; under 2a only you can reopen it, so 4a holds and 4c stays open for you. C wanted a base list of kinds with repo overrides; D warned a global list exports framework policy; 3a takes D's question with C's kinds as examples. C found the checks.md overlap; 5a handles it. All three: no operator-only needs.

## Findings

Research returns: slots/signposts-research-B.md, -C.md, -D.md (2026-12-07, main 63576bc9). All three: no previous answer reopens an operator decision; 4a and 6a no longer fit; no needs. B: 17 cases added since the seed's window, 0 new files; test leg about 2 minutes on the last six merges; one 392 s outlier. C: `requireTestChangeCitations` already gates every changed test file; check-issue rates extra cases as Nits; suite-guard (recorded runs named in its design) added 0 cases; checks.md overlap. D: keep the leaf's real-boundary probes for run-check-truth; reason as a question, not a label; framework kinds are not portable.

## Taken

A's picks under full autopilot, 2026-12-07: 1a 2a 3a 4a 5a 6a. Not operator words.

Traps each taken route was shown to avoid:
- 1a: the suite growing with every change. Recorded run by default for goals and fixed bugs; a kept case needs a reason and no existing catcher; a full replacement deletes the old case. Accepted cost: an old goal with no kept test can break later without going red.
- 2a: a counter that cannot judge worth. Planner decides and records the reason; reviewer reads it; a reasonless case is a Fix. No new code.
- 3a: a label anyone can attach. Shared rule in every repo; the reason answers "what later change could pass green while a user gets a wrong result, and which kept test would miss it"; kinds are examples; repo docs may add kinds.
- 4a: losing the only check of seat delivery. Existing tests untouched ("o1" holds); slow cases and timeout recorded only.
- 5a: the false-green fix waiting on a rule change. run-check-truth first, then test-keep-reason, `akrogon next` after each; no two open leaves edit one file.
- 6a: paying to prove text a reviewer can read. $0; #197 closes on merge; a dated git count after the next 10 leaves.

What the session prioritizes and gives up: it fixes run-check's false results first, then stops new tests piling up in every repo with a reviewer-judged reason and no counter, for $0. It gives up cutting akrogon's existing tests and a paid proof that seats follow the new text.

## Needs

none (0 rows; 2b, 4c or 6b would add rows)
