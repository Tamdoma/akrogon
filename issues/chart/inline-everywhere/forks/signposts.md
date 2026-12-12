Verbatim copy; the original is in issues/chart/blind-merge/forks/signposts.md.

# Signposts: blind-merge

Original for the door session opened 2026-12-12T09:57:44Z (charts blind-merge, phase-log-eacces, inline-everywhere).

## Question

This round sets the direction for the 3 charts in this session: which goes first, what happens to worker mode, how far fixes reach, and what proof each owes. The charts are blind-merge (#204, you answer every fork), phase-log-eacces (#203) and inline-everywhere (#201), where I answer the forks. Two things stay in force: #204's decision (D1–D4, Q1–Q3, Not in scope) and your values (simplest wins, removing beats adding). The needs sheet has 1 row, and it is only used if you pick 2b or 3b.

### 1 · Which chart goes first?

You ranked #204 first. C found that #203 is happening right now. codex 0.177.1 locks its own `/proc` files, so every phase move by a codex seat loses its log row, and slot B is codex by default in every repo. I checked this here: both running codex processes refuse the read. A chart handed off early starts building while I chart the next one.

Research: better-than-training · live check on this host 2026-12-12 (`/proc/<codex pid>/environ` owned by root, read refused, codex-cli 0.177.1) and codex source `process-hardening` calling `PR_SET_DUMPABLE 0` (C, read 2026-12-12) · the loss hits every codex move, not a rare case · made "#203 first" an option.

- **1a (recommended)** phase-log-eacces, then blind-merge, then inline-everywhere. #203 is small and I answer its forks, so it hands off after one charting pass and its fix builds while we work on #204. Cost: you wait for that pass before #204's first round.
- **1b** blind-merge, then phase-log-eacces, then inline-everywhere. This keeps your ranking, and you start answering now. Cost: codex moves keep losing rows until #204 hands off, which takes hours.

```
affects 1 decision in 3 charts
1a  now ──► #203 chart ──► #204 rounds (you) ──► #201
                 └─► #203 fix builds meanwhile
1b  now ──► #204 rounds (you) ──► #203 chart ──► #201
            rows lost on every codex move ────┘ until here
```

How to choose: 1a if you can come back after a short wait. 1b if you have time now and later you don't.

Pitfalls avoided:
- 1a: log rows keep disappearing while a long chart runs.
- 1b: you have to come back later for #204.

Steers: session chart order (blind-merge, phase-log-eacces, inline-everywhere).

### 2 · What happens to worker mode (`implement: subagents`)?

All 13 repos set `implement:` themselves: 3 are inline and 10 use subagents. So changing the default alone changes no existing repo. On Dec 5 you chose to "delete the worker path after 15 akrogon leaves run inline". Between 23 and 36 have done so since, and nothing counted them. Akrogon already ignores retired config keys (`src/config.ts` `withoutKey`), so retiring the key needs no edits in the other repos.

Research: better-than-training · `issues/chart/solo-leaf-implement/forks/verdict.md` (read 2026-12-12): workers cost about 2x the tokens in past records and 7x in the trial, with quality no worse without them; `src/config.ts:81`, `:290` · made "delete now" possible without touching other repos.

- **2a (recommended)** Delete worker mode now. One mode remains, today's inline: A builds alone and B does the first review alone. The `implement` key is retired and ignored in all 13 repos. This removes the worker protocol, the wave rules and the A+B first-review split. Undo cost: bring the code back from git history. Whether standalone implement runs keep helpers is decided in the chart.
- **2b** Make inline the default, switch the 10 repos' files, and keep workers as an opt-in. This needs edits on main in 10 repos (needs row N1) and keeps all the worker code.
- **2c** Run the overdue comparison on the inline leaves first, then decide. This costs one more chart, and the 10 repos keep running workers until then.

```
affects 3 decisions in 2 charts
            akrogon code        10 other repos
2a  before  2 modes + key       implement: subagents
    after   1 mode, key gone    line ignored, A alone
2b  before  2 modes + key       implement: subagents
    after   2 modes, inline     10 file edits -> inline
            default
2c  now     unchanged           workers keep running
    later   2a or 2b, decided on the comparison
```

How to choose: 2a if the Dec 5 evidence plus the inline leaves since then are enough. 2c if you want numbers before other repos change.

Pitfalls avoided:
- 2a: a trigger nobody counts (none is left), config edits in client repos, and old config files failing to load (the key is ignored, not refused).
- 2b: losing worker mode for a big from-scratch build.
- 2c: deciding for other repos on akrogon's evidence alone.

Steers: inline-everywhere: delete or flip; inline-everywhere: edits in other repos; blind-merge: R9 (check-issue's two blind first reviews exist only in worker mode).

### 3 · May this session change files in other repos?

Fixes in akrogon reach every repo through its release. Only two things would need writes elsewhere: switching repo config files (only under 2b) and rebuilding log rows already lost in other repos (#203). Rebuilding a lost row means guessing its time and verdict.

Research: better-than-training · `src/phase.ts` numbers visits from the log, and `src/timing.ts` and `src/turn.ts` read it too (B, read 2026-12-12) · guessed rows would skew counts, so "record the gap" is recommended.

- **3a (recommended)** No. Everything lands through akrogon's release. Lost rows stay lost, and the #203 chart records the date range so later readings can skip it.
- **3b** Yes, on main in registered repos' `issues/` files, with your approval for each write (needs row N1).

```
affects 2 decisions in 2 charts
3a  akrogon release ──► all 13 repos
    lost rows: recorded as a gap (dates), never rebuilt
3b  akrogon release ──► all 13 repos
    + edits on main in other repos (configs, rebuilt rows)
```

Pitfalls avoided:
- 3a: invented history in timing and scoreboards, and writes in client repos.
- 3b: holes in counts that read the log.

Steers: phase-log-eacces: rebuild lost rows; inline-everywhere: config edits.

### 4 · Fix only what each report names, or the shared cause behind it?

Each report names one symptom of a wider cause. #203: the same `/proc` read also runs at 7 places in dispatch (`src/next.ts`), and three files treat `/proc` errors three different ways. #204: R9 asks about plan-issue and check-issue. plan-issue has no peer merge, and check-issue's two reviews hold findings, not competing ideas. #201: deferred work with a trigger nobody counts, and workers running a different model than slot A.

Research: better-than-training · `src/transcript.ts:12-42`, `src/reconcile.ts:386-393`, `src/verify-pass.ts:94` (C, read 2026-12-12) · recommend fixing the shared cause when it sits in the same code.

- **4a (recommended)** Fix the shared cause when it is the same code path, for example one `/proc` reader used by both log and dispatch. File a new report for a different mechanism, for example untracked deferred triggers. Charts stay small.
- **4b** Fix only what the report names, for example catching EACCES in the log append. This is the smallest diff, but dispatch can still break on the same read.
- **4c** Fix everything related in the same chart. Fewer reports, but bigger leaves and longer charting.

```
affects 4 decisions in 3 charts
#203 example
4a  one /proc reader ──► log row  + dispatch (7 spots)
4b  catch in log append ──► log row only
4c  4a + all /proc readers + all post-commit writes
#201 deferred-trigger pattern
4a  new report      4b  nothing      4c  in this chart
```

Pitfalls avoided:
- 4a: a fourth way of handling `/proc` errors added on top of the other three.
- 4b: charts growing past their report.
- 4c: a sibling path breaking the same way next week.

Steers: phase-log-eacces: log only or transcript layer; blind-merge: R9 reach; inline-everywhere: deferred-trigger pattern; inline-everywhere: helper model mismatch.

### 5 · What proof does each chart owe, and when?

Paid model runs fall under your standing approval. #204's swapped-label test hid the labels and added the "reason for every drop" rule at the same time, so the script's own effect is unmeasured. #203 can be tested free on a real codex process. #201's comparison scripts already exist.

Research: practitioner · Panickssery, Bowman, Feng 2024 (arXiv 2404.13076): models recognise and favour their own text; Zheng et al. 2023 (arXiv 2306.05685): LLM judges show position and self-preference bias · relabelling hides the label but not the writing style, so a re-measure should keep A's own note in the set.

- **5a (recommended)** Run free proofs before handoff: a real codex process for #203, and the script's output checked for #204. #204's paid label-swap replay runs after it lands, as a dated reading. It adds a "reason rule only" arm, so we learn whether the script earns its place.
- **5b** Also run the paid replay before #204 hands off. This adds a measurement pass of about 20 to 40 decider runs and delays #204.
- **5c** No re-measure. This is the cheapest, but we never learn whether the script did anything.

```
affects 4 decisions in 3 charts
5a  chart ─ free proofs ─► handoff ─► land ─► paid replay
                                              (dated reading)
5b  chart ─ free proofs ─ paid replay ─► handoff ─► land
5c  chart ─ free proofs ─► handoff ─► land  (no reading)
```

How to choose: 5a unless you want the measurement to be able to stop #204 before it ships.

Pitfalls avoided:
- 5a: holding a decided change for a measurement, and keeping a script nobody checked.
- 5b: shipping on a guess.
- 5c: paid runs that change nothing.

Steers: blind-merge: re-measure timing; blind-merge: reason-rule-only arm; phase-log-eacces: proof form; inline-everywhere: whether the comparison runs.

Reply `1a 2a 3a 4a 5a`, or a numbered free-text answer.

Challenge check
- Order (1): you asked for #204 first and manual. 1a delays your first #204 round by one charting pass. C raised the order, and B and D did not address it.
- Worker mode (2a): Anthropic's multi-agent write-up (B's source) finds parallel agents pay off on broad, independent work. 2a gives that up for lifecycle leaves, and only the Dec 5 evidence covers coding leaves.
- Proof (5a): B notes that random order and hidden labels cannot show the absence of every bias. The replay tests labels only, and style recognition remains a stated limit.

## Findings

Research exchange returns, 2026-12-12: slots/signposts-research-A.md, slots/signposts-research-B.md, slots/signposts-research-C.md, slots/signposts-research-D.md (all in issues/chart/blind-merge/). Live check 2026-12-12: codex-cli 0.177.1 processes 2853866 and 4049486 have root-owned `/proc/<pid>/environ`, read refused, `cmdline` readable.

## Taken

Operator 2026-12-12, after a simpler reprint ("elid"), verbatim: "1a | 2a | 3b - we need to get rid of the mode, but only that change and nothing else | 4a - but this should already be a part of akrogon. If it's not we need to make it a staple during the charting process | 5a | n1 - yes, you get the permission"

Door's reading (correct it if wrong):
- 3b: writes in other registered repos are limited to removing the `implement:` line from each repo's `issues/config.yaml`. Lost log rows are not rebuilt; #203 records the gap. No other write outside akrogon.
- 4a: checked 2026-12-12, chart-issues has no rule to fix a shared cause where the same defect also sits (grep of SKILL.md, assets/questions.md, assets/standing-design.md). Per the operator's words it becomes its own chart, cause-first, added to this session's list.

Account, per route taken:
- 1a avoids log rows disappearing while a long chart runs. Order: phase-log-eacces, blind-merge, inline-everywhere, cause-first.
- 2a avoids an uncounted trigger and two code paths kept alive.
- 3b (narrowed) avoids holes in counts from stale config lines, without rebuilding history.
- 4a avoids stacking a fourth error rule beside three.
- 5a avoids holding a decided change for a measurement and keeping a script nobody checked.

The session will prioritize fixing live record loss first and removing code over keeping options. It gives up worker mode for big builds and the lost rows' history.

## Needs

- N1 · approval to write on main in other registered repos' `issues/` files (config lines, rebuilt log rows). Consumers: inline-everywhere, phase-log-eacces. Destination: authorization record in this file. Done when you approve or decline. Used only under 2b or 3b. Status: supplied 2026-12-12 ("n1 - yes, you get the permission"), bound by the 3b reading: remove the `implement:` line only.
