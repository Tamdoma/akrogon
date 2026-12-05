# Brief: implement-seat-restart

## What

In a repo whose effective `implement` setting is `inline`, when a leaf that is not a direct leaf moves from `plan.synthesis` to `implement`, dispatch resets slot A's session in place before delivering the implement prompt: once A's turn has ended, it types the harness's reset command into A's existing terminal through `hc keys` (`/clear` for claude and agy, `/new` for codex and pi), confirms that a fresh session started, and then delivers the implement prompt into that same terminal. When the fresh session cannot be confirmed, dispatch ends A and starts a new A in the same pane with the implement prompt as its first task. Neither path is counted as a lost seat or a turn without a report, and akrogon's session records name the post-reset session. Repos on `subagents`, check.fix, other redeliveries inside implement and direct leaves keep today's behavior.

## Why

Slot A enters implement holding its whole planning session. The chart's trials (forks/trial.md, forks/lifecycle-speed.md) chose a fresh A before implement: across ten cases it had fewer first-review Fixes than the same session carried on, and with the planning text of test-step it cut time to first review end by about 30%. The operator asked that the terminal stay open and the reset be typed through hc, with a same-pane reopen only as the fallback (forks/wipe.md correction). Two charting proofs show the in-place reset works on claude and pi, and that pi writes its new session file only at the first message, so akrogon's prompt row still named the planning session.

Repair scope and final proof: criterion 8 is a live run. A failure there caused by this leaf's code is repaired in-branch; a failure in existing tier machinery or another case is recorded, never repaired here. The final proof reruns criterion 8 at the final commit when `src/next.ts`, `src/phase.ts`, `src/state.ts`, `src/seat.ts`, `src/transcript.ts` or the new case changed after its last green run; criteria 1 to 7 rerun on every commit through the `test` check.

## Done-criteria

1. In an `inline` repo, after a non-direct leaf moves from `plan.synthesis` to `implement`, the next pass with A's turn ended sends the harness reset into A's terminal, confirms a fresh session, and delivers the implement prompt once into the same terminal address. `attempts.A` and `lost.A` are unchanged and no `seat_lost` timing row is written.
2. When A is still working at the moment the move commits (inside its own `akrogon phase ... implement` call), no reset is sent while it works; the reset happens on the first pass after its turn ends.
3. Each `plan.synthesis` to `implement` move causes exactly one reset. Later re-prompts of A in the same implement phase (a silent stop, a retried delivery, a listener wake) go to the current A session and keep today's lost-seat rules. A leaf that returns to `plan.synthesis` and moves to `implement` again is reset again.
4. In a `subagents` repo, and on every direct leaf, the move sends no reset and replaces no terminal.
5. When the fresh session is not confirmed within the bound the design names, dispatch ends A and starts one new A in the same pane with the implement prompt as its first task, with no lost-seat charge; the implement prompt is delivered exactly once across both paths.
6. When a pass stops at any point inside the reset or the fallback, the next pass finishes it with exactly one A terminal, one delivery of the implement prompt and no lost-seat charge.
7. The implement prompt's timing row and the seat's recorded session name the post-reset session on every harness, including pi, whose session file appears only after the first message; the planning session is never recorded for the implement prompt.
8. Live, on each of claude, codex, pi and agy: a lifecycle-spawned slot A seat that ran a planning task is reset in place by this path (or reopened in the same pane by the fallback, which the run records), and the implement prompt runs in a transcript the resolver names and that differs from the planning transcript; an unknown (null) transcript is not a pass. The four kinds run one after another, because they share the tier's one engine hc session and its one machine config file.
