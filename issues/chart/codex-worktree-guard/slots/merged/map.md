# Merged map: codex-worktree-guard

Batch `map`, returns slots/map-g6.md, slots/map-v6.md, slots/map-y0.md (key slots/keys/map.b64). Tags are provenance only.

## Trace (carried)

- `procTargets` reads only `/proc/<pid>/cwd` and `fd` through `readProc`, which merges EACCES/EPERM (refused) with ENOENT/ESRCH (gone); a refused pid gets an empty list and `pidsInside` reads it as "not inside". The guard fails open. [g6, v6, y0]
- Readers: `removeWorktree` (merged leaf, ended agent worktree, failed leaf, old-root migration, registered unowned worktree), unowned-directory and host scratch drops, retired-lock sweeps; `processesInside` is exported with no caller. [g6, v6, y0]
- `src/transcript.ts` (sibling leaf, landed: issues/closed/codex-transcript/codex-lock-transcript) already separates gone from refused and answers null on refusal. [g6, v6]
- `src/prune.ts` `ownCwdScan` also drops denied cwd, used only by a dry-run scratch annotation. [v6]

## What already covers a hardened codex (carried, corrects y0)

- The pane step reads hc terminals across every listening session (`src/next.ts`, `src/hc.ts` `seen`): an hc-launched codex shows its launch cwd with no `foreground`; `hc get t3b` (mdconsultingny session) showed pid 2853866 with its launch folder. y0's claim that those seats are outside the pane view is wrong (it read only the infra `hc ls`). [g6, v6]
- A hardened codex's children (`node_repl`, `codex-code-mode-host`, tool shells) are dumpable and readable, and `procTargets` already scans them; both live seats are covered that way. [g6, v6, y0]
- `foreignPaneInside` skips a pane at the worktree root in the leaf's own tab; on merged and failed paths the process check is the only cover for the leaf's own seat if it outlives `closeTabOf`/`endFinishedSeats`. [g6]

## What stays blind (carried)

- Start window: a fresh `--no-daemon` codex, childless, refuses cwd and fd; a thread lock may exist but no rollout until the first message. [g6, v6, y0]
- A codex started with `-C/--cd <worktree>` from elsewhere, by `exec` from a wrapper, or outside hc with no children yet. [g6, v6]
- A codex as foreground of a shell pane whose own cwd is elsewhere (hc omits `foreground` for a non-dumpable process). [g6]
- No deletion under a live codex has been observed. [g6, v6]

## Facts that bound options

- 18 same-uid pids on this host always refuse cwd (user systemd, sd-pam, 14 omarchy-agent, notifier, launcher): any "refused pid keeps everything" rule stops cleanup for good. [g6, v6]
- Readable for a refused pid: cmdline, stat, status, comm, cgroup (seats in `app.slice/hc-hold-*.service`), /proc/locks rows, children's cwd. [g6]
- A codex pid's thread lock inode maps to a rollout whose first `session_meta` record carries `payload.cwd`; it matched the seat folder for both live seats. Blind before the first message. [g6, v6]
- An interactive codex with no arguments was readable; hardening depends on mode, not only version. [g6, y0]

## Points by question

### Q-A What does a refused pid answer?

- Refused is its own state ("unknown"), resolved by other evidence; never "elsewhere". [g6, v6, y0]
- Keep today's merge and only add evidence sources. [g6] Cost: the next hardened tool is silently blind again. [g6]
- Fail closed for every refused pid. [y0] Ruled out by the 18 always-refused pids. [g6, v6]
- A's leaning: refused is its own state.

### Q-B Which evidence places a refused pid?

- Children's cwd (already works). [g6, v6, y0]
- hc terminal record by pid (already the pane step). [g6, v6]
- codex thread lock to rollout `session_meta.payload.cwd`, reusing the landed `src/transcript.ts` pid-bound lock and first-record reader, not a second resolver; absolute cwd only; root and descendants match, never siblings; null on doubt; respects `AKROGON_PROC_ROOT` (the transcript reader hardcodes /proc). [g6, v6, y0]
- cmdline `-C/--cd` parsing. [g6] Cost: drifts with the CLI. [g6]
- cgroup membership. [g6] Names a unit, not a folder. [g6]
- Initial thread cwd is evidence, not proof of current cwd or hidden open files. [v6]
- A's leaning: children plus hc as today, plus the lock-to-rollout cwd for a refused codex.

### Q-C What does a refused pid that nothing places do?

- Hold: a positively identified codex with no placement keeps the worktree candidates of the pass, with a visible reason naming the pid, cleared when it exits or becomes placeable. [g6, v6] Cost: an idle fresh codex before its first message delays all worktree cleanup on the host. [g6, v6]
- Positive-only matching: no hold; knowingly allows loss in the start window. [g6, v6]
- No timeout: time does not turn uncertainty into evidence. [v6]
- A's leaning: hold, scoped to identified harness processes and to directory removals.

### Q-D Which refused pids count for the hold?

- comm/argv0 `codex` (a named harness list). [g6, y0] Cost: names rot; the next hardened harness is missed. [g6, y0]
- Refused pids whose cgroup is an hc unit or akrogon slice (harness-agnostic, no list). [g6] Cost: misses a codex in a plain terminal. [g6]
- Identify from process identity, not prompt text, child names or lock presence. [v6]
- A's leaning: open between the two; to be asked.

### Q-E Reach

- One corrected scan serves every directory removal; file targets (retired locks, temp files) need no unknown hold, since a cwd says nothing about an open file; readable fd vetoes stay. [v6] One rule including locks, accepting delay. [g6]
- `prune.ts` `ownCwdScan`: share one location reader only if scratch attribution is included; no change to prune deletion authority. [v6]
- Off the rule: dead-owner run roots, direct-drop, setup rollback, builder/verify teardown, self-update cleanup. [v6] `ownerKeeps`, `pidAlive`, slice stop. [g6]
- A's leaning: directory removals get the hold; file targets keep positive-only.

### Q-F Proof

- Free non-dumpable stand-in (prctl PR_SET_DUMPABLE 0, as in tests/door-reset.test.ts) under reconcile fixtures: old tree loses a clean candidate, new tree keeps it, sibling removable, removal after exit; edge inputs no lock, no rollout, mismatched id, relative cwd, multiple candidates, denied non-codex pid. [g6, v6, y0]
- One real hardened codex seat at leaf completion: its own pid maps to the known launch worktree. [g6, v6]
- `AKROGON_PROC_ROOT` fakes cannot produce EACCES on readlink without a real non-dumpable process. [g6]

## Fog (carried)

- Whether `session_meta.payload.cwd` follows `-C/--cd`; why the no-argument interactive codex is readable; what hc reports as terminal cwd after `cd`; whether a leaf seat can outlive `closeTabOf`. [g6]

## Not carried

- y0's "seats outside the pane view" finding: ground, repo fact (cross-session union, `hc get t3b`).
- Global fail-closed [y0]: ground, 18 always-refused pids.
- cmdline `-C` parsing [g6]: ground, duplicate of the lock-to-rollout route, which covers `-C` too if Fog G1 holds, with less drift.
- cgroup as placement evidence [g6]: ground, names no folder.

## Where positions differ

- Q-C: hold [g6, v6, y0 leaning] versus positive-only [g6, v6 as the alternative].
- Q-D: name match versus cgroup.
- Q-E: locks under one rule [g6] versus directories only [v6].

## Rebuttal: batch map-rebuttal, 2026-12-12

Returns slots/map-rebuttal-c7.md, slots/map-rebuttal-v9.md (key slots/keys/map-rebuttal.b64). The brief's Locks line was cut short by a write error (it still named forks/signposts.md); both returns read the locks.

- c7 D1, v9 R6: the "18 always-refused pids" count merged zombies (ENOENT) with refusals; by errno only 4 refuse: user systemd and sd-pam (init.scope) and the 2 codex seats. Outcome: carried as a correction; global fail-closed stays ruled out (systemd always refuses); refused means EACCES/EPERM on a live non-zombie pid.
- c7 D2: cgroup identity has zero false holds on this host, needs no list, and one hc unit holds every terminal of a session, so it means "any refused process started under hc". Outcome: carried into the fork question.
- v9 R3: cgroup-only misses a plain-terminal codex, the reported case; scope by comm/argv0 basename instead. Outcome: carried into the fork question as the other option.
- c7 D3: "placeable" contradicts "initial cwd is not proof"; pick one, or the hold is permanent while any seat lives (seats run 16-20 h). Outcome: carried; the fork states what placement ends the hold and names the accepted residue.
- v9 R1: a child's or hc launch cwd does not place the parent (shell in X execs codex targeting Y); a resumed thread's first record may predate the launch. Outcome: carried; only the pid's own record places it, and resume is a stated limit or a leaf proof.
- v9 R2: the hold must cover worktree candidates (including worktree-store folders) only; positive matches elsewhere; never retired locks. Outcome: carried, A's leaning changed.
- c7 D4, v9 R4: the ground for dropping `-C` parsing was wrong; the hold covers safety, and whether `payload.cwd` follows `-C` becomes a leaf proof with a real codex. v9: omitting parsing costs a broader hold in the start window. Outcome: ground corrected; parsing stays not carried (the hold is the safe side; argv parsing can misread prompts and relative paths).
- c7 D5, v9 R5: a python stand-in fails the identity gate; the proof must exercise the chosen gate with a matching and a non-matching twin, isolate host pids, and show hold, release on placement and sibling removal. Outcome: carried.
- v9 R6: unmanaged registered worktrees are kept; only eligible verify/batch copies are force-removed. Outcome: carried as a correction to the trace.
