# Unreadable seat process

## Question

The round below settles how akrogon treats a seat process it is not allowed to read, so that codex 0.177.1 seats stop costing log rows and dispatch rows. It is printed in A's terminal and answered by A under Semi-autopilot.

### 1 · Where is a refused /proc read handled?

`proc()` in src/transcript.ts throws on EACCES, and logMove plus 7 dispatch call sites in src/next.ts pass the throw on.

- **1a (recommended)** In `proc()`, once: a process that cannot be read names no transcript, the same as one that exited. This covers the log, dispatch and the skill scripts.
- **1b** Catch in logMove only. Dispatch keeps throwing.

Pitfalls avoided: 1a fixes all the callers at once. 1b leaves dispatch breaking on the same read.

### 2 · Which rule, and where does it live?

- **2a** Widen `gone()` to EACCES/EPERM. This is one line, but it also silences home-folder reads (claude record, projects, pi root).
- **2b (recommended)** Move reconcile's `readProc` (ENOENT, EACCES, EPERM, ESRCH) next to `procRoot()` in src/scope.ts. Use it in `proc()` for the whole read and for each fd link. `gone()` keeps guarding home reads, and `procStart` stays as is (stat stays readable).

Pitfalls avoided: 2b keeps a single shared rule for /proc reads, instead of the second copy 2a would leave beside reconcile's.

### 3 · May any transcript lookup error cost a committed row?

- **3a** Keep logMove's HcError-only catch.
- **3b (recommended)** Drop the `instanceof HcError` filter. Warn with the error and record session null. The catch wraps only the lookup (src/log.ts:57-64), so git and append failures stay loud.

Pitfalls avoided: 3b stops a diagnostic field from deleting history. 3a leaves home-read failures still costing rows.

### 4 · What happens to codex sessions?

- **4a (recommended)** Record session null for codex in this leaf. A new report owns codex transcript discovery and the e2e tier expectations that name a codex path (kinds, seat-reset).
- **4b** Also change those e2e expectations in this leaf.

Pitfalls avoided: 4a keeps a test from being weakened to hide a real loss.

### 5 · What proof?

- **5a (recommended)** A real non-dumpable test seat (it calls prctl(PR_SET_DUMPABLE, 0)). `akrogon phase --slot` writes its row and visit_start with session null, and a dispatch pass writes the prompt row with session null. Both are red on the unchanged tree.
- **5b** Route transcript.ts through `procRoot()` with a chmod-000 fake.

Pitfalls avoided: 5a proves the real behaviour without coupling to `AKROGON_PROC_ROOT` overrides.

### 6 · How is the gap recorded?

- **6a (recommended)** Record observed facts only: the first observed gap, the affected repos and leaves, both files (log.jsonl and timings.jsonl). The cause of each single absence is unproven, and the start is unknown before the first observed gap.
- **6b** Use the codex install date as the start.

Reply: A answers under Semi-autopilot.

Challenge check
- B holds 3a: dropping the filter turns resolver programming faults into a warning at phase time. Dispatch still throws on them.
- D holds 4b: the next paid kinds run aborts at codex before reaching pi and agy.

### Carries

- Signposts 2026-12-12 (forks/signposts.md ## Taken): 3b as read (no rebuilt rows, record the gap), 4a (shared cause in the same code path, new report for a different mechanism), 5a (free proofs before handoff).

## Findings

Exchange: slots/map-{A,B,C,D}.md (blind), slots/fix-merged.md, slots/fix-rebuttal-{B,C,D}.md.

- Every slot: fix at the transcript layer. One leaf.
- Q2: 2a (A,D) vs 2b (B,C). Rebuttals: B says widening `gone()` changes home-read semantics (claude projects denial suppresses a label, a denied pi subfolder still throws). D says 2b still needs a per-link wrap and two code lists remain (admission.ts:76-79, rightly separate). C says `procStart` needs no change.
- Q3: the merged reason for 3a ("hides disk or schema failures") was wrong. The catch wraps only `transcriptFor` (src/log.ts:57-64), so the append and git reads stay outside it (C, D). Under 2b plus 3a, home-read EACCES still costs the row (C, D). The statSync race at src/transcript.ts:163 is weak: a deleted fd link ends in " (deleted)" and fails the .jsonl test (C).
- Q4: tests/e2e/kinds.e2e.ts:39-44, :157-163 and tests/e2e/seat-reset.e2e.ts (B) expect a codex path. The kinds loop aborts at codex (D).
- Dispatch is already losing rows: patientnow-automation has 0 slot-B log rows on 2026-12-12 against 10 on 2026-12-11, and no slot-B prompt rows in timings.jsonl on 2026-12-12 (C, read-only).
- Gap scan by A, read-only, 2026-12-12: leaves merged since 2026-12-08 with no `-> merge` row. framework: 5 (checkers-pass-correct-pages, lens-pull-shows-client-images, lens-round-keeps-all-comments, update-keeps-live-anchors, update-skips-link-word-fit). patientnow-automation: 8 (booking-signals, click-list, deploy-config, form-snippet, lead-durability, lead-repeat, link-heal, setup-checks). akrogon: 0. All merged 2026-12-12T01:49Z to 03:12Z. Last slot-B row in patientnow-automation: 2026-12-11T18:50:34Z (C). codex 0.177.1 was installed here 2026-12-11T19:50Z (C).

## Charting proofs

- operation: same-user /proc reads of a non-dumpable process. command: `akrogon run-check --holder <chart>/direct --name unreadable-proc -- probe.sh` (python3 child calls prctl(PR_SET_DUMPABLE,0) and sleeps; bun reads /proc/<pid>/{cmdline,stat,environ} and lists fd). identity: uid 1000 (operator's login). version: bun 1.4.5, kernel 7.3.6-10-omarchy, ptrace_scope 1. date: 2026-12-12. result: cmdline ok, stat ok, environ EACCES, fd EACCES; /proc entries owned by uid 0. cleanup: child killed, confirmed gone. log: direct/check-unreadable-proc-1797070979130-2094307.log. limits: this host and kernel only; does not prove what codex does on other hosts, or EPERM paths.
- operation: the live codex case. command: `stat`/`cat` on /proc/<pid>/environ for running codex pids 2853866 and 4049486. date: 2026-12-12. result: environ owned by root, read refused; cmdline readable (A, C). limits: codex-cli 0.177.1 on this host.
- operation: a Bun program making itself non-dumpable. command: `akrogon run-check --holder <chart>/direct --name bun-nondumpable -- bunprobe.sh`. The Bun program is `import { dlopen, FFIType } from 'bun:ffi'; const libc = dlopen('libc.so.6', { prctl: { args: [FFIType.i32, FFIType.u64, FFIType.u64, FFIType.u64, FFIType.u64], returns: FFIType.i32 } }); libc.symbols.prctl(4, 0n, 0n, 0n, 0n);` and then waits. The shell reads /proc/<pid>/cmdline and environ and lists fd. identity: uid 1000. version: bun 1.4.5, kernel 7.3.6-10-omarchy. date: 2026-12-12. result: prctl returned 0; cmdline ok, environ refused, fd refused. cleanup: child killed, confirmed stopped. log: direct/check-bun-nondumpable-1797071338869-2116898.log. limits: does not show the program running as an hc seat or taking a prompt.

## Taken

A's pick under Semi-autopilot, 2026-12-12: **1a, 2b, 3b, 4a, 5a, 6a.**

- 1a: one fix covers logMove, next.ts 845/853/952/1112/1138/1145/1907 and the skill scripts (signpost 4a). Rejected 1b: dispatch keeps throwing.
- 2b: a single shared /proc rule, used by both reconcile and proc, and it removes `proc()`'s try/catch pair. Rejected 2a: it changes the meaning of home-folder reads (B's rebuttal), and a second error list would remain beside reconcile's. `procStart` is unchanged (C), and admission.ts and verify-pass.ts stay out (different mechanisms).
- 3b: deleting the filter removes code. log.ts:56 already declares the field diagnostic, and the catch reaches only the lookup, so append and git failures stay loud. Rejected 3a: home-read failures would still cost rows. Standing dissent: B. A resolver programming fault becomes a warning plus null at phase time, though dispatch still throws on it.
- 4a: the leaf ships null for codex. A new report covers codex transcript discovery (for example a self-published label, as pi does) and the e2e codex expectations in kinds and seat-reset. Rejected 4b: changing the tests here would record the loss as intended behaviour. Standing dissent: D. The next paid kinds run aborts at codex before pi and agy until that report lands.
- 5a: proof by a real non-dumpable seat process. Rejected 5b: it changes how `AKROGON_PROC_ROOT` acts for every fixture that sets it (D's own rebuttal).
- 6a: record observed facts, not an invented start (B, D). The gap record goes in CHART.md.

Each pick follows signposts 4a and 5a and the operator's values (remove over add). None brings back a trap the signposts were shown to avoid.

Correction by A, 2026-12-12, after leaf review 1 (D's F6, C's reading of src/next.ts:853, 1112, 1138, 1145): an unreadable seat is treated like a seat that names no transcript. At reset in place a claude or agy seat with a null `retired` reopens (ends the terminal and starts a fresh seat), the path a codex seat already takes. A confirmed reset relies on the turn count or the saved prompt proof. Today such a seat throws, and dispatch reports the leaf as skipped. Rejected: keeping the skip, because that keeps a throw the fork removes.
