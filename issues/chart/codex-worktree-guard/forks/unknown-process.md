# Unknown process at removal

## Question

Worktree cleanup checks whether any process is inside a folder before deleting it. A codex seat started with `--no-daemon` hides its working folder from that check, and today the check reads "could not look" as "nobody inside". Most of the time something else still covers it (its hc pane, its readable child processes), but a freshly started codex with no child yet, or one started with `-C <folder>` from elsewhere or outside hc, is invisible. This round settles what cleanup does about a process it cannot see into.

### 1 · When cleanup cannot see into a process, what should it do?

- **1a** Treat it as unknown: place it by its own evidence (below); if it is an identified agent process and cannot be placed, keep worktree candidates for that pass with a reason naming the pid, until it is placed or exits.
- **1b** Only add evidence sources; when nothing places it, delete as today. Cost: the start window stays open.

### 2 · Which unseeable processes may hold worktrees?

On this host only 4 live processes refuse the read: user systemd and sd-pam (in init.scope) and the 2 codex seats (in an hc unit).

- **2a** Those whose command name or argv0 basename is `codex`. Covers a codex in a plain terminal. Cost: a future agent that hides itself is missed.
- **2b** Those inside an hc unit or akrogon slice (anything started under hc). No name list. Cost: misses a codex in a plain terminal.
- **2c** Either of 2a or 2b.

### 3 · What places an unseeable process (and ends its hold)?

- **3a** Only its own record: the codex thread lock it holds maps to its rollout, whose first `session_meta` record names the working folder (the landed `src/transcript.ts` reader). The pid then counts as inside that folder only. A child's or pane's folder never places the parent.
- **3b** 3a plus the hc terminal record when the codex is that terminal's own root process.

### 4 · Which removals does the hold cover?

- **4a** Worktree candidates only (`removeWorktree` and worktree-store folders); every other sweep (scratch, temp, retired locks) keeps positive matches only.
- **4b** Every directory removal.

### Carries

- Signposts (forks/signposts.md Taken): 3a codex internals allowed behind a loud test, null never a wrong answer; 5a free proofs at charting, a paid real-codex run only as a leaf done-criterion; 6a no other repo edits.
- Refused means EACCES/EPERM on a live non-zombie pid; ENOENT/ESRCH is gone (map rebuttal c7 D1).
- Map: slots/merged/map.md with its rebuttal section.

## Findings

Map batch slots/merged/map.md (returns g6, v6, y0; rebuttals c7, v9).

Charting proofs (free, 2026-12-12, door shell uid 1000):
- codex 0.177.1 seat pid 2853866: cwd, fd, environ EACCES; cmdline, stat, status readable; children node_repl and codex-code-mode-host readable with cwd = the seat repo. Limits: read only.
- Fresh codex 0.177.3 `--no-daemon` in a scratch folder (no prompt, killed after 9 s, folder removed): cwd and fd denied. Limits: no child or lock check completed in that run.
- Interactive codex 0.177.3 with no arguments (pid 2611607): cwd readable.

## Taken

A's pick under Full autopilot, 2026-12-12: 1a, a new 2 (akrogon's own harness kinds, from the rebuttal), 3a narrowed, 4a; final shape slots/unknown-process-final-shape-1.md as corrected by slots/merged/unknown-process-notes-1.md `## Final-shape check`. Decided by signpost 3a (codex internals behind a loud test; null, never a wrong answer) and the standing value of removing the fragile part: the fix removes the merge of "refused" with "empty" instead of adding one more evidence source.

1. Unknown is its own state. In the removal guard's process scan, a live non-zombie pid whose `cwd` or `fd` read answers EACCES or EPERM is unknown, never "not inside"; ENOENT/ESRCH is gone. Readable links of the same pid count as today. One snapshot per pass; no hold expires by age. Rejected 1b: the start window has no pane, child or record.
2. An unknown pid holds when its `comm` or argv0 basename is one of akrogon's harness kinds (`Kind` in `src/transcript.ts`: claude, codex, pi, agy), independent of the config. Today only codex refuses, so only codex holds; a future hidden harness holds loudly instead of being deleted under. Other unknown pids (user systemd, sd-pam) are ignored. Rejected 2a (`codex` only: the next hidden harness is silent), 2b (hc unit name: misses a plain terminal, reads hc internals), 2c (2b's costs), config templates (miss a claude-only machine and wrappers).
3. A holding codex pid is placed only by its own threads: the set of thread-writer locks it holds (inode match in `/proc/locks`, holder rows only), every entry of the lock folder statable, and for each held lock a rollout whose id matches, whose `session_meta` timestamp is at or after the pid's start rounded up to the next whole second (a thread this process created), and whose newest `payload.cwd` record (`session_meta` or `turn_context`) is absolute; the held-lock set read again after the rollout reads is unchanged. Then the pid counts as inside each such folder, like a readable cwd. Anything else leaves it unplaced: no lock, an unstatable entry, a resumed thread, no rollout, id mismatch, relative cwd, a changed lock set, a non-codex harness. A child's or pane's folder never places the parent. One reader in `src/transcript.ts` serves both callers (transcript callers keep their id-only contract); every `/proc` read in it goes through `procRoot()`. Rejected 3b: a terminal launched at X can run codex in Y.
4. The hold covers Git worktree removal (`removeWorktree`, every caller) and recursive deletion of directories under the worktree store roots, registered or not, old-root included, through one helper both paths call. Scratch, temp, verify-pass folders, retired locks and file-only records keep positive matches. Rejected 4b: one idle codex would stop all directory cleanup.
5. The kept entry for an unplaced holding pid reads `process <pid> (<name>) unreadable`, cleared when the process exits or is placed; it never reuses "process N inside". `processesInside` and `src/prune.ts` `ownCwdScan` are out.
6. Proof. Free, in the leaf's tests, unaffected by other host processes: a non-dumpable stand-in identifying as codex, beside an identical twin with a non-harness name; old tree removes a clean worktree candidate, new tree keeps it with the unreadable reason; the twin does not hold; with a fake codex home giving the stand-in one lock and a thread created after its start, the hold releases while it lives and a sibling candidate is removed; release on exit; edges: no lock, two locks (both qualifying: inside both; one not: unplaced), unstatable entry, resumed thread, id mismatch, relative cwd, lock set changed between reads; a scratch dir and a retired lock are still removed while the stand-in is unplaced. Paid, leaf done-criterion under signpost 5a: one real codex `--no-daemon` started with `-C <dir>` from another folder, one prompt, then its own pid is placed in `<dir>` with cwd and fd refused, independently of hc and children; if it fails the leaf stops.

Costs accepted: one idle codex before its first record in a new thread (fresh, `/new`, reset) or on a resumed thread keeps every worktree candidate on the host until it is placed or exits, shown with its pid; a codex under another `CODEX_HOME` never places; a hidden non-codex harness holds until it exits; a hidden fd into a second tree from a placed codex stays unseen (cover: its readable tool children). Residue, named: a codex that resumes in-session a thread another codex created after this pid started, before it writes its own record there, is placed in the other writer's folder; no readable fact (session_meta carries no pid, the lock file is not touched on acquisition, probed 2026-12-12) tells the two apart. Bound: it needs two codex processes and that resume order, and the removal it allows is a clean worktree only (`worktreeRemovable` runs before an unforced removal), recoverable from its branch.

Drawing kept with the pick:

```
refused pid ─► harness kind? ─ no ─► ignored (as today)
                    │ yes
                    ▼
     own threads (locks held, created after start) ─► placed: inside each folder
                    │ none or doubt
                    ▼
     worktree candidates kept: "process <pid> (<name>) unreadable"
```

Correction 2026-12-12, A at leaf review (slots/merged/leaf-review-1.md), narrowing the pick, no option changed:
- Item 3 start: the pid's start is boot time plus `/proc/<pid>/stat` field 22 at USER_HZ (100, the `/proc` ABI constant), with boot time taken as now minus `/proc/uptime` (10 ms precision), not `btime` (whole seconds, which errs by up to a second). A thread is the pid's own when its `session_meta` `payload.timestamp` (thread creation; the record-level `timestamp` is the later first write) is at or after that start. Measured 2026-12-12: both live seats created their thread 1.2 to 1.3 s after process start, so rounding to whole seconds could leave a fresh thread unplaced for life or accept one created before start.
- Item 3 newest record: the newest `session_meta` or `turn_context` record in file order decides; when it lacks an absolute `payload.cwd` the pid is unplaced, even if an older record has one. A placed pid counts as a readable cwd at the folder: a candidate equal to or containing the folder is kept.
- Item 4 pass: the hold lives in the repo pass (`reconcile`); `reconcileHost` deletes nothing under the store roots and keeps positive matches only. Order at each guarded site: positive keeps first (live pane, `process N inside`, live owner), then the hold.
- Item 5 form: `process <pid> (<comm>) unreadable`, several pids comma-joined as today's `process N inside` form; clears `removed once these processes exit or are placed by their own codex thread`. `src/leftovers.ts` is unchanged and reports it like `process N inside`.
- Costs: "a codex under another `CODEX_HOME` never places" is withdrawn: `/proc/locks` inode matching ignores the device (the sibling leaf's held disagreement), so a foreign lock whose inode equals a local lock's can place a pid in that local thread's folder when that thread was created after the pid started. Residue bound restated: a wrong placement releases forced verify/batch copies and unregistered store folders too, which have no Git cleanliness check; the accepted residue is the rare cross-process in-session resume and that inode collision, not a guaranteed-recoverable loss.
- Proof: the existing suites must not depend on hidden harness processes on the host; the paid check runs in an hc terminal at folder X with `-C <dir>`, so hc's report (X) cannot produce the placement.
