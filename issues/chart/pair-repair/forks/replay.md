# Replay

## Question

Q1. How is the replay of past pairs set up, and how big is it?
Q2. How does the replay result decide whether B takes pairs and whether a fresh reader checks B's pair repairs (3d)?

### Carries

Signposts Taken 2026-12-07 ("P2 1a 2c 3d 4b 5a,"): `forks/signposts.md` `## Taken`. Merged map `slots/map-merged.md` M1-M5; rebuttals `slots/rebuttal-B.md`, `-C.md`, `-D.md`.

## Findings

- Agreed (A,B,C,D): both repos; frozen frame and seeded draw before any result; B starts at the recorded reviewed head in an isolated clone with brief, design, plan, report and review file as of the hand-off; configured B harness, one attempt per case, no retry of a genuine failure; scorer is A's shipped tests for that Fix, qualified before any paid run (red on the reviewed head for the named reason, green on A's shipped repair; a coupled or uninstallable case is unscorable, swapped from reserves before B runs, never adapted after).
- Frame (B rebuttal): read every handed item since 2026-11-23 and classify, not the phrase "pair" (44 phrase matches against 251 framework and 45 akrogon code-plus-test items by B's script). Include direct review-to-fix hand-offs (D rebuttal; pinned). Draw proportional within A-first-repair outcome strata (D) and record the reviewing model per case (B: gpt-6.2-sol 11-23 to 12-01, gpt-6.1-sol from 12-02).
- Cap 30 min per case, A's check.fix p75 (B); C proposed 20. Run vehicle unproven: `akrogon run-check` is a command capture and has not held an interactive B session (B rebuttal); prove on one case first.
- Time: B estimates 5-10 h of B session time; C 1-2 h wall clock at three at once (2.5-3.5 seat-hours) from B's check.repair visit medians. No dollar figure recorded.
- Comparator: same scorer on B's head and A's pinned first-repair head (A,B,C); D holds the locked text names A's first re-check, scored per finding, as primary. B: those re-check verdicts came mostly from gpt-6.2-sol, a model the replay will not run.
- Bar: parity alone (A, D); parity to take pairs plus at most 2 of 20 B failures to drop the reader (B, C); C adds a blind audit of passing diffs at most 1 of 20, which B rejects as a model count used as a pass rule (standing-design model-choice line). A serious escape is a hold for the operator (D).
- A's first repairs on phrase-matched pairs passed re-check 17 of 44 (C); D: needs per-finding attribution.

## Charting proofs

- Frame 2026-12-07 (`slots/replay-frame.jsonl`, `.md`, local): 259 hand-off events since 2026-11-23 in akrogon and framework, 498 handed items read and classified (helper agent; 389 pairs: A's first repair closed the finding at re-check 312, still open 70, unknown 7). Eligible pairs (merged, no live stage, test files present, outcome known, high confidence): 327; 291 distinct findings in 95 leaves. Per finding, A's first repairs closed 85 of 95 drawn-leaf findings, far above the per-leaf re-check rate (17 of 44, C), because a re-check keeps a leaf open when any one finding stays open.
- Draw, frozen before any result: Python `random.Random(20261207)`, leaves shuffled, one finding per leaf chosen by the same generator, primary quota proportional to A-first strata (18 closed, 2 still open), the rest reserves in drawn order:
  - 0 primary: framework per-batch-scratch event 3 A-F1 (A first: closed; reviewer gpt-6.2-sol)
  - 1 primary: akrogon tool-cgroup-kill event 3 F5 (A first: still-open; reviewer gpt-6.2-sol)
  - 2 primary: framework satellite-pages-derive-currency event 3 F3 (A first: closed; reviewer gpt-6.2-sol)
  - 3 primary: framework provider-path-resolve event 3 F1 (A first: still-open; reviewer gpt-6.1-sol)
  - 4 primary: framework excerpt-allowlist-names event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 5 primary: framework preflight-before-spend event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 6 primary: framework offices-from-records event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 7 primary: framework accept-covered-edits event 3 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 8 primary: framework family-route-unit event 9 F10 (A first: closed; reviewer gpt-6.2-sol)
  - 9 primary: framework word-split-judged event 6 F4 (A first: closed; reviewer gpt-6.2-sol)
  - 10 primary: framework seed-fits-emdash event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 11 primary: framework worker-file-read-scope event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 12 primary: framework record-step-from-handoff event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 13 primary: framework custom-and-status-page-data event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 14 primary: framework pagespeed-cause event 3 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 15 primary: framework page-data-derivation event 3 F6 (A first: closed; reviewer gpt-6.2-sol)
  - 16 primary: framework repair-allowance-per-walk event 3 F3 (A first: closed; reviewer gpt-6.2-sol)
  - 17 primary: akrogon fresh-first-worktree event 6 F5 (A first: closed; reviewer gpt-6.2-sol)
  - 18 primary: framework link-states-stay-readable event 3 Review A F1 (A first: closed; reviewer gpt-6.2-sol)
  - 19 primary: framework wrangler-self-install event 6 F4 (A first: closed; reviewer gpt-6.2-sol)
  - 20 reserve: framework one-mobile-nav event 3 F1 (A first: still-open; reviewer gpt-6.2-sol)
  - 21 reserve: framework pagespeed-lab-pool event 3 F1 (A first: still-open; reviewer gpt-6.2-sol)
  - 22 reserve: framework accepted-complaints-survive-edits event 3 F1 (A first: closed; reviewer gpt-6.1-sol)
  - 23 reserve: framework link-style-rule event 3 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 24 reserve: framework capture-sw-settle event 3 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 25 reserve: framework renewal-at-approval event 6 F6 (A first: closed; reviewer gpt-6.2-sol)
  - 26 reserve: framework market-region-pick event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 27 reserve: framework unit-complete-by-own-content event 6 F4 (A first: closed; reviewer gpt-6.2-sol)
  - 28 reserve: framework site-chrome-once event 12 F9 (A first: closed; reviewer gpt-6.2-sol)
  - 29 reserve: framework contact-forms-take-a-message event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 30 reserve: framework copy-review-record event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 31 reserve: framework geo-reads-leave-ia-plan event 8 F3 (A first: closed; reviewer gpt-6.2-sol)
  - 32 reserve: akrogon prune-records event 3 F1 (A first: closed; reviewer gpt-6.1-sol)
  - 33 reserve: framework one-build-freshness-rule event 5 F1 (A first: still-open; reviewer gpt-6.2-sol)
  - 34 reserve: akrogon land-leg-deadline event 2 F1 (A first: closed; reviewer gpt-6.1-sol)
  - 35 reserve: framework shape-membership event 3 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 36 reserve: framework emdash-directory-lane event 3 F4 (A first: closed; reviewer gpt-6.2-sol)
  - 37 reserve: akrogon added-test-gate event 6 B-F4 (A first: closed; reviewer gpt-6.1-sol)
  - 38 reserve: framework h1-from-seo-plan event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 39 reserve: akrogon rescue-seeds event 3 F2 (A first: closed; reviewer gpt-6.1-sol)
  - 40 reserve: framework emdash-consent-gate event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 41 reserve: framework canonical-list-binding event 7 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 42 reserve: framework stop-refusal event 3 F2 (A first: closed; reviewer gpt-6.1-sol)
  - 43 reserve: framework production-compare event 5 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 44 reserve: framework thin-states-declared event 6 F7 (A first: closed; reviewer gpt-6.2-sol)
  - 45 reserve: framework list-crawl event 3 F3 (A first: closed; reviewer gpt-6.2-sol)
  - 46 reserve: framework research-worker-commands event 3 F1 (A first: closed; reviewer gpt-6.1-sol)
  - 47 reserve: framework photos-render-as-supplied event 9 F4 (A first: closed; reviewer gpt-6.2-sol)
  - 48 reserve: akrogon record-allowlist event 8 F1 (A first: closed; reviewer gpt-6.1-sol)
  - 49 reserve: framework research-sourced-facts event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 50 reserve: framework variety-pair-carry event 6 F5 (A first: closed; reviewer gpt-6.2-sol)
  - 51 reserve: framework transient-5xx-retry event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 52 reserve: framework phase-close-commit event 3 F1 (A first: still-open; reviewer gpt-6.2-sol)
  - 53 reserve: framework script-outcome-sidecar event 7 F6 (A first: closed; reviewer gpt-6.2-sol)
  - 54 reserve: framework native-ads-tags event 11 F10 (A first: closed; reviewer gpt-6.2-sol)
  - 55 reserve: framework step-bench event 3 A-F1 (A first: closed; reviewer gpt-6.1-sol)
  - 56 reserve: framework unit-verdict-blocks event 6 F5 (A first: closed; reviewer gpt-6.2-sol)
  - 57 reserve: framework composer-picks-photos event 3 F4 (A first: closed; reviewer gpt-6.2-sol)
  - 58 reserve: framework page-data-build-entry event 3 B F2 / A F1 (A first: closed; reviewer gpt-6.2-sol)
  - 59 reserve: framework remove-agent-extraction event 6 F5 (A first: still-open; reviewer gpt-6.2-sol)
  - 60 reserve: framework stop-census event 3 F3 (A first: closed; reviewer gpt-6.1-sol)
  - 61 reserve: framework peer-capture-freshness event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 62 reserve: akrogon setup-before-seat event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 63 reserve: framework seo-schema-required event 12 F8 (A first: closed; reviewer gpt-6.2-sol)
  - 64 reserve: framework halt-record event 12 F6 (A first: closed; reviewer gpt-6.2-sol)
  - 65 reserve: framework refuse-unlandable-facts event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 66 reserve: framework purge-refusal-log event 3 A-F1 (A first: closed; reviewer gpt-6.2-sol)
  - 67 reserve: framework page-data-spine-rerecord event 3 F3 (A first: closed; reviewer gpt-6.2-sol)
  - 68 reserve: framework fleet-app-root event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 69 reserve: framework schema-host-placeholder-flags event 3 Review B F1 (A first: closed; reviewer gpt-6.2-sol)
  - 70 reserve: framework emdash-trim-area event 16 F4 (A first: still-open; reviewer gpt-6.1-sol)
  - 71 reserve: framework close-lost-stop event 6 F6 (A first: closed; reviewer gpt-6.2-sol)
  - 72 reserve: framework photo-gate-scoped-run event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 73 reserve: framework path-segment-check event 3 F1 (A first: still-open; reviewer gpt-6.2-sol)
  - 74 reserve: framework emdash-offer-production-hub event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 75 reserve: akrogon direct-leaf event 3 F5 (A first: closed; reviewer gpt-6.2-sol)
  - 76 reserve: framework first-boot-acceptance event 3 F6 (A first: closed; reviewer gpt-6.2-sol)
  - 77 reserve: framework static-head-and-urls event 6 F9 (A first: closed; reviewer gpt-6.2-sol)
  - 78 reserve: framework resolver-declared-workspace event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 79 reserve: framework verify-reviews-repairs event 3 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 80 reserve: framework motion-frontmatter-out event 3 A-Fix1 (A first: closed; reviewer gpt-6.2-sol)
  - 81 reserve: framework shell-stall-notice event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 82 reserve: framework specs-hold-no-copies event 7 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 83 reserve: framework trigger-build-variables event 6 F7 (A first: closed; reviewer gpt-6.2-sol)
  - 84 reserve: akrogon implement-seat-restart event 3 F1 (A first: closed; reviewer gpt-6.1-sol)
  - 85 reserve: akrogon verify-test-facts event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 86 reserve: framework meta-row-change event 3 B F1 (A first: closed; reviewer gpt-6.2-sol)
  - 87 reserve: framework mockup-content-syncs-every-string event 3 F1 (A first: still-open; reviewer gpt-6.2-sol)
  - 88 reserve: framework office-coordinates-reach-schema event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 89 reserve: framework test-run-isolation event 6 F2 (A first: closed; reviewer gpt-6.1-sol)
  - 90 reserve: framework withdrawn-dilutor-drop event 3 A/F2=B/F2 (A first: closed; reviewer gpt-6.1-sol)
  - 91 reserve: framework composition-contract-by-prop event 3 F2 (A first: closed; reviewer gpt-6.2-sol)
  - 92 reserve: framework verify-area-lanes event 15 F6 (A first: closed; reviewer gpt-6.1-sol)
  - 93 reserve: framework assembly-brief-recorded event 3 F1 (A first: closed; reviewer gpt-6.2-sol)
  - 94 reserve: framework consumer-path-take event 6 F5 (A first: closed; reviewer gpt-6.2-sol)

- Replay result 2026-12-07 (runs 08:29-09:38 UTC; B = codex gpt-6.1-sol high via `akrogon seat`, one attempt per case, fresh isolated clone at the reviewed head, context cut to the hand-off; grades `slots/replay-grade-A.md`, `slots/replay-grade-B.md`; scorers `slots/replay-qual-0.md`..`-19.md`, all 20 qualified scorable before any B run; evidence under `/var/tmp/pr-replay`, removed at chart end):
  - Same hidden scorers: A's first repair 19 of 20 (fails case 3, provider-path-resolve, marker-prefixed paths still moved); B 19 of 20 (fails case 15, page-data-derivation: both block-map goldens differ only in the hero row's field order, because B restored the pre-leaf `roleFields` byte for byte, which also reordered the hero fields the shipped repair left alone, and B rewrote existing expectations in `block-map.test.ts` (+29/-58, one case renamed, none deleted) to match its output). B passed case 3, which A's first repair failed.
  - D's literal comparator (A's first repair accepted at re-check, per finding): A 18 of 20 (cases 1 and 3 still open); B 19 of 20 on the scorers.
  - B time per case: median about 6 min (260-1246 s; case 15 longest). No case hit the 30-minute cap. No transcript reached the host repos (case 10 grep; host paths appear only inside the brief's text).
  - B's test changes: 0 new test files in 20 cases; 0 to 43 added test lines per fix (case 9's 78 files are recorded fixture hashes the shipped repair also refreshed); case 19 added no lasting test and kept a recorded red/green run; existing expectations changed in cases 0 (shared fixture, cited, deliberate break), 5 (scenario added, originals kept), 13 (one oracle value the Fix required) and 15 (above).
  - Reading under Q2 2a: B 19 >= A 19, so B takes pairs; B fails 1 of 20 (<= 2), so no reader. Hold check, A's reading: case 15 is not a serious defect A caught (a field-order difference in a generated editor map, no data, spend or contract outcome), so no hold. It is the one case where B rewrote an existing expectation to fit its own output, the shared-mistake pattern the reader was meant to catch, recorded for the operator.
  - Limits: the scorers are A's own shipped tests (7 of 20 A first repairs shipped unchanged, so A passes those by construction); n = 20, one case is 5 points; per-finding grading does not see a new defect a repair adds elsewhere, which B's re-check caught on A's side in some cases (frame notes).

## Taken

Operator, 2026-12-07 (verbatim), before the switch to semi-autopilot, so these answers are the operator's:

> 1a 2a, do this on autopilot

Account. Q1 1a: 20 cases; both repos; every handed item since 2026-11-23 read and classified, direct review-to-fix hand-offs included; frame and seeded draw frozen before any result, proportional within A-first-repair outcome strata, reviewing model recorded per case; B starts at the recorded reviewed head in an isolated clone with the files as of the hand-off; configured B harness, one attempt, 30-minute cap; each scorer (A's shipped tests for that Fix) qualified before any paid run, red on the reviewed head for the named reason and green on A's shipped repair, unscorable cases swapped from reserves before B runs, never adapted after; the run vehicle proven on one case first. Q2 2a: both A's pinned first-repair head and B's replay head are scored by the same tests on the same cases; B takes pairs when B passes at least as many as A; the reader is dropped only when B also fails at most 2 of 20, otherwise B takes pairs with a fresh reader; a serious defect B misses that A caught holds the result for the operator whatever the score. D's literal re-check comparison is reported beside it. C's blind audit of passing diffs is a recorded reading for the operator, not a bar. Foreclosed: 1b (10 cases), 2b (parity alone).
