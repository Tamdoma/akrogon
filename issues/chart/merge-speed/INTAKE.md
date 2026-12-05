# Intake: merge-speed

## Scope

Framework (and akrogon) leaves merge one at a time per repo through one run line; with many leaves handed off at once, merge waiting may now dominate. Find whether merging can be made faster, including an emergency fix, without bringing back the failures that led to one merge at a time. Destination to be set after the map.

## Provenance

- Operator: door messages 2026-12-05, t57w, with a screenshot of framework `akrogon status` (chart test-trim: deploy-cause-fixes, deploy-trim-1..11 blocked by deploy-cause-fixes, deploy-trim-rest blocked by deploy-trim-1..11, emdash-trim-1..4, all plan.synthesis)

## Source: operator 2026-12-05

do you think that the merges will now overall be slower because it's taking 1 by 1 to merge on a per repo basis? look at the framework now: [Image #1] so many leaves that need to be merged 1 by 1. I don't think we took into account the merge time. Consult with consultants if we can fix the merging process to make it faster, while avoiding mistakes from the past (that's why we have 1 merge at a time per repo now, but I'm open to changing it).

## Source: operator 2026-12-05 (second message)

send to consultants to discuss
We might need an emergency fix on this.

## Agent findings

Measured 2026-12-05 by A (framework `issues/merge-attempts.jsonl`, `akrogon timing --cohort`, `akrogon status`):

- Merge attempts since 2026-11-28: 110 (84 merged, 26 red), median 10.4 min, p90 13.7 min, about 10.5 merges per active day, 26.2 merge-hours over 8 days. Since 2026-11-21: 373 (239 merged, 134 red, 36% red), median 9.9 min. Since 2026-11-05: 720 (495 merged, 225 red), median 11.1, p90 25.2.
- Per-leaf `merge_turn` wait in the cohort since 2026-11-28: mostly 7-14 min (about one land run); outliers 44 min and 7h13m.
- Multi-leaf batches (`members`, sizes 1-18) ran 77 times until 2026-10-19; none since. Chart `merge-stacks` (handed off 2026-10-19, closed issue `merge-solo`) chose "every merge turn lands the holder alone": red stacks named no culprit (0 of 32); stack outcomes merged 143, red 79, ejected 14, held 5.
- Earlier merge charts: merge-turn (2026-10-05), merge-throughput, merge-load-flakes, clean-merge-gate (2026-10-10), merge-stacks (2026-10-19), merge-lanes (2026-11-21), land-reds (closed 2026-11-22), merge-green-rate (closed 2026-10-15).
- Snapshot 2026-12-05T19:28Z: the framework run line (one queue per repo) holds land runs and also repair, setup and plan-probe runs: running satellite-content-test-audit land (queued 20 min); waiting site-build-test-audit repair runs (x2), backlink-spine-trim spine-baseline, walk-replay-fixture-trim plan-probe3. Leaf phases from `akrogon status --json` (approximate): plan.synthesis 95, check.repair 35, merge 16, implement 2, merged 13. `max_active: 10` machine-wide. Status notice: "Slow merge: framework ... last 11m vs normal 6m".

## Source: operator 2026-12-05 (third message)

But when we had sub agents working inside of the leaves, we just removed it today. All of them would be able to merge, but now every sub work is actually divided into leaves individually, and every individual leaves needs to be merged. So that is a problem.

## Source: operator 2026-12-05 (fourth message)

Why not just give the same amount of work to the leaf as it was before? Because we have auto compaction now, anyways.

## Source: operator 2026-12-05 (fifth message)

There doesn't need to be a sixty-minute cap. Why is there a cap like that anyways? Ask the consultants, do we even need this? I want to return it back to how it was without, but just without the sub agents. The main agent, which is slot A, can do all the fixes itself. If it goes above the context, it can compact and continue working. Consult with consultants to see if this is viable.

## Source: operator 2026-12-05 (sixth message)

The cuts into leaves still need to make sense, if you understand what I want. For example, a separate part of functionality of the bigger epic, of the bigger issue. Basically, the point is the multiple leaves should be separate and, in general, should be able to be parallelized  like they are now.  Send it to the consultants.

## Source: operator 2026-12-05 (seventh message)

Of course, if the leaves that are following depend on the previous one, that's still okay. I need to keep the structure as it is, so the leaves should take on their own part of functionality. But if multiple of them can be parallelized, that's great, and if not, the dependency is still okay.

## Source: operator 2026-12-05 (eighth message)

Okay, check one more thing with the consultants. My CPU is burning again because of the framework verify test that is running, probably in parallel. I was never able to find a solution for that, but we need to find a solution for this because this computer can take on multiple leaves at the same time, except for when we are running the framework. How can we make this resolved once and for all? Consult with all the consultants. Every time I consult, I always get the same answer that Framework Verify needs to stay because it's the only way to protect something from breaking the entire framework. But there has to be some kind of other way. Do deep research.

## Agent findings (verify load, 2026-12-05T22:01Z)

- Load average 26.3 / 37.4 / 37.8 on 32 threads. Top processes: akrogon verify-pass runs, astro dev servers and node fixtures under /tmp/akr-run.
- `framework:verify` = root-state guard + `run-verify-stages`: `framework:verify:cheap` (about 20 scripts, `bun run --parallel`) then `framework:verify:core` (15 scripts in parallel: hooks:selftest, core-lane-a/b/c, rest-a..d, audit-satellite-network, emdash-conversion `bun test --isolate --parallel=4`, thin-build, ...). Rerun: `framework:rerun` reruns named failures.
- systemd: `akrogon.slice` CPUWeight 20, `akrogon-land.slice` CPUWeight 1000, no CPU quota, no AllowedCPUs on either.
