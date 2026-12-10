# Bench design

## Question

Q1 Topology: how are the 40 leaves placed? (a) two mirrored bench repos in one tier, one per arm, identical single-commit base, `slots.a` only in each repo's `issues/config.yaml` (B blind), 20 file-disjoint tasks per repo; (b) one repo per attempt (40 repos), byte-identical base for every attempt; (c) one repo with ISSUE.md `slots.a` overrides.

Q2 Corpus: what are the 20 tasks? (a) a fresh small TypeScript/bun repo with 20 new tasks of mixed size (about 6 easy, 9 medium, 5 hard), each with hidden tests and a reference solution; (b) a history-stripped snapshot of a real TS codebase with 20 injected tasks; (c) tiered tasks in a stripped real codebase, longest first.

Q3 Correctness: what is the oracle? (a) hidden tests outside the repos, validated before any paid run (base fails, reference passes), run at two points: A's head at its first check.review entry (before B can repair) and the final merged main; final merged pass is primary, A-only pass and B rescues are reported; timeouts and failed leaves count as fails; (b) as (a) plus a blinded read of every discordant pair by a model not in either arm; (c) lifecycle metrics only (merged, fix rounds, repairs).

Q4 Run control: how is the 120-minute limit held? (a) 1-task-per-arm paid pilot first, then all 20 pairs at once (tier max_active 20, 10 per arm), start order alternated per pair, fix_rounds 3, a per-leaf cap of 45 minutes enforced by the driver (stop and count as fail), a whole-run stop at 120 minutes; (b) as (a) but 5+5 in waves; (c) no pilot.

Q5 Measures and verdict: (a) speed = A-active minutes per leaf (A prompt to seat_done rows) and wall minutes plan start to merged, compared on jointly correct pairs plus success-by-deadline; tokens = per-leaf sum over every slot A pi session file in timings.jsonl prompt rows: input, output, cacheRead, cacheWrite, reasoning reported where present and never added to output; B's codex tokens reported separately; no dollar figure (both report cost 0, no recorded price); verdict = correctness first (exact McNemar on exclusive wins, "inconclusive" allowed), then paired median speed, then paired median output tokens; (b) as (a) plus dollars from a pinned price table.

Q6 Lifecycle B and seat setup: (a) machine default codex gpt-6.1-sol high for B in both arms, `implement: inline`, real `bun test` check, no broadcast, `worktree_root` in the tier temp; codex folder trust answered once per bench repo root before the run and proven in the pilot; (b) B on pi to avoid trust prompts.

Q7 Delivery: (a) door-only charting measurement: scratch harness under the chart's direct/ holder, discarded after; REPORT.md in the chart; chart Closed; no leaf; (b) also land a token-extractor leaf.

### Carries

- Signposts (A's picks): 1a correctness then speed then tokens; 2a run itself <= 120 min; 3a SWE high vs Ember max; 4a fresh small tasks, labelled short leaves; 5a separate tier; 6a report only, operator switches. forks/signposts.md.
- Map findings: slots/map-A.md, map-B.md, map-C.md (merged in CHART.md).
- Process lock: repeated/concurrent whole runs are a charting measurement, never a leaf criterion or seat run (shapes.md `## Preflight and validation`).

## Findings

- Blind notes: slots/bench-design-A.md, -B.md, -C.md; merged: slots/bench-design-merged.md; rebuttals: slots/bench-design-rebuttal-B.md, -C.md (2026-12-09).
- Confirmed by A: `seat_done` is written only when a phase needs more than one seat (src/phase.ts:611), so never under inline; every issues/log.jsonl move carries `head`; ~/.codex/config.toml trusts `/home/ivan` (whether that covers new worktrees is unproven).

## Taken

A's picks under Full autopilot (not operator words), 2026-12-09:

- Q1 (a) two mirrored repos `bench-swe` and `bench-ember`, own bare origins, same base SHA, `slots.a` in each repo's issues/config.yaml. Reason: fewest moving parts, B blind via ISSUE.md, separate queues (B,C). Each task is file-disjoint with its own tests on a frozen core; each leaf's base SHA is recorded; grading uses specific SHAs. Rejected: (b) 40 repos (A's first lean): setup and per-pass scan cost; (c) unblinds B and mixes queues.
- Q2 (a) fresh TS/bun repo, 20 tasks (6/9/5 intended), validated base-fail/reference-pass, frozen before any paid call. Rejected: (b)/(c) time and leak risk.
- Q3 (a) final pass = merged within cap and hidden tests plus base tests pass on the landed SHA (primary); A-only pass on the `head` of the first implement->check.review move; "recovered" vs "B rescue" by whose commit changed the result. Plus (B's point) every discordant pair is read with arm labels stripped by consultant C (already live, in neither arm, no new launch), recording test-or-spec fault with reason in REPORT.md; a faulty oracle invalidates the pair in both arms, disclosed, never turned into a pass. Rejected: third paid judge (cost); no audit (one brittle test can flip n=20).
- Q4 first frozen pair is the pilot, counted only if nothing changes after it. Rolling admission, start arm alternated per pair, 10 per arm (tier max_active 20, repo max_active 10), per-leaf cap 40 min from admission (stop + timed-out fail), AKROGON_CHECK_DEADLINE_MS 300000, `full: []`, fix_rounds 3 (disclosed vs production 12), whole-run stop at 120 min from the first full-run admission; never-admitted tasks are missing, timeouts are failed attempts; fewer than 20 complete pairs is reported as target missed with cause. Reason: 2 rounds of ~20-min leaves fit 120 min with margin; 5 per arm needs 4 rounds. Standing dissent (B): 5+5 rolling and a 25-30 min cap to limit 429s, CPU noise and a wedged leaf's cost; provider errors are logged per arm so throttling shows.
- Q5 A-active minutes primary speed (A visit from delivered A prompt to the visit's closing move, net of waits), wall plan-start-to-merged reported beside it (C's dissent: wall primary); both on joint successes and all pairs with success-by-deadline. Tokens per (a) as merged: deduplicated slot A pi files incl. compaction, input/output/cacheRead/cacheWrite, reasoning as sub-field only, error rows counted, B separate, no dollars. Verdict: exact McNemar on exclusive wins; non-significant = "correctness inconclusive"; then a switch is recommended on speed/tokens only when the faster arm has at least the incumbent's final passes, labelled correctness-unproven; otherwise no switch recommended (B; C would withhold always). This narrows signposts 1a's "then speed decides" and is recorded as such.
- Q6 (a) codex gpt-6.1-sol high as B, inline, `bun test` and typecheck checks, no broadcast; tier root and worktree_root under $HOME as a hypothesis for no trust dialog; the pilot's two B launches in two worktrees prove it, else the driver answers 'Trust and continue' on B terminals (B's correction).
- Q7 (a) door-only measurement, scratch under direct/, REPORT.md plus results.json in the chart before teardown, chart Closed, no leaf. chart-usage.ts missing-reasoning bug: recorded only, offered to the operator as a seed.

Final-shape check 2026-12-09 (slots/bench-design-final-check-B.md, -C.md), corrections adopted by A:

- Q4 (C): one deadline, 120 min from the first pilot admission, never reset; the remaining 19 pairs are admitted as soon as both pilot leaves have B running in check.review with no trust prompt, not after the pilot lands.
- Q1/Q3 (B,C): opaque repo names `bench-x` and `bench-y`, prefixes `bx`/`by`; the arm map lives only in the run folder; C's audit gets the frozen task text, the failing assertion and normalized observations in random order, with no repo, path or seat names.
- Q1/Q6 (B): each repo has its own `worktree_root` (`<run>/wt-x`, `<run>/wt-y`), since an explicit root is not suffixed by repo name (src/config.ts:390-399).
- Q6 (B): run folder at a short path `$HOME/.akr-bench/<run>` with runtime `<run>/rt`, keeping socket paths under 107 bytes.

## Charting proofs

(pilot and run budgets recorded here when run)

- P0 free tier proof, 2026-12-09T11:29Z, A (claude, t57w): `bun direct/harness/bench.ts setup ~/.akr-bench/dry <stub corpus>` then `akrogon status` and `akrogon config` in each repo with AKROGON_HOME/XDG_RUNTIME_DIR of the tier, then `bench.ts teardown`. Identity: operator's local account, logged-in harnesses untouched. akrogon release 5ddc50c1. Result: both repos share base 90c6f148; effective seats bench-x a=pi meta/muse-ember-1.1 max, bench-y a=pi devin/swe-2-1-max high, b=codex gpt-6.1-sol high in both; hc session akr-bench started with two spaces. Cleanup: teardown left none of socket, app home, core state; run folder removed. Limits: no seat launched, so dispatch, listener wakes, codex trust, pi transcripts and land are unproven; the paid pilot covers them.
- P1 pilot finding, 2026-12-09T11:52Z: the $HOME trust hypothesis failed. codex 0.173.0 showed "Trust this folder?" for the bench-y worktree and said trust applies to the repository root; the first B prompt was recorded `failed` at the 60 s start proof (bench-y timings 11:47:57). A answered it once with `hc keys t3 enter` (operator confirmed: "Yes, confirm the trust."); codex wrote `[projects."/home/ivan/.akr-bench/r1/bench-y"] trusted` and B proceeded. A background watcher answers the one remaining prompt for bench-x and exits once its entry exists. Retained: two trust entries in ~/.codex/config.toml naming the run repos, removed at teardown.
- P2 paid run r1, 2026-12-09 11:45–12:40Z, A (claude, t57w): `akrogon run-check --name slot-a-bench-run --holder <chart>/direct -- env BENCH_LEAVES=40 BENCH_DEADLINE_MIN=120 BENCH_CAP_MIN=40 bun direct/harness/bench.ts run ~/.akr-bench/r1`; budget 40 leaves, 120 min, 40-min cap, reason: signposts 2a and bench-design Q4; grant: standing 3b paid launches on the logged-in pi (devin, meta) and codex accounts. Result: `check slot-a-bench-run: 0 direct/check-slot-a-bench-run-1796820008302-248095.log`; 40 admitted, bench-y (ember) 20 merged, bench-x (swe) 16 merged and 4 timeout-cap; collect graded every A-review head and landed SHA (results.json). Cleanup: `bench.ts teardown` left none of socket, app home, core state; a later `hc ls` restarted an empty core, stopped with `hc server stop` and its state removed; both codex trust entries removed (backup in scratchpad); ~/.akr-bench removed. Limits: short synthetic tasks, one run per pair, unmatched effort (see REPORT.md Limits).
