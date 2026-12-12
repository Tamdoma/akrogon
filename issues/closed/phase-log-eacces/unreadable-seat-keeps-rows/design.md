# Design: unreadable-seat-keeps-rows

## Binding decisions, verbatim

### From issues/chart/phase-log-eacces/forks/unreadable-process.md ## Taken

A's pick under Semi-autopilot, 2026-12-12: **1a, 2b, 3b, 4a, 5a, 6a.**

- 1a: one fix covers logMove, next.ts 845/853/952/1112/1138/1145/1907 and the skill scripts (signpost 4a). Rejected 1b: dispatch keeps throwing.
- 2b: a single shared /proc rule, used by both reconcile and proc, and it removes `proc()`'s try/catch pair. Rejected 2a: it changes the meaning of home-folder reads (B's rebuttal), and a second error list would remain beside reconcile's. `procStart` is unchanged (C), and admission.ts and verify-pass.ts stay out (different mechanisms).
- 3b: deleting the filter removes code. log.ts:56 already declares the field diagnostic, and the catch reaches only the lookup, so append and git failures stay loud. Rejected 3a: home-read failures would still cost rows. Standing dissent: B. A resolver programming fault becomes a warning plus null at phase time, though dispatch still throws on it.
- 4a: the leaf ships null for codex. A new report covers codex transcript discovery (for example a self-published label, as pi does) and the e2e codex expectations in kinds and seat-reset. Rejected 4b: changing the tests here would record the loss as intended behaviour. Standing dissent: D. The next paid kinds run aborts at codex before pi and agy until that report lands.
- 5a: proof by a real non-dumpable seat process. Rejected 5b: it changes how `AKROGON_PROC_ROOT` acts for every fixture that sets it (D's own rebuttal).
- 6a: record observed facts, not an invented start (B, D). The gap record goes in CHART.md.

Each pick follows signposts 4a and 5a and the operator's values (remove over add). None brings back a trap the signposts were shown to avoid.

Correction by A, 2026-12-12, after leaf review 1 (D's F6, C's reading of src/next.ts:853, 1112, 1138, 1145): an unreadable seat is treated like a seat that names no transcript. At reset in place a claude or agy seat with a null `retired` reopens (ends the terminal and starts a fresh seat), the path a codex seat already takes. A confirmed reset relies on the turn count or the saved prompt proof. Today such a seat throws, and dispatch reports the leaf as skipped. Rejected: keeping the skip, because that keeps a throw the fork removes.

### Chosen options as printed (same fork, ## Question)

- 1a: In `proc()`, once: a process that cannot be read names no transcript, the same as one that exited. This covers the log, dispatch and the skill scripts.
- 2b: Move reconcile's `readProc` (ENOENT, EACCES, EPERM, ESRCH) next to `procRoot()` in src/scope.ts. Use it in `proc()` for the whole read and for each fd link. `gone()` keeps guarding home reads, and `procStart` stays as is (stat stays readable).
- 3b: Drop the `instanceof HcError` filter. Warn with the error and record session null. The catch wraps only the lookup (src/log.ts:57-64), so git and append failures stay loud.
- 4a: Record session null for codex in this leaf. A new report owns codex transcript discovery and the e2e tier expectations that name a codex path (kinds, seat-reset).
- 5a: A real non-dumpable test seat (it calls prctl(PR_SET_DUMPABLE, 0)). `akrogon phase --slot` writes its row and visit_start with session null, and a dispatch pass writes the prompt row with session null. Both are red on the unchanged tree.

  Door's note: `visit_start` has no session field (`src/timing.ts` `visitStartSchema`, and `src/phase.ts` writes none). "Session null" applies to the log row and the prompt row. For `visit_start`, the row's presence is the result.

### Session signposts (issues/chart/blind-merge/forks/signposts.md ## Taken), the parts that bind this leaf

- 3b as read by the door: "Lost log rows are not rebuilt; #203 records the gap. No other write outside akrogon."
- 4a: "Fix the shared cause when it is the same code path, for example one `/proc` reader used by both log and dispatch. File a new report for a different mechanism, for example untracked deferred triggers. Charts stay small."
- 5a: free proofs before handoff.

### Exclusions

- No rebuilding of lost rows in any repo (signpost 3b reading). The gap is recorded in the chart.
- No codex transcript discovery and no change to `tests/e2e/kinds.e2e.ts` or `tests/e2e/seat-reset.e2e.ts` (4a). Tamdoma/akrogon#205 owns both.
- No gap record work: the door wrote it in issues/chart/phase-log-eacces/CHART.md `## Gap record` (6a).
- No change to `gone()`'s uses on home-folder reads, `procStart`, `src/admission.ts`, `src/verify-pass.ts`, the git reads or the append in `logMove`, or `src/phase.ts`'s post-commit handling.
- No routing of `src/transcript.ts` through `procRoot()` (5a, rejected 5b).

/home/ivan/.akrogon/releases/93d774e1078c598e620b85ffdf444bbba2f1cfc7/skills/chart-issues/assets/standing-design.md applies. Here: criteria 1 and 2 are bug fixes, proven by a recorded run red on the unchanged tree and green after. A kept test joins the suite only under the keep rule (the reason being the lost-row data-loss kind). Criterion 3 is shown by one deliberate break or a recorded run. No paid call, no mock of `/proc`, and no new machinery: the non-dumpable seat is a test input (a seat command that calls `prctl(PR_SET_DUMPABLE, 0)` and then waits), not a runner.

## Held disagreements

Found at leaf review 3, the last check (issues/chart/phase-log-eacces/slots/leaf-review-3-{B,C,D}.md). The builder settles each one within the leaf's decisions in plan.md, and the reviewing seat checks it.

- Not a decision, the decision stands. Against: the second "Known cost, accepted" paragraph below, which lets criterion 2 set `AKROGON_RESET_CONFIRM_MS` instead of using a delivery with no reset pending. Fact: a reset delivery goes through `finish` and `resetSession` (src/next.ts:849-865), and on the unchanged tree a pending reset throws at the retired lookup (src/next.ts:1138) before any send. A red run there would not show a delivered prompt losing its row (src/next.ts:845). Consequence: criterion 2 could pass without proving its row. Raised by B and D. State: found at the last check on 2026-12-12, agreed by A and not fixed. Criterion 2 uses a delivery with no reset pending, the timeout alternative does not apply to it, and the run shows the seat received the prompt on both the red and the green tree.
- Not a decision, the decision stands. Against: brief criterion 3's result on the changed tree. Fact: it names exit 1 on the unchanged tree and no exit code after the fix. `akrogon phase` runs `phaseWake` after the move (src/akrogon.ts:147-150), and that dispatch still throws on the same home-read EACCES and reports it on stderr without setting an exit code (src/next.ts:1854-1868), as fork 3b's standing dissent says. Consequence: a builder could assert clean stderr, then widen the fix into src/next.ts, which 3b excludes. Raised by C. State: found at the last check on 2026-12-12, agreed by A and not fixed. On the changed tree criterion 3's move exits 0. A dispatch error line for the same unreadable record is expected and out of scope.
- Not a decision, the decision stands. Against: the "Test seat" paragraph, which names `tests/door-agent.ts` both as the non-dumpable seat and as the writer of criterion 3's `sessions/<pid>.json`. Fact: `claudeTranscript` runs only after `proc(pid)` returns (src/transcript.ts:155-158). With a non-dumpable seat, the fixed tree never reads the sessions file and prints no warning, while the unchanged tree fails for the /proc reason. Consequence: criterion 3 would look red for the wrong reason and miss its warning when green. Raised by C. State: found at the last check on 2026-12-12, agreed by A and not fixed. Criterion 3 uses a readable (dumpable) claude-kind seat.
- Not a decision, the decision stands. Against: readiness.yaml's `bun-nondumpable` proof `record`, which named the fork file before the fork listed that proof. Fact: the run's log is issues/chart/phase-log-eacces/direct/check-bun-nondumpable-1797071338869-2116898.log. Raised by C and D. State: found at the last check on 2026-12-12, agreed by A. The door added the proof, with the exact `bun:ffi` prctl call, to forks/unreadable-process.md `## Charting proofs` the same day, so the record now resolves. No contract text changed.
- Not a decision, the decision stands. Against: the reset correction under Binding decisions, which no done-criterion can fail. Raised by D. State: overruled by A at leaf review on 2026-12-12. A's reason: the correction describes what the existing reset code already does with a null answer (C checked src/next.ts:1112, 1138-1139, 1145 at reviews 1 and 3), and the leaf adds no reset code. A criterion would only test unchanged code, which standing-design's "no vanity tests" refuses. The reviewing seat checks that the diff leaves the reset paths unchanged.

## Leaf architecture

Owned surfaces: `src/transcript.ts` (`proc`), `src/scope.ts` (new home of `readProc`), `src/reconcile.ts` (imports `readProc` instead of defining it), `src/log.ts` (`logMove`'s catch), and tests for criteria 1 to 3 if kept.

Literal interfaces: `readProc<T>(read: () => T): T | undefined` keeps its signature and its codes (ENOENT, EACCES, EPERM, ESRCH). `proc(pid)` still returns `Proc | null`, null when the process cannot be read or is gone. The whole read of cmdline, environ and the fd listing goes through one `readProc`, because environ and fd pass the same kernel access check (proc(5): `PTRACE_MODE_READ_FSCREDS`) and are refused together. Reading them part by part is out (fork 2b; all slots rejected per-file reads). A refused or vanished single fd link (`readlinkSync`) is one skipped link through its own `readProc`, not a refused process. `transcriptFor` keeps its signature. `logMove`'s warning keeps its shape `{ warning: 'transcript lookup failed', slug, error }`, with `error` as `error instanceof Error ? error.message : String(error)` (the form `src/phase.ts` uses at the log-append catch).

Changed state: `transcriptFor` returns null (or the terminal's `akrogon.transcript` label, src/transcript.ts:190-194) where it used to throw EACCES. The consumers that rely on it:
- `src/log.ts` `logMove`: writes `session` null. Covered by criteria 1 and 3.
- `src/next.ts` prompt timing row (`timing`, line 845): `session` null is allowed by `src/timing.ts` `promptSchema`. Covered by criterion 2.
- `src/next.ts` `seatCommand` (the start verb's leaf form, line 1907): the same change stops its throw. No criterion covers it separately, since it is the same lookup.
- `src/next.ts` reset paths (853, 952, 1112, 1138, 1145): decided by the correction above. An unreadable seat takes the same branch as today's null (reopen, or `sent` false). A codex seat has no reset word and reopens (1137-1139).
- Skill scripts `skills/chart-issues/scripts/transcript.ts`, `door-reset.ts`, `skills/watch-issues/scripts/observe.ts`, `start.ts`, `timer.ts`: each already handles null (prints `-`, stops with a step, or treats it as no change).

Known cost, accepted: a terminal whose unreadable process names nothing falls back to an existing `akrogon.transcript` label (src/transcript.ts:194). A label left by an earlier harness in a reused terminal could answer. Seats get fresh terminals.

Known cost, accepted: after a reopen, `finish` waits in `resetSession` until `transcriptFor` names a new transcript (`withinReset`, bound `RESET_CONFIRM_MS`, 30 s by default). An unreadable seat never names one, so each reset of an unreadable slot A seat waits the full bound before going on, until Tamdoma/akrogon#205 gives codex a transcript. This is the "treated like a seat that names no transcript" behaviour, and no short-circuit for unreadable seats is added. Criterion 2 uses a delivery with no reset pending, or sets `AKROGON_RESET_CONFIRM_MS` as tests/seat-reset.test.ts does.

Test seat: the unreadable process must be the process hc reports as the terminal's pid or foreground pid (`seatPids`), because `transcriptFor` reads only those two. A wrapper that calls `prctl` and then execs loses the flag, and a non-dumpable child under a readable shell is never read. Either would pass green on the unchanged tree. The seat program calls `prctl(PR_SET_DUMPABLE, 0)` before its first output or status, never execs afterwards, and for criterion 2 still behaves as a seat (reports idle and takes a prompt). A Bun program can do this through `bun:ffi` (charting proof `bun-nondumpable` in readiness.yaml, which does not show it running as a seat). The candidate is `tests/door-agent.ts`, the Bun seat program started through `tests/seat-reset.sh` (`exec bun door-agent.ts`, so its own `prctl` call comes after the exec), which already writes claude's `sessions/<pid>.json` for criterion 3's trigger. `tests/stand-in.sh` is a shell script and cannot make itself non-dumpable. Open for the plan: how criterion 2's `next` test reaches that real seat pid, and showing the non-dumpable door-agent still takes a prompt.
