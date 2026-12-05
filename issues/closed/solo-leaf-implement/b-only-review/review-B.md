# Review B: b-only-review

Date: 2026-12-05. Phase: check.review, initial review. Verdict: **fix**.

Base: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`.
Reviewed head: `33a13d8d93f046af40cd62c8545bbcb85433dac1`.
Worktree: `/home/ivan/.akrogon/worktrees/akrogon/b-only-review`, clean.

## Findings

### F1 (Fix): the lifecycle walkthrough still requires A's review for inline repositories

Location: `docs/guide/09-lifecycle.md:136-148`, including the illustration description at line 130.

Realistic source: an operator follows this guide's supported `implement: inline` path at line 118, then its initial-review instructions. Line 136 says the first review dispatches both seats, line 144 says the first verdict returns `recorded` and waits for both, and line 148 tells B to consume both initial reviews. These are unconditional claims on the very page whose phase table this diff updates.

Consequence today: a normal inline review has no A prompt or `review-A.md`, and B's verdict moves the phase immediately. The walkthrough describes that successful behavior as missing required review work. Following its instruction for A to report a review instead reaches the CLI's invalid-slot refusal. The existing criterion proof demonstrates this exact mismatch: `tests/review-seats.test.ts:68-77` refuses A, records no A verdict, and moves on B alone. This is the affected-documentation gap for brief criterion 1, not a request to change the excluded check-issue skill.

Repair: qualify the two-seat instructions as `implement: subagents`, explain the inline B-only path, and make the adjacent illustration description and repair paragraph consistent. No prose-matching test is needed.

No product-code Fix found. No Nits or operator actions.

## Contract and implementation review

Read brief, design (including its named standing design), plan, report, skill references, affected human documentation and the reference index before judging the diff. Did not read or contact another review seat.

- D1-D3: the required route parameter reaches all live callers of `requiredSlots` and `historicalSlots`. Dispatch, aggregation and status use the same effective repo setting. Direct slots stay unchanged. Timing gaps use required seats rather than round zero alone.
- D4: the design leaves migration behavior open. Keeping an already-recorded A Fix while no longer waiting for pending A is a defensible migration choice and preserves existing findings. New inline visits accept B alone.
- D5-D7: `errored` is persisted separately from attempts/losses and reset by `commitMove`. The error branch precedes idle/done handling, waits for the leaf's own live checks, restarts through the existing sequence, and stops on a second error through the existing failed notice. `startSeat` re-reads state for its writes, preserving the increment despite the closure's earlier snapshot.
- D6's screen-tail refinement follows the observed hc status shape and retains the required error context. D8's exclusions are respected. Leaving `tests/AREA.md` unchanged introduces no dead pointer or missing proof.

The documentation change is described correctly in the updated phase table, config reference, state reference and glossary, but F1 remains in the walkthrough prose.

## Verification evidence

Read saved output with `akrogon log`. No suite rerun: the recorded runs cover the current inputs and head, and there is no mechanical failure needing reproduction.

Receipt `03878f83-3891-4e1b-ab93-89cf4775051d` in the registered checkout's `issues/verify-runs.jsonl` matches the reviewed head/tree and configured commands. Setup, format, typecheck and test all exit 0. Test output reports 1580 pass, 0 fail across 110 files, then 30 pass, 0 fail for five repeats of both changed test files. The direct-phase and direct-timing tests ran in that full check. Logs:

- `implementation/check-format-1796484170909-2005098.log`
- `implementation/check-typecheck-1796484176202-2005098.log`
- `implementation/check-test-1796484296990-2005098.log`

Criterion commands match plan.md:

- `check c1-c2: 0 .../implementation/check-c1-c2-1796484162187-2001882.log`: four cases pass, covering inline and subagents prompt dispatch, waits_on, A refusal, and verdict moves.
- `check c3: 0 .../implementation/check-c3-1796484164084-2002717.log`: both real-hc stand-in cases pass, covering replacement, unchanged loss/attempt counters, same prompt, second-error failure/notice, and reset across phase visits.
- `check plan-red: 1 .../implementation/check-plan-red-1796483594895-1307382.log`: inline seat requirements and both B replacements fail before implementation.
- `check plan-violation: 1 .../implementation/check-plan-violation-1796483602623-1312055.log`: making every route B-only breaks both subagents cases.
- `check c3-break-reset: 1 .../implementation/check-c3-break-reset-1796484083534-1980504.log`: losing the phase reset makes the repair visit fail.
- `check c3-break-count: 1 .../implementation/check-c3-break-count-1796484084520-1981246.log`: losing the persisted increment permits another restart instead of failure.

The deliberate-break commands select their relevant case. They supplement, rather than replace or filter, the planned full criterion runs and configured test check. Both test files and all shared helpers/fixtures are unchanged after the final green criterion commands. No paid sessions, live external operations, missing readiness inputs, merge checks or known-red covers are involved.

## Test-Change trailers

Only trailer in `080fa0ff7e2979015a8e9c8fc05d33c120f0a839..HEAD`:

`a2048e0cf9c9d8fb89ec554d02a57692274e1774`: `Test-Change: tests/b-error-restart.test.ts real output: plan-time debug run showed the check.repair prompt row before the test's next and status {"state":"error"} without msg`.

Accepted. The correction removes the extra dispatch after the phase CLI has already dispatched its leaf (`phaseWake`), and makes the stand-in print its block message where the implementation reads it from hc's screen. It preserves the same scenario and assertions. Both corrected cases are green on the final head and the two deliberate product breaks make the relevant cases red. The initial test addition precedes the planning freeze. No other test, helper, fixture or runner changes are present, under `src/test-files.ts`'s path rule.

## AREA path audit

Ran one listing command from the repo root over the paths named by changed `src/AREA.md`, kept and read back as:

`check review-area-paths: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/b-only-review/implementation/check-review-area-paths-1796484432420-2365475.log`.

All concrete named paths exist. The sole reported missing string, `skills/<name>`, is an explicit template for the installer loop, not a dead pointer. `tests/AREA.md` is not in the diff. No lesson line was removed or changed.

## check.repair, 2026-12-05

Routing before edits: read both initial reviews of `33a13d8d`. `review-A F1` is repaired through its documented rollback-preparation option. An optional counter would still make a restarted leaf incompatible with the older strict schema, so it would not remove the need for that preparation. The documentation route keeps plan D5's persisted per-visit counter and avoids changing product behavior or its accepting proof. `review-B F1` and `review-A F2` are the same guide defect and receive one documentation commit, including the referenced illustration. No Fix needs a locked decision changed, a new live action, new proof machinery or a handoff to A. No operator actions are open.

Before evidence for `review-A F1`: the rollback page documents restoring `debate` before loading older state, but contains no instruction for `errored`; the new strict state schema defaults that mapping and `saveState` writes the whole state. The previous release's strict schema has no `errored` key.

Before evidence for `review-B F1` / `review-A F2`: the guide says the first review dispatches “both slot A and slot B”, then “The first seat to report gets `recorded` and waits”, and B reads “both initial reviews”. The linked SVG also says “Blind review by both slots” without scoping the drawing to subagents repositories. These contradict the inline branch of the guide's own setup and the unchanged C1 proof.

Repairs committed:

- `889e50e8940e41d95dfb3e536e7a8c77dd987d6b` resolves `review-A F1` by adding the rollback preparation next to the existing state-compatibility note. After evidence: “remove the entire `errored` mapping from every saved leaf `state.yaml` across registered repositories, including closed and parked leaves”, with instructions to stop work, make the read-only files writable, and finish rollback before resuming so the current writer cannot restore the field. This documents the manual preparation required by the older strict schema, rather than claiming automatic backward compatibility.
- `12846688beea8cc1dde62c49db3abe0bfd7a4693` resolves `review-B F1` and `review-A F2`. After evidence: the first-review paragraph now says “slot B only” under `implement: inline`, and dispatches both seats only under `implement: subagents`. The verdict paragraph names the immediate inline move and the two-seat wait separately. The repair paragraph names the available review files. The diagram and its accessible descriptions identify the two-seat drawing as the subagents case and state the inline exception. Rendered with `rsvg-convert` and visually inspected at 960×520: the title and added inline note fit without overlaps or clipping. Removed the temporary PNG.

These are documentation fixes with quoted before/after evidence, not mechanical product changes. No tests, fixtures, helpers, config, lockfiles, proof commands or criterion inputs changed. The previous green C1-C3 proofs remain valid. No `Test-Change:` trailer is required for these three documentation paths. No Fix remains for A and no reusable Nit is held by B. A's informational Nits do not change the required outcomes or the repair routing. No paid sessions or external live actions were launched.

Final verification: `akrogon verify` on committed head `12846688beea8cc1dde62c49db3abe0bfd7a4693`, receipt `fc33bab7-3ee3-452c-8a95-9baa144f7046`, returned green. Setup, format, typecheck and test all exit 0. Read back the kept format, typecheck and test logs with `akrogon log`; test reports 1580 pass, 0 fail across 110 files, then 30 pass, 0 fail across the two changed test files' five repeats. This includes the existing documentation checks. No known-red cover was needed.

- `verify format: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/b-only-review/implementation/check-format-1796484595851-2385978.log`
- `verify typecheck: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/b-only-review/implementation/check-typecheck-1796484598790-2385978.log`
- `verify test: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/b-only-review/implementation/check-test-1796484713300-2385978.log`

Worktree is clean and `git diff --check` passes. All initial Fixes are resolved. No Handed to A items or operator actions remain. Disposition: ready for command-owned merge.
