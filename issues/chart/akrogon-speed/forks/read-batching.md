# One seat reading rule

## Question

1. What does the seat reading change hold?
   - 1a (recommended) One rule in the shared seat rules (skills/lifecycle-rules.md): independent reads and searches go in one turn, and a file under a stated size is read whole, not in windows. Nothing else.
   - 1b The rule plus a `## Read first` file list in plan.md, warm sessions skipping skill re-reads, and a command-owned rebase before dispatch (C's full form).

### Carries

- forks/scope.md `## Taken` (K5 is a leaf). The chart-issues consultant reading rule already exists for consultants only (assets/questions.md `## Blind peer exchange`).
- Skill text reaches every repo's seats at the next release link (B pitfall).

## Findings

- Research: better-than-training · slot A pi transcripts: 97% of turns carry one tool call, read-only single-tool turns are 65-68% of turns (B) or 36% of turns and 14.7% of session span (C); turn latency is flat across context size (B, 28,772 turns); one plan.synthesis on the same model reached 1.63 tools per turn (C) · grep of skills/{plan,implement,check}-issue and lifecycle-rules.md for a batching rule: none (B) · it set 1a: the open question is whether swe-2-1-max under pi follows a written rule at all (B, C), so the smallest change goes first and is tested first.

## Taken

A's pick 1a (Semi-autopilot, 2026-12-06).

Binding decisions:
- One rule, held once in skills/lifecycle-rules.md, reached by plan-issue, implement-issue and check-issue through their existing link.
- The rule asks for batching and whole reads of small files; it never limits what a seat may read.
- Handoff waits on a charting measurement on the slot A harness and model (pi, devin/swe-2-1-max): the same reading task with and without the rule; if tools per turn do not rise, this leaf is cut.

Reason: the cheapest change that can test the open question, one copy of the rule, and less model time and fewer requests per leaf if it works. Rejected 1b: three more mechanisms before knowing whether the model follows the first; the pre-dispatch rebase moves HEAD under a seat's plan. Standing dissent: C prefers 1b (map-C S5, F7).

Correction 2026-12-06 (A's, after slots/final-check-B.md, -C.md, -D.md): the gate and the rule's reach are stated exactly.

Binding decisions (replace the list above):
- One rule for leaf seats (plan-issue, implement-issue, check-issue), held once in skills/lifecycle-rules.md as its seventh rule (the opening count changes from six to seven), and named in each of the three skills' existing sentence that lists the linked rules. chart-issues keeps its own consultant reading rule; the new rule says it binds the leaf seats.
- The rule asks for independent reads and searches in one turn, either several tool calls in one message or one shell command printing several files or searches, and a whole read of a file under 400 lines; it never limits what a seat reads.
- Gate (replaces "tools per turn"): on the same reading task with the same model, the rule arm reaches the same correct answer in fewer assistant turns and less wall time with no rise in tokens; tools per turn is a diagnostic only. If it does not, this leaf is cut.
- The measured gain is named for slot A on pi with devin/swe-2-1-max only; check-issue's B on codex is not measured.

## Charting proofs

Budget: 4 paid pi sessions (devin/swe-2-1-max, thinking high), each bounded by `timeout 900` inside the argv, under the standing grant (2026-11-23, 3b); run by A through `akrogon run-check --holder /home/ivan/Work/infra/akrogon/issues/chart/akrogon-speed/direct --name probe-<arm><n> -- timeout 900 pi --model devin/swe-2-1-max --thinking high -p --mode json --session-dir <scratch> "<prompt>"`, 2026-12-06T09:09Z, read-only task in a scratch worktree of akrogon 0e4f8aa9. Reason for the size: the open question is whether the model follows the rule at all; two sessions per arm show direction, run side by side.

- Task (same in both arms): gather where `state.fix_rounds` rises and its src readers, how src/scoreboard.ts counts review rounds, what check-issue's check.repair puts under `Handed to A`, and check.review's exits; answer in 12 cited lines, no edits. Rule arm: the same prompt with the rule paragraph ("put independent reads and searches in one turn (several tool calls in one message, or one shell command that prints several files or searches). Read a file under 400 lines whole, not in windows.") first.
- Observed: without the rule 9 and 7 assistant turns, 219 s and 97 s, input tokens 352,446 and 24,166 (cache reads 103,552 and 114,976); with the rule 3 and 5 turns, 89 s and 80 s, input tokens 30,278 and 19,821 (cache reads 31,840 and 61,792). All four answers name the same increment site, readers and scoreboard predicate. Logs: direct/check-probe-{base1,base2,rule1,rule2}-*.log; sessions in scratch, removed after.
- Gate (correction above): fewer turns and less wall time to the same answer with no token rise: met in this sample.
- Cleanup: scratch session dirs removed; no repo file changed.
- Limits: 2 sessions per arm on one reading task; does not prove the gain inside a whole leaf turn or on codex (slot B); the leaf's done-criterion measures it again on a recorded task.

Correction 2026-12-06 (A's, after the leaf review slots/leaf-review-B.md, -C.md, -D.md):
- Tokens mean total input, `input + cacheRead` summed over assistant messages (pi usage). By that measure the charting sample is 62,118 and 81,613 with the rule against 455,998 and 139,142 without; uncached input alone does not separate (30,278 > 24,166).
- The leaf's proof runs fresh pairs side by side, rule and no-rule, on the recorded task at akrogon 0e4f8aa9 (the sibling review-to-fix leaf changes the task's answers), with the rule paragraph pasted from the shipped skills/lifecycle-rules.md into the prompt as at charting; two pairs, so one run's spread cannot decide it. Pass: the rule arm's mean assistant turns and mean total input are below the no-rule arm's, with the same facts; wall time is recorded.
- The verbatim charting prompt is kept below.

Verbatim task prompt (both arms): "You are slot A, about to plan a change to akrogon in this checkout. Before planning, gather these facts: (1) where state.fix_rounds is incremented and every src reader of state.fix_rounds; (2) how src/scoreboard.ts counts review repair rounds; (3) what the "## check.repair" section of skills/check-issue/SKILL.md says goes under "Handed to A"; (4) which phases routing.ts lets check.review move to. Do not edit any file. Answer in at most 12 lines, each with a file and function citation." Rule arm: the rule paragraph, a blank line, then the task.

Correction 2026-12-06 (A's, after the corrected-draft check slots/final-review-C.md, -D.md, adopted as the check proposed it):
- Paid order (lifecycle-rules `## Grant reuse and paid sessions`, one launch before the operation's others): one rule session runs alone first; when it ends green the two side-by-side pairs run. The pass compares the pairs. (C)
- The charting gate (fewer turns, less wall time, same answer, no total-input rise) is already met (Charting proofs). The leaf proves fewer mean turns and lower mean total input with the same facts; wall time is recorded, not judged. (D)
