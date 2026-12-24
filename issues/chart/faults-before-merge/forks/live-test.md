# Live before and after test

## Question

Does the picked change leave fewer serious faults in the code that lands, inside a few extra minutes per leaf, when real leaves run through the real lifecycle?

Asked by the operator in message 2 (`INTAKE.md`): the same kind of live test as in the last weeks, with metrics that give a before and after.

## Charting proofs

### Set 2026-12-23T17:54Z, before any arm started

Pattern: the solo-leaf-implement trial of 2026-12-05 and `issues/chart/slot-a-bench/REPORT-REAL.md` of 2026-12-10. Real `akrogon next` leaves with real seats in hc, one sealed box per leaf and arm, planned skill text in place of the release's.

Start: ten real Frelm leaves at the exact head their first review read in production, each with its own brief, design, plan and report. The change touches only what happens after the build, so plan and build are the same bytes in every arm and are not run again. The leaves were picked because serious faults were later found in them, so the counts say how the arms compare, not how often a normal leaf is faulty.

Arms, one fresh box each, started together per leaf:

| Arm | Slot B effort | check-issue text |
|---|---|---|
| before | medium | release 1663625b |
| look | medium | the look paragraph in `repair.md` (`direct/live/arms/look/`) |
| look-high | high | the same |

Effort is one value per slot, so `look-high` also repairs at high effort. A new session of slot B is used in all arms, as in production.

Budget: 30 leaf runs, 150 minutes each, 330 minutes in all, 15 boxes at a time. Reason: ten leaves is the operator's number for these tests ("Let's do 10 tests in total"), and three arms show what the text and the effort buy on their own.

Metrics:

- Deciding: distinct confirmed serious faults present on the head that lands, per leaf. Serious is the bar of the text: lost work, wrong result, leaked secret, money by mistake, stuck run, through steps a person, an agent or another job can take. The 21 known faults and new ones count together.
- How it is counted: for each leaf one reader gets the three landed heads under random names. It checks every known fault on all three, reviews what each head changed with the brief that found these faults in production, and checks every fault confirmed on one head for presence on the other two. So a lucky find on one head is charged to every head that has it.
- Limit: minutes from review start to merged.
- Also reported: landed or not, first-review Fixes and how many are serious, looks run and Fixes they raised, times in check.repair and check.fix, median and worst minutes, tokens, tests red at merge.

Marks:

- An arm beats another when its total of serious faults is at least a quarter lower and it is lower on at least three more leaves than it is higher on.
- `look` ships when it beats `before` and adds at most about 5 minutes at the median.
- `look-high` is information for the operator, whose setting the effort is. The report says what it adds over `look`.
- A leaf that does not land counts as a failed run and is shown, never as zero faults. Leaves are compared only where both arms landed.
- When no mark is met but `look` is lower, all arms get a second run on the same heads before a pick. When it is still unclear, today's text stays.

### False start, 2026-12-23T17:55Z

15 boxes were stopped about two minutes into their first reviews, before any verdict. The pilot had shown that Frelm's newer tests start a nested `bwrap`, which the boxes refused, so every leaf would have been red at `akrogon verify`. Nothing of the stopped runs is used.

Two box faults were behind it, both in the test set-up and not in Frelm. The boxes hid parts of `/proc`, so they now unmask it. Frelm's route tests also lay a temporary disk over the repo and over `~/.cache`, which the kernel refuses on a container's own disk and over a mounted folder, so each box's home is now a folder on the host's disk with the browsers copied in. After that `fence.test.ts` and `walk.test.ts` pass in a box on started-jobs (7 pass, 0 fail, before 1 pass and 6 fail).

### Arms started, 2026-12-23T18:06Z

`direct/live/out1/`, the arms, marks and budget above unchanged. The full lint, typecheck and test run on all ten heads was started in ten more boxes at the same moment, with no model call (`direct/live/suite2/`), so it was not finished before the arms began. All arms of a leaf start together, so this load falls on them alike.

Result of that check, 2026-12-23T18:20Z: nine heads are green in a box (1852 to 2272 pass, 0 fail). started-jobs had 7 red cases, all timeouts at 10 seconds or their fallout. It is the only head from before Frelm raised its test limit from 10 to 30 seconds, and its builder met the same random timeouts in production (`implementation/report.md`). Its arms had not started. Its starting copy now has Frelm's own two commits for that limit in the base (776717f3 for the checker's test numbers, ddf3a621 for the limit) and the leaf rebased on them, the same in all three arms. A first try with the limit alone turned three checker tests red. The other nine starting copies are untouched.

### Second false start, stopped 2026-12-23T18:30Z

15 boxes were stopped after about 24 minutes, before any leaf landed. Every finished `akrogon verify` was red on the same two cases in all three arms (`walk clients across hc sessions`, `a leftover case file of another hc session`), on leaves that are green outside the lifecycle. Cause: the box config left out `run_root`, which the real machine config sets to `/tmp/akr-run`. Without it a check gets a longer temp folder, and hc refused the helper's socket path (123 bytes, the system allows 107). The earlier proof had run the tests directly and not through `akrogon run-check`, so it could not show this. Boxes now set `run_root` as the machine does, and both files pass through `akrogon run-check` (12 pass, 0 fail).

Before the next start all ten heads run their full check through `akrogon run-check` with that config, and then the merge check (`direct/live/suite3/`). The arms start only when it is green. Nothing of the stopped runs is counted. The budget of 30 leaf runs starts again in full: 15 started runs of this attempt and 15 two-minute runs of the first were spent on box faults.

Seen in the stopped runs, not counted: on file-truth the repairs of two arms (`before` and `look`) broke the same seven existing cases, which the check caught before merge.

Result, 2026-12-23T18:42Z: nine heads are green on the full check and on the merge check, each run in a box with the arms' config (`direct/live/suite3/`). started-jobs ran there on its limit-only copy and was red on the three checker cases above plus `a cut-off check resumes only the gates that did not finish`, a timing case that passed in both earlier runs. Its builder reported the same file as randomly red in production. The rebuilt copy is checked in `direct/live/suite4/`.

### Arms started again, 2026-12-23T18:43Z

All 30 leaf runs from zero in `direct/live/out1/`, same arms, marks and limits. started-jobs is ninth in the queue and starts after its copy is checked.


started-jobs' rebuilt copy, 2026-12-23T18:44Z: green on the full check (1831 pass, 0 fail) and the merge check.

### Merge check could not download ffmpeg in a box, found 2026-12-23T18:59Z

The boxes have no way out to GitHub and take ffmpeg from a local copy named in `FFMPEG_BINARIES_URL`. The merge check runs with a clean environment, so its nested `frelm init` lost that name, and leaves whose merge check runs that stage ended `failed` with their own work green. It is a box fault, not a leaf or arm fault.

- The first 15 boxes (five leaves, all three arms) started without the name in the repo's `pass_env`. Boxes started later get it from `seat.py`.
- A run that stopped only on this is landed by `direct/live/recover.sh`: same head, no model call, the name passed, the leaf moved back to merge as an operator would. The old result stays as `out1/<box>-failed/`.
- Its minutes count up to its first move to merge plus the land that worked. The wait and B's report of the stop are left out. B's tokens still include that report.
- Both writing-check-repairs runs landed this way.

### Grading started 2026-12-23T19:30Z

- The first build of the grading copies took the box's local `main`, which a merge does not move. The landed code is the box's `origin/main`. `blind.py` was corrected and every copy built again before any grader started.
- own-run-keeps-folder: all three arms landed the reviewed head unchanged, so both known faults are in all three. It gets no grader and counts the same for every arm.
- One grader per leaf, given `GRADING.md`, the leaf's folder and its lines of the key (`graded/<leaf>/known.md`).
- started-jobs starts from a rebuilt commit in its boxes (Frelm's two later commits under it), so its grading copy takes base and reviewed head from the frozen copy. For repair-jobs, mockup-rounds and git-bytes the frozen copy and the earlier source give the same two commits.

### Before/after result, 2026-12-23T19:59Z

Serious faults left in the landed code, one run per version and leaf, graded without names, names matched after the last grade:

    leaf                           before       look  look-high
    batch-verdicts                      6          5          2
    file-truth                          6          5          3
    finish-leaves-no-trace              5          5          4
    git-bytes                           2          3          3
    hook-and-units                      4          3          1
    mockup-rounds                       5          4          3
    own-run-keeps-folder                2          2          2
    repair-jobs                         8          5          7
    started-jobs                        1          2          1
    writing-check-repairs               9          8          6
    all                                48         42         32
    known                              20         19         20
    new                                28         23         12
    harm                               23         19         15
    look vs before: total -12%, fewer on 6, more on 2
    look-high vs before: total -33%, fewer on 7, more on 1

Rows below the leaves: all serious faults, faults of the key, faults outside the key, faults with harm 4 or 5. Minutes from review to merge, median and slowest: before 17.4 / 24.3, look 16.9 / 26.5, look-high 22.9 / 37.5.

- By the marks set before the runs (at least a quarter lower, and lower on at least three more leaves than higher): `look-high` wins, `look` does not (12% lower).
- The faults of the key do not move (20, 19, 20). The whole gain of `look-high` is in other serious faults (28 to 12). The key holds what the production review missed, so it is the hard part by its making.
- `look-high` adds 5.5 minutes at the median, a little over the mark of about 5, and 13 minutes at the slowest leaf.
- Not known: how much of the gain is the effort alone. No version ran high effort without the look.
- One run per version. One grader per leaf.

### Second live run, set 2026-12-23T20:37Z before it started

Why: the final (`forks/other-ways.md`) says one review at high effort, not a pair. No version so far ran high effort without the look, so nobody knows whether the paragraph earns its place. If high effort alone does the job, no skill text changes at all.

- Same ten leaves, same frozen starts, same boxes and limits. Versions: `before2` (medium, release text), `high` (high, release text), `look-high2` (high, look paragraph). Budget: 30 leaf runs, 150 minutes each, 330 minutes in all, 15 boxes at a time. Reason: `before` and `look-high` get their second run, and the missing version gets its first, in one grading.
- Graded nameless by fresh graders, one per leaf. Counts are compared inside this grading only, never with the first one, because the graders differ.
- "Beats" is the mark of the first run: a total at least a quarter lower, and lower on at least three more leaves than higher.
- The look ships only when `look-high2` beats `high`. When it is at least 10% lower without beating it, these two get one more run on the same heads and the two runs are added. Otherwise the look is dropped and the text stays as it is.
- `high` is the answer when it beats `before2` and the look is dropped. When `high` does not beat `before2` and `look-high2` does, `look-high` is the answer.
- Minutes are reported beside it, median and slowest.

### Result of the second live run, 2026-12-23T21:51Z

All 30 runs landed. Serious faults left in the landed code, graded nameless by nine fresh graders:

    leaf                           before2        high  look-high2
    batch-verdicts                       4           1           1
    file-truth                           8           4           6
    finish-leaves-no-trace               7           6           5
    git-bytes                            2           3           2
    hook-and-units                       5           2           1
    mockup-rounds                        6           4           2
    own-run-keeps-folder                 2           2           2
    repair-jobs                          6           8           5
    started-jobs                         2           2           2
    writing-check-repairs                8           4           5
    all                                 50          36          31
    known                               20          21          19
    new                                 30          15          12
    harm                                26          16          13
    high vs before2: total -28%, fewer on 6, more on 2
    look-high2 vs before2: total -38%, fewer on 7, more on 0
    look-high2 vs high: total -14%, fewer on 5, more on 2

Minutes from review to merge, median / slowest: before2 16.6 / 28.6, high 25.4 / 31.9, look-high2 25.9 / 36.5.

- `high` beats `before2` by the mark: 28% lower, fewer on 6 leaves, more on 2.
- `look-high2` is 14% lower than `high`, fewer on 5, more on 2. That is at least 10% and does not beat it, so by the rule these two get one more run and the two runs are added.
- The faults of the key do not move again (20, 21, 19). The gain is in the other serious faults (30, 15, 12).
- High effort costs 8.8 minutes at the median, more than the 2 to 5 the operator called fine and near the 10 they called too long. The look costs half a minute.
- own-run-keeps-folder landed the reviewed head unchanged in all three and counts the same.

### Third live run, set 2026-12-23T21:53Z before it started

`high3` and `look-high3` on the same ten starts, same box and limits: 20 leaf runs of 150 minutes, 14 boxes at a time. Reason: the rule above. Graded nameless, two copies per leaf. Totals of runs two and three are added, and the look ships only when it beats `high` on them by the same mark (a quarter lower, and lower on at least three more leaves than higher, by the sum per leaf).

### Result of the third live run and the pick on the look, 2026-12-23T22:52Z

All 20 runs landed, ten fresh graders, nameless. Both runs added:

    leaf                        run2 high  run2 look  run3 high  run3 look   sum high   sum look
    finish-leaves-no-trace              6          5          7          6         13         11
    git-bytes                           3          2          2          3          5          5
    file-truth                          4          6          4          3          8          9
    hook-and-units                      2          1          2          1          4          2
    writing-check-repairs               4          5          5          4          9          9
    own-run-keeps-folder                2          2          2          1          4          3
    batch-verdicts                      1          1          2          1          3          2
    repair-jobs                         8          5          5          4         13          9
    started-jobs                        2          2          1          1          3          3
    mockup-rounds                       4          2          2          4          6          6
    all                                36         31         32         28         68         59
    known                              21         19         19         17         40         36
    new                                15         12         13         11         28         23
    harm                               16         13         16         12         32         25
    look vs high, both runs: -13%, fewer on 5, more on 1. Beats by the mark: False

- The look does not beat `high` by the mark (13% lower, 25% needed), so it is dropped and the text stays as it is.
- It was lower in every round (12% at medium in run one, 14% and 13% at high), so a small gain is likely real. It is too small for the bar set beforehand.
- Minutes over all three runs, median / mean / slowest: today's text medium 17.1 / 17.7 / 28.6 (20 runs), high without the look 24.3 / 22.9 / 31.9 (20 runs), high with the look 24.4 / 25.1 / 37.5 (30 runs). High without the look adds 2.8 minutes to the review and 2.3 to the repair, medians.
- `high` was compared with today's version in one round only (36 against 50). `high` with the look was in two (32 against 48, 31 against 50).
- About 20 faults of the key stay in every version. High effort lowers the number of serious faults and does not remove them.

## Taken

A's pick, not operator words (Full autopilot, 2026-12-23): high effort for slot B with today's text. It beats today's version by the mark set beforehand (36 against 50 serious faults). Report: `REPORT.md`.

- The cost is 7 minutes at the median and 5 at the mean, above the operator's 2 to 5 at the median and under their 10. The operator decides whether it is worth it, because the setting is in their own machine config.

### Fourth live run, set 2026-12-24 before it started

Reopened after `forks/other-ways.md` `### Finding on the pick, 2026-12-24`. The operator said "yes, run the test."

- `high4`: today's text, slot B at high effort. `pair4`: the same, plus one second reviewer. Sonnet 5.6 at high effort gets the attack brief of the earlier review test and reads the same head at the same moment. B writes its own findings first, then checks Sonnet's and repairs what it confirms (`direct/live/arms/pair/SKILL.md`). `repair.md` is unchanged.
- Same ten starts, box and limits as before: 20 leaf runs of 150 minutes, 14 boxes at a time. Budget: these 20 runs, ten Sonnet reviews of 20 minutes at most, ten graders.
- Sonnet runs on the host in a closed-off copy and its file is put into the box when it is done. Its login is not copied. So this measures the review and repair, not how akrogon would start the second reviewer.
- A Sonnet review that fails or passes 20 minutes arrives as "No review was written" and is not run again.
- Mark, on all serious faults left in the landed code, nameless grades: the pair ships when it has a quarter fewer than `high4` and is lower on at least three more leaves than higher. Between 10% and 25% fewer: one more run of both, and the same mark on the two runs added. Less than 10%: dropped.
- Told beside it, never a pass by itself: the watcher's known faults left, new faults, harm 4 and 5, minutes, tokens.
- A pair run whose Sonnet review never arrived still counts for the pair.

### Fourth live run, arms changed 2026-12-24 before any result

The operator asked for GPT medium with Sonnet high after it, the way Frelm did it, to manage the budget. `pair4` was stopped about two minutes in, no review was written, and its seven boxes are thrown away. `high4` goes on.

- `after4`: today's text, slot B at **medium**. When B's repairs are committed, Sonnet 5.6 at high effort reads the repaired head with the attack brief, once. B checks its findings, repairs what it confirms, then does the final proofs and merges (`direct/live/arms/after/`). Frelm did the same reading after the merge and opened a new fix leaf for the findings.
- Compared with `high4`, same mark as set above, and the budget beside it. B at medium used about 118k new, 5.3M cached and 13k written tokens per leaf in the earlier runs, high 242k, 10.1M and 26k. One Sonnet review of 40 earlier ones: 147k new, 3.7M cached, 34k written, 4.4 minutes.
- When `after4` is within 10% of `high4` on serious faults, it counts as equal and the cheaper one in GPT tokens and minutes is told to the operator as such. No further run for that case.

### Three `after4` runs thrown away and started again, 2026-12-23T23:23Z, before any run landed

- In file-truth, finish-leaves-no-trace and own-run-keeps-folder, B did not wait for Sonnet. It started a GPT helper of its own, which wrote `second-review.md` in about half a minute. The text did not say who starts the reviewer.
- One sentence added to `direct/live/arms/after/repair.md`: the request starts the reviewer, B starts none and never writes the file. The three leaves start again from zero, and the three leaves not yet started get the same text.
- batch-verdicts, git-bytes, hook-and-units and writing-check-repairs waited and got the real Sonnet review under the first text, so they go on. The old runs are kept in `direct/live/void/`.
- Shipping needs that sentence or a command that does the waiting.

### Faults a repair brings in: measured, and a limit set 2026-12-23T23:28Z before any grade of the fourth run

- "New" in the tables above means not on the watcher's list. It does not mean caused by the repair. Traced by the commit of each cited line, `high` in runs two and three (68 faults left): 40 on the list, 13 without a repair line, 8 on repair lines only, 3 partly, 4 not traceable. So about 11 of 68. Rough: a repair can break a line it did not touch. The seed's own count was 9 of 60.
- For `after4` the head Sonnet read is known, so the faults that came in after it can be counted: the fault is absent at that head and present in the landed code.
- Limit: at most 2 such faults over the ten leaves. Above it, the version does not ship as it is, whatever its total. The first remedy is to repair less, not to check more: after the second review B repairs only what ends in lost work, a wrong result, a leaked secret, wasted money or a stuck run, and writes the rest down.

### Fourth live run stopped by the operator, set 2026-12-23T23:30Z before any grade

- Stopped 2026-12-23T23:30:05Z on the operator's words. Graded: the five leaves where both versions had every repair committed: writing-check-repairs, git-bytes, batch-verdicts, hook-and-units, own-run-keeps-folder. Eight landed or reached merge. Two `after4` runs (hook-and-units, own-run-keeps-folder) were stopped in their last full test run, so their minutes are a lower bound, and a fault that test run would have caught is not repaired in them. The other five leaves have no finished pair and are left out.
- Rule for five leaves: WIN when `after4` has at least a quarter fewer serious faults and is lower on at least two more leaves than it is higher. Within 10% is equal. Anything else is told as it is, with no further run unless the operator asks. Limit on faults that came in after the second review: 1 instead of 2.
- Five leaves are a small sample: one leaf can move the result a lot, and that is told with it.

### Fourth live run, result 2026-12-24 (five leaves, blind graders)

| Leaf | high4 | after4 |
|---|---|---|
| writing-check-repairs | 8 | 5 |
| git-bytes | 3 | 1 |
| batch-verdicts | 2 | 2 |
| hook-and-units | 1 | 3 |
| own-run-keeps-folder | 2 | 1 |
| all serious faults | 16 | 12 |
| on the known list | 9 | 4 |
| not on the list | 7 | 8 |
| harm 4 or 5 | 9 | 4 |

- Headline rule: 25% fewer, lower on 3, higher on 1. That is a WIN exactly on the line, so one fault more would have missed it.
- Limit on faults brought in after the second review: **broken, 4 against 1**. writing-check-repairs N2 and N3 (a probe on the head the second reviewer read and on the final head), batch-verdicts N2 and own-run-keeps-folder N1 (graders' probes on the earlier code). By the rule set before grading `after4` does not ship as it is.
- The same step added at least 8 repairs of whole faults: writing-check-repairs K3, K4, N4, git-bytes K1, batch-verdicts N1, hook-and-units N3, own-run-keeps-folder K1, K2. So about two removed for each one added.
- `high4` has it too: at least 3 of its 16 came from its own repair (writing-check-repairs K4 and N4, hook-and-units N3). The leak is the repair step, not the second reviewer.
- All 4 have one shape: the repair changed what a check lets through or refuses, and a case on the other side broke. The operator's rule (repair only serious findings) would have stopped at most 1 of the 4, because the other 3 came from repairs of serious findings.
- hook-and-units: its three faults in `after4` were in the head the second reviewer read and it missed them.
- Codex credits per leaf about 98 against 148, two `after4` runs cut off in their last test run. Minutes on the three finished pairs 19.3, 19.8, 19.7 against 19.9, 17.9, 17.5.
- Limits: five leaves. The permission check denied some grader probes, not retried: git-bytes K2, N1 and writing-check-repairs N1 rest on reading, and batch-verdicts is partly judged by reading.

### Case list, checked on the finished runs without any GPT, set 2026-12-23T23:50Z before any list was written

- Five Sonnet sessions, one per leaf, write one script of cases from the contract and the reviewed code only. They do not see the repaired code or the grades. Two rules: every promise of the brief gets a case, and every rule the leaf changed that lets through or refuses gets a case on each side.
- The scripts then run on both landed versions. Counted: the 4 faults the second repair brought in and the 3 hook-and-units faults both reviews missed.
- Works when at least 4 of the 7 turn a case red where the graders found the fault. The mark came with a consultant's return (`slots/simpler-way-notes-1-C.md`). Told beside it: how many of all graded faults it shows, false reds, run time.
- Limits: it does not show that seats would follow the rule or repair well, only that the list would have shown the fault.
- Set after the five sessions started and before any list was read: this check is a sanity check on one repo. The rule text is the general form in `slots/merged/simpler-way-notes-1.md`, and the sessions wrote under the narrower wording.

### Case list, result 2026-12-24 (five lists, 166 cases, each run under 10 s)

- Against the mark: 0 of 7 (writing-check-repairs N2, N3, own-run-keeps-folder N1, batch-verdicts N2, hook-and-units K1, N1, N2). Failed: a list written beforehand does not show what a repair breaks.
- All graded serious faults, counted beside the mark as set:

| Leaf | high, left | shown by the list | medium + second reviewer, left | shown |
|---|---|---|---|---|
| writing-check-repairs | 8 | 1 (N4) | 5 | 0 |
| own-run-keeps-folder | 2 | 2 (K1, K2) | 1 | 0 |
| hook-and-units | 1 | 1 (N3) | 3 | 0 |
| git-bytes | 3 | 3 (K1, K2, N1) | 1 | 1 (N1) |
| batch-verdicts | 2 | 0 | 2 | 0 |
| Total | 16 | 7 | 12 | 1 |

- So cases written from the brief before the review show 7 of the 16 faults the high review merged. This was not the mark and was seen after the fact. 9 left is the best case: it assumes every shown fault gets repaired and the repair brings in nothing.
- Each list took one Sonnet session of 4.5 to 6.7 minutes and 162,000 to 226,000 tokens. Whether the reviewing seat would write the same cases inside its own review is not shown.
- Red cases with no graded fault: writing-check-repairs 1n-above-sections in both versions, not judged true or false.
- The first batch-verdicts run was void (two runs shared one temp folder) and was repeated one after the other.

### Repair rule, checked with Sonnet on the saved copies, set 2026-12-24T00:25Z before any run

- Operator's yes 2026-12-24 (INTAKE, "Yes, but can you mesh your idea with Neon's"). No GPT.
- Start: the exact commit before the second repair of the medium plus second reviewer version, on the three leaves where that repair brought in the 4 faults, with the same second review. Two rules: `direct/live/repair-test/rules/old.md` (the repair text as it ran, shortened) and `new.md` (the combined rule: both sides of each changed rule after the change, used the real way, small things only written down). Two runs per leaf and rule, 12 in all, blind to grades, rule names and each other. Key: `direct/live/repair-test-key.json`.
- Counted: the 4 faults (writing-check-repairs N2, N3, batch-verdicts N2, own-run-keeps-folder N1) in each result, 8 chances per rule.
- Works when the new rule leaves at most 2 of 8 and fewer than the old rule. When the old rule also leaves at most 2, the check says nothing about the rule. The case lists of the earlier check run on every result for other breaks.
- Limits: Sonnet repairs here, another model does it in production. The new rule differs in two things at once (both sides, and small things not repaired). Only three leaves, chosen because the repair went wrong there.
- The same check with gpt-6.3-astra medium, the operator's ask, set 2026-12-24T00:28Z before any run: one run per leaf and rule, 6 sessions, 4 chances per rule, through `codex exec` on the host with the same files. Key: `direct/live/repair-test-key-gpt.json`. Told as counts beside the Sonnet mark, too few for a mark of its own. Cost is read from the session files.

### Repair rule, result so far, 2026-12-24

- Three Sonnet runs with the new rule still going, they cannot change the mark. Each result checked by `direct/live/repair-test/harm/`, proven first on versions with known faults: none of the 4 in the start, each found where the blind graders found it.
- Sonnet: new rule 3 of 5 chances so far, old rule 2 of 8. The mark (at most 2 of 8 and fewer than the old rule) is missed, and the old rule at 2 of 8 means the Sonnet check could not have shown a gain.
- gpt-6.3-astra medium: new rule 1 of 4, old rule 2 of 4. About 33 credits per repair with the new rule, 27 with the old, 180 in all.
- writing-check-repairs N3 came back in all 6 runs of that leaf, under both rules and both models: the review's own Fix F2 asks to ignore bare digits. The other three faults came back in 2 of 15 chances, one per rule. A single run says little about them.
- All listed Fixes held in all 15 results.
- Update: batch-verdicts/2 (Sonnet, new rule) brought none back, so Sonnet new is 3 of 6. own-run-keeps-folder 1 and 2 still open.
- A told the operator the review part ("try both sides before reading the plan") was not tested. Wrong. Today's text already reads `plan.md` only after its own view, and `use`, `challenge` and `short` already told the reviewer to use the product (`forks/use-the-result.md`): `use` 14 of 34 against 10 at high effort, 4 against 3 at medium, not clearly more. No new round for it.
- Settled: another wording of review or repair is not tested again. Effort and a second reader of another model moved the numbers, wording did not. Not tested yet: using the finished feature in the last leaf.

### Repair rule, final result, 2026-12-24: missed

| Of the 4 faults, brought back | old rule | new rule |
|---|---|---|
| Sonnet | 2 of 8 | 3 of 8 |
| gpt-6.3-astra medium | 2 of 4 | 1 of 4 |

- Mark missed. The rule does not ship. writing-check-repairs N3 came back in 6 of 6, the other three faults in 2 of 18 chances. Every listed Fix held in all 18 results.

### Using the finished feature at the end, set 2026-12-24T00:39Z before any run

Operator 2026-12-24: "Yes, dont limit it, test it out with medium + real test end leaf and high + real test end leaf." The rule text he approved, one session, `direct/live/use-test/BRIEF.md`. The session gets the merged code and the contract, never a grade, a known fault or a version name.

- Part 1, one-leaf issues (70 of the 94 closed Frelm issues have one leaf). The ten leaves of the second live run, landed with slot B at medium (`before2`) and at high (`high`), same graders. gpt-6.3-astra uses the medium result at medium and the high result at high. 20 sessions. Counted: how many of the serious faults the graders found in that version the session runs into, and confirmed serious ones the graders missed.
- Part 2, issues of several leaves. runtime, proof-tools, post-merge-fixes-69, -10, -5, at the commit after their last leaf, with everything production had already checked. gpt-6.3-astra medium and high, Sonnet as a second look, one run each, 15 sessions. Counted: confirmed serious faults seen.
- The step is worth it when, at the effort it would ship with, part 1 finds at least 25% of the serious faults left on at least 4 of 10 leaves, or part 2 finds a confirmed serious fault on at least 3 of 5 issues, and the median session stays at 5 minutes or less (the operator's 2 to 5 minutes). Part 1 passing means every issue does it, only part 2 passing means only issues of several leaves.
- Compared as whole versions: faults left for medium, medium plus real use, high, high plus real use, with credits and minutes. The scorer does not know version, effort or model, and every fault outside the grades is checked on the code.
- Limits: finding is measured, the repair after it is not, and repairs can bring in new faults. The ten leaves were picked because they had faults.

#### Correction 2026-12-24T00:46Z, before the second start

- The first GPT start is void. Its box could not write the runtime folder Frelm uses, seen in most started runs. Stopped with 5 of 30 done (66.7 credits), kept in `runs-locked-box/`, not counted. Those 5 had found none of the known faults and one possible new one.
- All 30 start again, each in its own sealed machine view with working runtime and state folders and a real private hc possible. Checked before the start: 28 Frelm tests in 5 files pass in the box. Same brief, versions, efforts and mark.
- Added view, the mark is unchanged: a checker who sees no result and no version sorts the 56 known faults by how a real user gets there (ordinary use, a bad day, contrived) and by harm. The table is also shown for the faults ordinary use can reach.
- Second start: the Sonnet run of proof-tools hit the machine's file-watcher limit (518,521 of 524,288, most of it slot D's idle terminal watching `direct/`). Terminal closed, 145,817 in use, no GPT run was hit. That one Sonnet run is void and starts again.
- Sorted blind, 54 of the 56 known faults: ordinary use 26 (21 real harm), a bad day 20 (16 real), contrived 8 (6 real). Left at medium 50, of them contrived 6. Left at high 36, contrived 5.

#### Runs done, 2026-12-24, before the check of the new faults

- 30 of 30 GPT runs ended cleanly, 808.9 credits (plus 66.7 void). Per run: one-leaf medium 19.3 credits and 140 s median, high 30.7 and 192 s, several leaves medium 24.5 and 171 s, high 37.3 and 230 s. One run of 30 took longer than 5 minutes (348 s).
- Part 1 missed, whatever the check says: known faults found medium 2 of 50 (mockup-rounds N2, K2), high 2 of 36 (mockup-rounds K1, K2), repair-jobs K2 at most in part. Counting every new report as real, at most 2 leaves of 10 at medium and 3 at high reach 25%, the mark is 4.
- Part 2 hangs on the check. Claims are in `direct/live/use-test/check/claims-{A,B,C,D}.md` without model, effort or run. Checkers reproduce each one and judge harm and reach.

#### Result of using the finished feature at the end, 2026-12-24: missed, both parts

32 new claims reproduced blind (`direct/live/use-test/check/verdicts-{A,B,C,D}.md`): 31 real or real but narrower, 1 not real (D7).

- Part 1, one leaf: missed (above). New and worth a repair: `frelm update` always fails, `chromium-bidi` is not in the lock (D5), seen by medium and high on git-bytes.
- Part 2, issues with a confirmed serious fault, of 5, mark 3 at the effort that ships (high):

| | contrived ones counted | without them |
|---|---|---|
| gpt high | 2 (post-merge-fixes-10 A1, runtime C3) | 1 |
| gpt medium | 3 (post-merge-fixes-10 A3, -69 B1, -5 B4) | 2 |
| Sonnet | 3 (post-merge-fixes-10 A5, -69 B3, proof-tools C9 and C10) | 2 |

- Medium reaches the mark only with a contrived fault, and high is what ships. The step does not ship.
- Different runs on the same code ran into different faults, so one run finds a small, changing share.

### Fifth live run, set 2026-12-24T01:15Z before it started

Operator 2026-12-24: "Run the test. ... See if its better and not much more expensive and slower. If it works chart it ... The new attacker can be slot C in the lifexycle if its better model."

- `pair5`: slot B at high effort with today's review, and beside it, on the same head from the same moment, an attack review by another model (Sonnet 5.6 high, `direct/replay/text/attack`). B writes its own findings first, checks the other's, then one merged list and one repair. Only an unmet criterion or real harm in ordinary use or on a bad day is repaired, the rest is written down (`direct/live/arms/pair5/`). `repair.md` is unchanged.
- Same ten frozen starts, box and limits. 10 leaf runs, 150 minutes each at most, about 1,500 Codex credits, approved. No new run of `high`: its landed code of runs two and three is graded again beside `pair5`, three nameless copies per leaf, because counts of different graders are not compared.
- Graders do not run on the attacker's model. They also sort each fault by reach (ordinary, badday, contrived).
- Better: faults worth a repair (real harm, ordinary or badday) left in the landed code are at least a quarter fewer than the mean of the two `high` runs, and lower than that mean on at least three more leaves than higher. All serious faults together are lower too.
- New faults from the repair (absent at `reviewed`, present at `landed`): at most 2 more than the mean of `high`.
- Not much slower or more expensive: median minutes from review to merge at most 5 above `high` (24.3), Codex credits per leaf at most a quarter above `high` run three.
- All of it or it does not ship. No further paid run for a near miss.
- Told beside it: the watcher's known faults left. A leaf that does not land is shown and never counts as zero faults.

### Result of the fifth live run, 2026-12-24

All ten landed, every attack review arrived (2.0 to 8.7 minutes). Ten fresh graders, three nameless copies per leaf. Files: `direct/live/out5/`, `graded5/`, `tally5.py`.

    worth a repair, per leaf      high   high3   pair5
    batch-verdicts                   2       3       1
    file-truth                       4       5       2
    finish-leaves-no-trace           6       6       3
    git-bytes                        3       2       1
    hook-and-units                   1       0       1
    mockup-rounds                    5       3       4
    own-run-keeps-folder             2       2       1
    repair-jobs                      7       6       4
    started-jobs                     1       1       1
    writing-check-repairs            6       8       6
    worth a repair                  37      36      24
    all serious                     41      42      29
    watcher's known faults          21      19      10
    brought in by the repair         6       7      11
    fixed (at reviewed, gone)       36      36      53
    minutes, median / worst  25.4/31.9 20.2/29.8 24.1/36.8
    Codex credits per leaf         175     176     211

- Met: 34% fewer faults worth a repair, fewer on 7 leaves and more on 1, all serious 30% fewer, minutes level at the median, credits 20% up.
- **Missed: new faults brought in by the repair, 11 against a mean of 6.5. The limit was 8.5.** By the marks set before the run it does not ship.
- Seen only afterwards, so no reason to change the mark: new faults per fixed fault are close in all three (0.17, 0.19, 0.21). The attacker has more fixed, so more repairs can go wrong. Of the 29 faults left, 11 are new (38%). Under today's setup 13 of 83 are (16%).
- Of the 11, six also appear in a `high` run and two are contrived (one of them in both `high` runs too). Three worth a repair are in `pair5` only: a skipped husky hook, a deliverable left out of an approval, a refused repair job.
- First version to move the watcher's known faults: about 20 in every earlier `high` run, 10 here.
- Limits: one run of `pair5`, one grader per leaf, ten leaves picked because they had faults. Credits exclude the attacker's own use, which is not Codex. The repair-jobs grader filled `harm` with the kind of harm, so the harm row is not used.

A does not hand off: a mark was missed, and the operator called new faults from repairs "huge". The choice goes to the operator with both numbers. The leaf is drafted up to the handoff in the meantime.
