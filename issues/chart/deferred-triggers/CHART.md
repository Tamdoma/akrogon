# Chart: deferred-triggers

## Destination

Work a chart owes later is written where something reads it: same-repo code waiting on a leaf is a leaf with `blocked-by`; every other owed step sits in a waiting-only chart section that `akrogon status` names and `akrogon prune` keeps, and that each door Open checks for due steps; Off route holds exclusions only. akrogon's existing owed lines are moved there or settled. (Tamdoma/akrogon#206)

Route: lifecycle

## Forks taken

- [Signposts](forks/signposts.md)
- [Deferral carrier](forks/deferral-carrier.md)

## Open forks

- none

## Fog

- none

## Off route

- Other registered repos' chart records: signpost 6a.
- A GitHub reminder issue per owed step: the operator's word that issues hold only actual issues.

## Waiting steps

Moved here 2026-12-12 by the sweep (forks/deferral-carrier.md Taken 5); each origin keeps a dated pointer.

- Owner: the door. Origin: issues/chart/merge-lanes/CHART.md Pending steps, forks/signposts.md Taken (copy: forks/origin-merge-lanes-signposts.md) (N2 approved 2026-11-21: "Two suites at once is measured with the N2 probe after the suite fix lands, and is allowed only if neither run is more than 1.25x slower and no new test fails"). Action: run the N2 two-suite load probe on the framework merge suite; if it passes, speculative depth-2 testing is new intake for its own chart. Due check: `grep -c '"slug":"suite-lanes".*"to":"merged"' /home/ivan/Work/infra/tamdoma/framework/issues/log.jsonl` prints 1 (merged 2026-11-22, due). Done check: wall times and failures of both runs recorded under this chart's `## Done steps` line.
- Owner: the door. Origin: issues/chart/merge-lanes/forks/waiting-seats.md Taken 4 (copy: forks/origin-merge-lanes-waiting-seats.md). Action: after the waiting-seats change lands, read `akrogon.slice` MemoryPeak and memory.events high and per-repo merge depth; reopen per that Taken. Due check: `ls -d /home/ivan/Work/infra/akrogon/issues/closed/*/waiting-seats* 2>/dev/null` lists a folder (none on 2026-12-12: not yet due). Done check: the readings recorded under this chart's `## Done steps` line.
- Owner: the door. Origin: issues/chart/verify-waste/CHART.md Pending steps. Action: in framework `issues/config.yaml`, replace `merge_checks: {verify: bun run framework:verify}` with one entry per member of `framework:verify:core`, each wrapped in `run-with-root-state-guard.ts`, and drop `merge_covers: [cheap]`; then the 7-day CPU-per-leaf comparison against 2026-10-14..24. First check whether later framework decisions (verify-lane-split, merge-speed) superseded it; a framework-repo edit needs that repo's own authority (signpost 6a bars it in this session). Due check: `grep -c '"slug":"member-receipts".*"to":"merged"' /home/ivan/Work/infra/akrogon/issues/log.jsonl` prints 1 (due). Done check: `akrogon config` at the framework root prints the member merge checks and no merge_covers, or a superseding record path.
- Owner: the door. Origin: issues/chart/fix-loop-records/CHART.md Off route (decision #185: "Until it exists, the framework keeps its saved query"). Action: delete framework issues/chart/lean-scoreboard/baseline/fix-loop.py on framework main, under that repo's authority. Due check: fix-loop-scoreboard merged (akrogon issues/log.jsonl, 2026-12-05; due) and `test -e /home/ivan/Work/infra/tamdoma/framework/issues/chart/lean-scoreboard/baseline/fix-loop.py`. Done check: the file is absent on framework origin/main.
- Owner: the door. Origin: issues/chart/inline-everywhere/CHART.md Pending steps (N1, signpost 3b). Action: as written there: confirm the deploy containing one-implement-mode, list open non-direct leaves and `-u<N>` worktrees in every registered repo, then remove the `implement:` line from each repo's `issues/config.yaml` on main in its own commit. Due check: one-implement-mode merged 2026-12-12T14:52Z (due) and `~/.akrogon/deploy.yaml` shows its deploy. Done check: no registered repo's `issues/config.yaml` holds `implement:` and `akrogon config` loads in each (13 still held it on 2026-12-12).
- Owner: the operator. Origin: issues/chart/issues-retention/CHART.md Pending steps P1 (signposts N8 "n8b": mining skipped; copy: forks/origin-issues-retention-signposts.md). Action: run `/prune-issues` in akrogon (framework done 2026-12-12, see `## Done steps`; akrogon's apply refused that day while merge-alarm-removal held a live tab); before pulling the untrack commit, any other checkout copies the files it removes from the index (P5). Due check: every issues-retention leaf has a `to: merged` row and `~/.akrogon/deploy.yaml` shows its deploy; no prune commit in `git log --grep=prune` on 2026-12-12. Done check: the dry run lists, apply commits and pushes the untrack commit.
- Owner: the operator with the door. Origin: issues/chart/issues-retention/CHART.md Pending steps P3, forks/one-rewrite.md (copy: forks/origin-issues-retention-one-rewrite.md), signposts N1 to N5 (copy: forks/origin-issues-retention-signposts.md). Action: the one history rewrite per repo, framework first, as written in P3. Due check: P1's done check holds, N1 to N4 are recorded done in the signposts copy, and `akrogon status` shows nothing live (the N5 quiet moment: A pauses dispatch and tells the operator first). Done check: fresh full clone pack size and known bulk blob IDs absent from every retained ref.
- Owner: the operator. Origin: issues/chart/issues-retention/CHART.md Pending steps P4, signposts N6 (copy: forks/origin-issues-retention-signposts.md). Action: client cutover per N6, recording each client's updater generation; clients older than the release-runner handover get a manual cutover. Due check: P3's done check holds. Done check: each client holds only `tamdomasource/release`.

## Done steps

- 2026-12-12 issues-retention P1, framework half (operator delegated "you rune prune-issues and learn-issues yourself"; mining waived per signposts n8b; cursor 2026-12-07 16:48 local, no cut record newer; lessons 50 and 114 point into cut charts skill-fork-lifecycle and legacy-update-adoption, let go): dispatch paused, `akrogon prune framework --apply` adopted the record allowlist (4b886625dd, 22,769 files untracked) and deleted closed records past the window (989c7df768, 2,496 files), both pushed, dispatch unpaused. Any other framework checkout copies the files 4b886625dd removes from the index before pulling (P5). akrogon's apply refused: "merge-alarm-removal holds a live tab of akrogon"; nothing forced, dispatch unpaused; its dry run cut 132 records with none unmined and lessons 28 and 29 pointing into host-test-load and permit-bypass.
- 2026-12-12 realistic-fix-bar comparison (fresh Opus agent with audit helpers; cited review lines spot-checked: base-red-exit review-B F4 exit 128, readiness-contract review-B F1). Baseline reproduces exactly at a 2026-09-30T16:00Z cutoff. New cohort: the first 20 completed leaves per repo whose implement began after realistic-review-bar merged (2026-09-30T17:14Z); all 40 merged.

  | Repo / cohort | Impl to merged med / P90 min | Review to merged med / P90 | Leaves with repair | Failed rows (leaves) | Confirmed escapes within 14 d |
  |---|---|---|---|---|---|
  | akrogon baseline | 24 / 52 | 8 / 15 | 1/20 | 0 | 1 (#37) |
  | akrogon new (09-30..10-02) | 12 / 23 | 5 / 8 | 6/20 | 4 (3) | 1 (#85), #53 partial |
  | framework baseline | 58 / 354 | 14 / 81 | 12/20 | 5 (1) | 4 |
  | framework new (09-30..10-03) | 132 / 831 | 56 / 358 | 15/20 | 21 (5) | 8 issues from 3 leaves |

  Fix/Nit audit: akrogon 12 leaves, 8 Fixes (6 justified, 2 questionable), 26 Nits (1 should have been a Fix); framework 17 leaves, 88 Fixes (79 justified, 8 questionable, 1 base flake), 66 Nits (2 should have been Fixes, both caught by the other slot). Reading: akrogon got faster with real Fixes behind its extra repair rounds and the same escape count; framework's slower, leakier cohort was 8 of 20 EmDash live-deploy leaves, 7 of its 8 escapes from live-service integrations review could not exercise, and about half its repair cycles came from red selftests, verify timeouts and a missing install rather than review Fixes. Limits: each new cohort spans 2 to 3 days; repair counts after 2026-10-02 (b-repair-phase made check.repair routine) are not comparable with the baseline; 8 akrogon and 3 framework cohort leaves were not audited; #53, #234 attribution and two Fix calls are low confidence.
- 2026-12-12 herdr-app removal step 1 (operator delegated "you do everything you can without asking me"): both `herdr agent` autoMode entries removed from `~/.claude/settings.json` (the emdash-launch resume line dropped, the Boulevard line's trailing herdr clause cut); `grep -c "herdr agent" ~/.claude/settings.json` prints 0; the Moshi hook is `moshi-hook claude-hook` with no `MOSHI_HERDR_PATH` in settings env.
- 2026-12-12 solo-leaf-implement seed: https://github.com/Tamdoma/akrogon/issues/208.
- 2026-12-12 leaf-speed cohort marker: `akrogon timing --cohort --since 2026-10-14T10:45:29.501Z` (timing-events merged 2026-10-12T23:41:37Z at akrogon e00f5dd1; test-changed-shared-files 2026-10-13T01:28:59Z at framework d09a6f32; flaky-test-fixes 2026-10-14T10:45:29Z at framework f2f17008).
- 2026-12-12 test-keep-reason count (evidence only, never a gate), test-file changes over issues/merge-attempts.jsonl `built_on..tested_top` of each merged attempt:

  | Cohort | Leaves | Cases added | Cases deleted | Test lines added | Test lines deleted |
  |---|---|---|---|---|---|
  | Baseline (recomputed, matches 2026-12-07) | keyring-launch-rule .. suite-guard | 39 | 3 | 1,784 | 66 |
  | After keep-reason-rule | short-review-rules, drop-fitted-line, final-contract-looks, unreadable-seat-keeps-rows, relabel-returns, tie-test, one-implement-mode, shared-cause-step, one-leaf-review-check, codex-lock-transcript | 17 | 13 | 789 | 378 |

  Per leaf (cases +/-, lines +/-): one-implement-mode 8/13, 192/366; codex-lock-transcript 9/0, 568/7; relabel-returns 0/0, 27/3; short-review-rules 0/0, 2/2; the other six 0. Deleted cases carry keep reasons in their trailers (one-implement-mode commits read).
- 2026-12-12 blind-merge replay: reading recorded in issues/chart/blind-merge/CHART.md `## Pending steps` (2026-12-12 reading).
- 2026-12-12 lesson-guards `/learn-issues` (operator delegated "you rune prune-issues and learn-issues yourself"), edits left uncommitted for operator review: akrogon removed 1 stopped line, prepared 8 transfers (4 deletions, 4 rewrites), filed 1 report (https://github.com/Tamdoma/akrogon/issues/209), printed 0 removal lines, 42 stay; framework removed 2 stopped lines, prepared 6 transfers (4 deletions, 2 rewrites), filed 2 reports (https://github.com/Tamdoma/tamdoma-framework/issues/1062, https://github.com/Tamdoma/tamdoma-framework/issues/1063), printed 1 removal line, 162 stay.
- 2026-12-12 sweep, done or moot on observed facts: merge-covers framework `merge_covers` present (`git show origin/main:issues/config.yaml` in framework, line 14); host-test-load framework flock prefixes absent (same file) and "close every leaf tab once" moot (tabs since replaced by the herdr-app cutover, engine-on-hc merged 2026-11-08); main-step-carrier `akrogon sync` for `test_changed` moot (framework origin/main config holds no `test_changed` key; its checks were reshaped); watch-consultants consultant default set (`~/.akrogon/config.yaml` `slots.consultant`, a later operator choice of pi gpt-6.3-astra); watch-live-speed watch-timer merged 2026-11-21; ai-budgets `paid_budget` superseded (issues/chart/paid-budget/CHART.md: removed and deployed 2026-11-24); issues-retention P2 done (no `~/.akrogon/scratch-*` left); herdr-app N5 moot (engine-on-hc merged 2026-11-08) and removal steps 2, 4, 5 done (no herdr user units, no herdr-patches folders, `pacman -Q herdr` fails, herdrdev and herdr-plugins absent); leaf-speed first-framework-leaf observation moot (worker delegation removed: one-implement-mode merged, framework `implement: inline`); solo-leaf-implement worker-path deletion superseded (issues/chart/inline-everywhere, one-implement-mode, Tamdoma/akrogon#201).

## Mode record

- mode 2026-12-12T16:13:51Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ac8e6dee-b6eb-4d33-88f3-b975ea136dea.jsonl: on full autopilot; handed codex-transcript, pair-repair-cleanup, deferred-triggers; consultants B t64j, C t64k (door-created); instructions: operator 2026-12-12 "run akrogon next after each chart" (scope: this session, every handed chart, run after its handoff), overriding the skill's no-dispatch-at-handoff rule
- mode 2026-12-12T16:37:32Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ac8e6dee-b6eb-4d33-88f3-b975ea136dea.jsonl: handover 2026-12-12T16:37:32Z /home/ivan/Work/infra/akrogon/issues/chart/pair-repair-cleanup/door-reset.log: handed pair-repair-cleanup, deferred-triggers; consultants B t64w, C t64x (door-created); signposts issues/chart/codex-transcript/forks/signposts.md; instructions operator 2026-12-12 in door t57w, verbatim "Chart them out on full autopilot with existing consultants and run akrogon next after each chart. w-akrogon watcher is live." (scope: this session, every handed chart: run `akrogon next` after each chart's handoff)
- mode 2026-12-12T16:51:48Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a36d69da-aafb-4a49-b6de-5a9fe075cebf.jsonl: handover 2026-12-12T16:51:48Z /home/ivan/Work/infra/akrogon/issues/chart/deferred-triggers/door-reset.log: handed deferred-triggers; consultants B t652, C t653 (door-created); signposts issues/chart/codex-transcript/forks/signposts.md; instructions operator 2026-12-12 in door t57w, verbatim "Chart them out on full autopilot with existing consultants and run akrogon next after each chart. w-akrogon watcher is live." (scope: this session, every handed chart: run `akrogon next` after each chart's handoff)
- mode 2026-12-12T16:52:19Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a476483e-119b-4ec6-b760-a72c405f9a65.jsonl: continue full autopilot (handover 2026-12-12T16:51:48Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator door t57w 2026-12-12T16:13:51Z`
- consultant: B t64j (pi, openai/gpt-6.3-astra, high), C t64k (claude, claude-fable-5-2, medium), door-created
- signposts: A, original in issues/chart/codex-transcript/forks/signposts.md
- route: lifecycle
- consultant: B t657 (pi, openai/gpt-6.3-astra, high), C t658 (claude, claude-fable-5-2, medium), door-created, restarted on chart entry
- consultant: B t65d, C t65f, same recipes, restarted fresh for leaf-review-1
- main step: 2026-12-12 sweep of akrogon's owed lines (forks/deferral-carrier.md Taken 5): 15 unsettled steps moved to `## Waiting steps` with origin forks copied to origin-, delivered and moot items recorded under `## Done steps`, dated pointers added in 18 origin charts; verified by `git diff --stat issues/chart`
- handed off: waiting-steps (issues/open/deferred-triggers/), sources Tamdoma/akrogon#206
- dropped: none
- recorded only: due waiting steps outside the handed list, named not done: inline-everywhere `implement:` removal (one-implement-mode merged 2026-12-12; 13 repos still hold the line), blind-merge paid replay, merge-lanes N2 probe, realistic-fix-bar comparison, test-keep-reason count, verify-waste framework members, fix-loop.py deletion, solo-leaf-implement sandbox seed, issues-retention P1, herdr-app settings lines; seeds 205 and 207 belong to other charts
- friction: leaf-review-1 fixed 11 of 12 findings (slots/merged/leaf-review-1.md); one held in design `## Held disagreements`
- usage: chart deferred-triggers - operator wait 23.6 min, operator turns 1; A=88888, B=18197, C=51305 output (outcome done)

## Left open

- none

Handed off 2026-12-12
