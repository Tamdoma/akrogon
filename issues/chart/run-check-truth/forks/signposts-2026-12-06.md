Verbatim copy; original in issues/chart/lean-proofs/forks/signposts.md.

# Signposts: lean-proofs

Original for the door session opened 2026-12-06T17:27:50Z by t57w (semi-autopilot). Other charts of this session get a verbatim copy.

## Question

This round sets the rules I follow for the whole session: which of the 21 pulled issues to close, how to group the rest, and the limits on fixes. You answer it once. After that I make every chart decision myself under these answers. The consultants found that none of the 21 issues is already fixed in the code, so "no longer relevant" has to mean something else (questions 1 and 2). It covers about 7 charts. Still in force from earlier: your words "fastest, cheapest, no quality loss, or a little quality loss when the gain is large", and #166's decision (the watcher unsticks stuck seats itself). The needs sheet below has 0 rows under the recommended answers.

### 1 · When do I close an issue as no longer worth fixing?

Some issues describe a real gap that has caused no harm in weeks, and the only fix would add a new check. Example: #179 (a merge attempt written twice) happened once, on 2026-10-11, and never again in 206 rows. Closing means `akrogon close` on GitHub with the reason written as the comment. You can reopen any of them.

Research: better-than-training · code at akrogon 96d7175c and issues/merge-attempts.jsonl, read 2026-12-06 · 0 of 21 issues are fixed in code; #172, #175 and #179 show no harm for weeks · this is why "fixed" cannot be the only close reason. Practitioner (search summaries only): Drew DeVault argues closing by age loses real bugs, Jeff Geerling defends pruning so the list stays readable · every close here needs a reason other than age.

- **1a (recommended)** Close when an issue is decided earlier, owned by another tool, or has had no harm for 30+ days and its only fix adds a new check. About 6 to 9 of the 21 close. Fewer leaves and less merge-line time. Cost: the lesson line behind a closed issue stays in learnings/LESSONS.md, so a later /learn-issues run can file it again.
- **1b** Close only what the code shows fixed, what an operator decision already rules out, or what an existing rule already covers. About 3 close. Everything else becomes a leaf.
- **1c** Close nothing. All 21 become charts.

```
affects 21 decisions in 7 charts
1a  21 issues -> close ~6-9 -> chart ~12-15
1b  21 issues -> close ~3   -> chart ~18
1c  21 issues -> close 0    -> chart 21
```

How to choose: 1a matches "see if some are no longer relevant" and "removing over adding". Pick 1b if you want every real gap fixed, even ones that never hurt.

Pitfalls avoided: 1a: a list full of issues nobody will fix. 1b: closing a gap that still exists only because it is old. 1c: deciding nothing for you.

Steers: the close or chart call for every issue in all 7 charts.

### 2 · If an issue asks again for something an earlier chart already decided, do I reopen it?

Five issues ask again for things decided before. You decided two of those yourself: on 2026-10-13 you ruled out blocking `pkill` with wrapper scripts, which covers #180 and #184. The other three were my own earlier autopilot picks: #173, #174 and #181. #174 has new evidence: the doc text chosen in October was deleted a day later.

Research: better-than-training · issues/chart/permit-bypass/forks/cross-leaf-kill.md, consumer-lesson-fixes/forks/worker-stash.md, run-scratch/forks/design.md, run-check-fidelity/forks/check-contract.md, read 2026-12-06 · two decisions are yours and three are A's; only #174 has evidence newer than its decision · reopening only on new evidence keeps already-argued questions closed.

- **2a (recommended)** Your own decisions hold. My earlier picks reopen only when the evidence is newer than the pick. #180 and #184 close as decided. #173 and #181 stay decided. #174 reopens.
- **2b** Every earlier decision holds. All five close as decided, #174 included.
- **2c** Every issue reopens its question. All five are argued again.

```
affects 5 decisions in 3 charts
        #180 #184 | #173 #181 | #174
2a      close      stay        reopen
2b      close      stay        close
2c      reopen     reopen      reopen
```

How to choose: 2a is the safe one. Pick 2c only if you have lost trust in the earlier picks.

Pitfalls avoided: 2a: keeping a fix whose doc text was deleted. 2b: ignoring evidence that arrived after a pick. 2c: paying the consultants to argue the same thing again.

Steers: #180, #184 (seat-shell chart), #173, #174 (run-check chart), #181 (seat-shell chart).

### 3 · When a rule in the skill text was not followed, do I add code that enforces it, or only reword the text?

Some issues say "only the skill text forbids this, nothing stops it". Example: #191, a seat set its own slice to the land's and ran the full test suite beside a merge, at load 157. The fix there removes an unchecked setting in one function (`src/scope.ts`). Others, like `pkill` from a seat (#180), have no akrogon code point to put a guard in.

Research: better-than-training · src/scope.ts runSlice, src/run-check.ts merge_checks refusal and stdin handling, read 2026-12-06 · #191, #193 and #176 each fix at one existing code point, and #176 gave 2 of 2 false greens · code is cheap only where a code point already exists. Practitioner (search summaries only): 2026 posts on agent guardrails agree "prompts steer, hooks enforce".

- **3a (recommended)** Code only when there was real harm, the text rule already existed or cannot reach the case, and the fix changes code akrogon already has, preferring a removal. Otherwise text or a lesson. #191, #193 and #176 get code. #180 and #181 do not.
- **3b** No new code guards this session. Text and lessons only.
- **3c** Code wherever possible, including harness hooks and separate system users for seats.

```
affects 9 decisions in 4 charts
3a  harm? + code point? -> change code (#191 #193 #176)
                   no   -> text/lesson (#180 #181 #183)
3b  every case          -> text/lesson
3c  every case          -> code, hooks, OS users
```

How to choose: 3a wins on harm per hour. 3c costs paid runs per harness and changes to your machine.

Pitfalls avoided: 3a: guards that nothing calls, and a repeat of the load-157 incident. 3b: the same false green coming back. 3c: building machinery to stop rare mistakes.

Steers: #191, #193 (seat-suite chart), #176 (run-check chart), #180, #181, #184 (seat-shell chart), #183, #177 (small-fixes chart), #169, #172 (checks chart).

### 4 · How far does the framework's new test rule (#194) reach in akrogon?

The rule: a run that builds a site, boots a server or drives a browser happens once, through `akrogon run-check`, with its log in the leaf report, and is not kept as a test. The suite keeps only small, fast tests of the crucial parts. Your 2026-12-04 decision said "small focused end-to-end tests always beat unit tests". The 12-06 rule narrows that. The old wording sits in 11 files, not the 4 the issue names.

Research: operator · framework issues/chart/lean-tests/forks/scoped-verify.md Taken Q4 and akrogon issues/chart/solo-leaf-implement/forks/test-stacking.md, read 2026-12-06 · the framework rule names build, boot and browser and keeps in-process mock servers that answer in under a second · a small CLI test is not what the rule cuts. Better-than-training: grep of akrogon at 96d7175c · 312 test files, none builds, boots or drives a browser.

- **4a (recommended)** Use the framework's own definition. Only build, boot or browser runs become one-time proofs. Small CLI and HTTP tests stay. All 11 files are reworded, and your 12-04 decision gets a dated correction line naming the 12-06 words. akrogon's own tests are not cut.
- **4b** Make every end-to-end test one-time, small CLI ones included, in every repo. akrogon's own tests/e2e files get rewritten or removed.
- **4c** Keep the 12-04 rule as the default and let each repo opt in to the framework rule.

```
affects 4 decisions in 1 chart
4a  build/boot/browser -> one run, log in report
    small CLI/HTTP     -> stays a kept test
4b  any end-to-end     -> one run, log in report
4c  default: kept e2e  ; repo opt-in -> one run
```

How to choose: 4a follows the framework's words exactly. 4b removes more but cuts tests the framework rule keeps.

Pitfalls avoided: 4a: losing cheap CLI tests that catch real bugs. 4b: slow browser and build tests still being written in client repos. 4c: two rules that disagree.

Steers: #194's wording, the 12-04 correction line, akrogon's own tests/e2e files (lean-proofs chart), and how #192 and #183 word their skill edits.

### 5 · Do fixes stay in akrogon, or may I also hand off work to the framework repo or change your machine?

Some issues are really problems in other places. #170 is a bug in hc. #168 is herdr-app and Hyprland freezing your window. #173's open part is a framework capture script. Part of #193 is framework's test-stage runner. Separate system users for seats (#184) would change your machine.

Research: better-than-training · framework issues/chart/lean-tests/forks/seat-full-verify.md (S1 to S3 already hold a framework step for #193), `systemctl --user list-units` (10 hc-shutdown units today under hc 0.1.23), read 2026-12-06 · the framework half of #193 already has a framework owner · akrogon-only loses nothing there.

- **5a (recommended)** akrogon only. The akrogon part of each issue is charted. Another repo's part is filed as a seed to that repo, and machine changes are written down for you. No leaf goes outside akrogon.
- **5b** Framework leaves allowed too. Charts with a framework part wait on the framework's merge line, which has 4 runs queued now.
- **5c** Machine changes allowed. Each one becomes a needs row you must approve before that chart can hand off.

```
affects 6 decisions in 4 charts
5a  akrogon part -> leaf ; other part -> seed/record
5b  akrogon part -> leaf ; framework part -> leaf (waits)
5c  akrogon part -> leaf ; machine part -> needs row (waits on you)
```

How to choose: 5a keeps every chart moving without you. Pick 5c only if you want separate seat users.

Pitfalls avoided: 5a: charts stuck waiting on another door or on you. 5b: a framework fix with no framework owner. 5c: an approved machine change that never gets made.

Steers: #168, #170 (outside chart), #173, #174 (run-check chart), #184 (seat-shell chart), #193 (seat-suite chart).

### 6 · How do I group the issues into charts, and in what order?

After #194, the order decides which leaves take akrogon's free slots first (2 of 4 are free now). #191 and #193 also block door t126's land-light-runs chart, which cannot let light runs pass beside a land until #193 is fixed. Six issues fix the same file, `src/run-check.ts`. Two leaves editing one file in parallel clash at merge.

Research: better-than-training · issues/chart/land-light-runs/INTAKE.md (#193 blocks its fence), issues/log.jsonl (16 akrogon leaves since 12-04, median 0.72 h each), read 2026-12-06 · grouping by file avoids merge clashes, and fixing #193 early unblocks another door · harm and unblocking first.

- **6a (recommended)** About 7 charts, one per area, with leaves split so no two open leaves edit the same file. Order: #194, then the seat full-suite fence (#191, #193, #192), then #166, then run-check false results (#176, #174, #173, #171), then the rest. I chart #191 and #193 here and tell t126.
- **6b** Two charts: #194, then everything else in one. Fewer exchanges, but one huge chart.
- **6c** Cheapest first: the closes, then the small fixes, then the big ones.

```
affects every decision in 7 charts
6a  #194 -> fence #191/#193 -> #166 -> run-check -> rest
6b  #194 -> one big chart
6c  #194 -> closes -> small fixes -> big fixes
```

How to choose: 6a fixes the worst harm first. Pick 6c if you want the list to shrink fastest.

Pitfalls avoided: 6a: two leaves clashing in one file, and t126's chart staying blocked. 6b: a chart too big to review. 6c: the load-157 problem waiting behind small fixes.

Steers: chart order and grouping for all 7 charts, and who owns #191 and #193.

### 7 · Do I pay for real model sessions to prove any of this?

Proving skill text with real seats costs paid sessions. Example: the 12-04 brake test ran 3 paid sessions of up to 30 minutes. #166 could be proven with a real stuck Claude seat, or with a stuck shell in a real hc terminal and no paid model.

Research: better-than-training · tests/e2e/brake.e2e.ts header and issues/chart/consumer-lesson-fixes/forks/signposts.md 3a, read 2026-12-06 · a previous session ran with no paid launches, and #194's own rule says a text change gets one recorded run, not a new paid test.

- **7a (recommended)** No paid model sessions this session unless a done-criterion cannot be shown any other way. Then the leaf uses the standing 2026-11-23 paid grant and names why.
- **7b** One bounded paid proof each for #194 (rerun the brake test) and #166 (a real stuck Claude seat).

```
affects 3 decisions in 2 charts
7a  text change -> recorded run + reviewer read ($0)
    #166        -> stuck shell in real hc ($0)
7b  #194 -> brake rerun (3 paid sessions)
    #166 -> real stuck Claude seat (paid)
```

How to choose: 7a is cheaper and follows #194's own rule. Pick 7b if you doubt seats follow reworded text.

Pitfalls avoided: 7a: paying to prove text a reviewer can read. 7b: trusting text that real seats ignore.

Steers: proofs for #194 (lean-proofs chart) and #166 (watch-unstick chart), and any per-harness proof.

Reply `1a 2a 3a 4a 5a 6a 7a`, or a numbered free-text answer.

Challenge check
A practitioner could say 1a closes real gaps (#172, #175, #179) only because they are quiet, and the re-filing loop C found means a closed issue may come back from /learn-issues. B leaned 1a (2b in its numbering), C offered a two-tier cut, D wanted "fixed" to need a real control or a passing old case. On 3a, C proposed thin PATH shims for `pkill` and `git stash` in seat tool-entry; your 2026-10-13 decision ruled out deny-pkill wrappers, so 3a leaves them out. On 6a, C and B agree #191 and #193 go second; D agrees. On 4a, all three agree the framework definition (build, boot, browser) is the line.

## Findings

Research returns: slots/signposts-research-B.md, slots/signposts-research-C.md, slots/signposts-research-D.md (2026-12-06). All three: no seed fixed in code at 96d7175c. B and C: #194's old wording is in 11 files. B: five seeds reargue an earlier Taken (two operator, three A). C: #191 to #193 block t126's land-light-runs. D: separate decision-point fixes (#194, #192) from boundary fixes (#191, #193).

## Taken

Operator 2026-12-06 (door t57w, verbatim): "1a | 2a | 3a | 4a | 5a | 6a | 7a"

Traps each taken route was shown to avoid:
- 1a: a list full of issues nobody will fix. Every close carries a reason other than age (decided earlier, owned by another tool, or no harm for 30+ days with a check-only fix). Accepted cost: a closed issue's lesson line stays and /learn-issues may file it again.
- 2a: keeping a fix whose doc text was deleted (#174 reopens); operator decisions hold (#180, #184 close as decided); A's earlier picks (#173, #181) stay unless evidence is newer.
- 3a: guards nothing calls, and a repeat of the load-157 incident. Code only with real harm, an existing or unreachable text rule, and an existing code point, preferring a removal.
- 4a: losing cheap CLI tests that catch real bugs. Build, boot and browser runs become one-time run-check proofs with the log in the report; small CLI and HTTP tests stay; all 11 carriers reworded; the 2026-12-04 test-stacking decision gets a dated correction line.
- 5a: charts stuck waiting on another door or on the operator. No leaf outside akrogon; another repo's part is filed as a seed to it; machine changes are recorded for the operator.
- 6a: two leaves clashing in one file, and t126's land-light-runs staying blocked. About 7 charts by area, no two open leaves editing one file; order #194, seat full-suite fence (#191, #193, #192), #166, run-check false results (#176, #174, #173, #171), the rest; #191 and #193 charted here with one message to t126.
- 7a: paying to prove text a reviewer can read. No paid model sessions unless a done-criterion cannot be shown otherwise, then the standing 2026-11-23 grant with the reason.

What the session prioritizes and gives up: it closes quiet, check-only and already-decided issues and fixes real harm first, in akrogon only, with no paid proofs. It gives up permanent guards for rare same-user shell mistakes and any fix inside hc, herdr-app or framework.

## Needs

none (0 rows under the recommended answers; 5c or 7b would add rows)
