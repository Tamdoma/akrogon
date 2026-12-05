# Signposts angles, slot B

Read: INTAKE.md, implement-issue `## implement` and `## check.fix`, plan-issue `## plan.synthesis`, worker-protocol.md, door-reset.ts header, `issues/config.yaml`, `~/.akrogon/config.yaml`, record kinds in `issues/timings.jsonl`, one closed leaf's file layout.
Not read: check-issue (whether B's check.repair delegates), the dispatch code in `src/next.ts` and `src/seat.ts`, any transcript body.

## Facts that change the questions

- F1. There is no reset today. In `issues/timings.jsonl`, 134 of 147 akrogon leaves ran plan.synthesis and implement in the same slot A session. A implements on top of its planning context.
- F2. No repo runs `implement: inline`. All 12 registered repos set `subagents`. The only solo runs on record are serial-solo leaves, which are smaller by construction, so past records alone give a biased comparison.
- F3. Slot A has not been one harness. Config now says claude opus 5.5 medium, but A's implement sessions also sit under `~/.pi/agent/sessions` (for example `clean-test-env`, 2026-11-28). Subagents and compaction differ per harness.
- F4. The lifecycle already delivers a prompt per phase (`prompt` records for `implement`, slot A), so a reset has a natural place: before that delivery.

## 1. Directions

Who writes the code
- D1. Keep today's rule: workers for any wave with 2+ units, A alone for serial-solo.
- D2. A alone for implement only. Repairs in check.fix keep delegating (today's serial-solo behaviour, made universal).
- D3. A alone for implement and check.fix. Worker protocol, sub-briefs and worker worktrees leave the leaf lifecycle.
- D4. A alone everywhere, standalone tasks included. The whole delegated path is deleted.
- D5. Keep both paths, flip the default of the `implement` key to `inline`.
- D6. Keep both paths, flip only chosen repos' `issues/config.yaml`.
- D7. Size rule: A alone under a size, workers above it (unit count, file count, context estimate).
- D8. Harness rule: A alone on harnesses with a large window and good compaction, workers elsewhere.
- D9. Workers for reading only (search, log compression), never for edits.
- D10. Move the split up: charting cuts smaller leaves, so no leaf needs an inner split. Parallelism comes from leaves across seats (`max_active: 10`), not workers inside one.
- D11. Other seats: whether B's check.repair and any plan-time helper also stop delegating.

Context reset
- D12. No reset. A keeps one session and relies on compaction (today).
- D13. Reset A between plan.synthesis and implement by typing `/clear` or `/new` through hc, then send the implement prompt (door-reset's method).
- D14. Fresh session instead: close A's terminal at the phase move and start a new one for implement.
- D15. Reset at more boundaries: every A phase start (implement, check.fix), or between units inside implement.
- D16. Conditional reset: only when A's context is above a level at plan end.
- D17. Owner of the reset: the command does it on the phase move, or the skill has A start a detached helper as its last action.

Plan shape
- D18. plan.md stays as is, or is rewritten for a reader with no memory: self-contained, ordered steps, read-first paths, nothing that depends on what A saw while planning.
- D19. With no workers, waves and owned-path lists are dropped from plan.md, or kept as ordering only.
- D20. Sub-brief's eight sections: folded into plan.md, or dropped.
- D21. Progress record so a solo A resumes after a crash, a lost seat or a compaction: a commit per unit and a ticked checklist, or nothing.
- D22. One plan standard for every leaf, or a lighter one for small leaves.

How to prove it
- D23. Past records only: compare delegated and serial-solo leaves on fix rounds, review Fixes, wall time, tokens, failed exits.
- D24. Forward trial: set `implement: inline` on some repos for the next N leaves and compare with the delegated history.
- D25. Paid replay: rerun closed leaves from their plan commit in both modes.
- D26. No measurement: decide on the argument, ship, watch timings.
- D27. What "better" means: fewer Fixes and fix rounds, shorter wall time, lower token cost, fewer lost seats, fewer operator interventions, less process text.
- D28. Test the two claims apart: "no workers" and "reset before implement" are independent and can each be right alone.

Rollout and outcomes
- D29. Repos: akrogon only, akrogon plus the busiest repo, or all 12.
- D30. Hypothesis fails: keep workers and fix their known defects (shared scratchpad, LESSONS 2026-11-27), or change nothing.
- D31. Hypothesis half holds: ship the reset and keep workers, or drop workers and skip the reset.
- D32. A's model and effort: stay at opus 5.5 medium, or raise effort once A writes all the code.
- D33. Leaves in flight when the rule changes: finish under the old rule, or switch mid-leaf.

## 2. Proposed signposts questions

- Q1. Which win ranks first?
  - O1 quality: fewer review Fixes and fix rounds.
  - O2 speed: shorter leaf wall time.
  - O3 simplicity: less process text and code.
  - Recommend O1, with O3 as the tie-breaker.
  - Steers D27 (the metric), D7 and D10 (speed is the only reason to keep parallel waves), D3 or D4 (how much to delete).

- Q2. How much proof before the process changes, and at what spend?
  - O1 past records only. Free and fast, but biased (F2).
  - O2 past records plus a forward trial with `implement: inline` on real leaves. No extra spend, answer comes later.
  - O3 paid replay of closed leaves in both modes. Cleanest comparison, extra spend.
  - Recommend O2.
  - Steers D23 to D26, whether this chart ends in a change leaf or a trial leaf, and operator spend.

- Q3. If the evidence is mixed, who wins the tie?
  - O1 solo wins: fewer moving parts.
  - O2 workers stay: no change without proof.
  - Recommend O1.
  - Steers D30, D31 and how strict the trial's pass line is.

- Q4. If it holds, how deep is the cut?
  - O1 flip the default, keep the delegated path as opt-in (D5).
  - O2 delete it from the leaf lifecycle, implement and check.fix both (D3). Standalone keeps its workers.
  - O3 delete it everywhere (D4).
  - Recommend O2. You named the lifecycle, and a kept second path is text every seat still reads.
  - Steers D2 to D6, D19, D20, the fate of the `implement` key and worker-protocol.md.

- Q5. Is slower wall time on big multi-unit leaves an acceptable price?
  - O1 yes, as long as Fixes do not rise.
  - O2 only up to a stated limit (you name it).
  - O3 no: leaves with 3 independent units keep workers.
  - Recommend O1. Parallel leaves across seats already supply the speed.
  - Steers D7, D8, D10 and the leaf size charting aims for.

- Q6. Where may A's context be reset?
  - O1 only between plan.synthesis and implement.
  - O2 at every A phase start, check.fix included.
  - O3 nowhere: rely on compaction.
  - Recommend O1. It is what you asked, and a check.fix reset is a separate claim that needs its own proof.
  - Steers D12 to D17, D18 (how self-contained plan.md must be) and D21.

- Q7. Which repos carry the trial and the first rollout?
  - O1 akrogon only.
  - O2 akrogon plus framework (most traffic: 130k timing lines).
  - O3 all 12, client repos included.
  - Recommend O2.
  - Steers D29, D33, the time the proof takes, and the risk to client work.

## 3. Operator-only needs

- N1. Answer the signposts round.
- N2. Spend approval for the proof. A forward trial uses the normal slot A and slot B sessions. A paid replay (Q2 O3) is extra spend on both.
- N3. Approval to change `implement:` in other repos' `issues/config.yaml`, client repos included. Each is a commit in that repo.
- N4. Approval to edit `~/.akrogon/config.yaml` if A's model or effort changes (D32). It is your global file.
- N5. Release timing. A skill change reaches every repo's seats at once, so you choose when to install it and whether to pause the loop while leaves are mid-implement (D33).
- N6. Hands off slot A's terminal during a reset. door-reset cancels on operator input.
- N7. Keys and accounts: none new. Claude, codex, pi and agy are already configured.

## 4. Evidence sources

- E1. `issues/timings.jsonl` (24,143 lines, 2026-10-12 to 2026-12-01). `visit_start` gives wall time per phase and visit. `prompt` records (197 implement, 110 check.fix, 172 plan.synthesis) carry each slot A transcript path. `seat_lost` (3) shows crash exposure. It already gave F1.
- E2. The same file in other repos: framework (130,858 lines), lingua-relay (15,611), Himne (8,171), pi-extensions (3,776), herdr-setup (2,398), boulevard-automation (997), blepsis (838). Bigger sample for the same comparison.
- E3. `issues/closed/*/*/plan.md` `## Waves`, and `implementation/brief-N.md`. Their presence and count classify each leaf as delegated or serial-solo and give its unit count.
- E4. `issues/closed/*/*/state.yaml` `fix_rounds`, `review-B.md` Fix lists, `issues/log.jsonl` phase moves. Quality outcome and failed exits per leaf.
- E5. `issues/closed/*/*/implementation/report.md`. Wall times, worker mismatches, reruns, remainder briefs: the direct cost of delegating.
- E6. `issues/merge-attempts.jsonl`, `issues/verify-runs.jsonl`. Red merges per leaf, a late-defect signal.
- E7. Slot A transcripts at the E1 paths, under `~/.claude/projects` and `~/.pi/agent/sessions`. Token use by A and by workers, compaction count before and during implement, context size at plan end, worker round trips. Slot B's are under `~/.codex/sessions`.
- E8. `learnings/LESSONS.md` line 54 and `learnings/history/`. Recorded delegation failures.
- E9. `~/.akrogon/scratch-<slug>-u<N>` dirs and `~/.akrogon/worktrees`. Leftover count of worker units per leaf across repos.
- E10. `~/.akrogon/budget.jsonl`. Sessions per run, a spend proxy.
- E11. `~/.akrogon/config.yaml` slots and `historicalSlots` in `src/routing.ts`. Which harness and model A ran on when (F3), needed to split results by harness.
- E12. `git log -- skills/implement-issue skills/plan-issue`. The date serial-solo landed, for a before and after cut.
- E13. `src/timing-report.ts`. An existing readout that may already sum time per phase.
- E14. `skills/chart-issues/scripts/door-reset.ts`, `src/hc.ts`, `src/transcript.ts`, and the door's reset logs. Proof that an hc reset works on claude, codex, pi and agy, and how often it failed.
