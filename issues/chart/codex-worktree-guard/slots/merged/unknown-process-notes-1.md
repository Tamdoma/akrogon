# Merged notes: unknown-process, batch 1

Returns slots/unknown-process-notes-1-r4.md, slots/unknown-process-notes-1-s5.md (key slots/keys/unknown-process-notes-1.b64). Tags are provenance only.

## Q1

- 1a: unknown is its own state; an identified, unplaced process keeps worktree candidates with a distinct reason ("process N unreadable", cleared when it exits or names its folder), never "process N inside". [r4, s5]
- No expiry by age; the snapshot is rebuilt each pass; a vanished fd never erases a readable cwd or another fd; `kill(pid,0)` success does not prove non-zombie. [r4]
- Cost: one idle unprompted codex, or one under another codex home, stalls worktree cleanup host-wide while it sits. [r4, s5]
- 1b rejected: the start window has no pane, child or record. [r4, s5]
- A's leaning: 1a.

## Q2

- 2a: exact comm or argv0 basename `codex` on a refused live pid; covers a plain-terminal codex; ignores arguments, prompts and child names. [r4] Cost: a renamed binary or future hidden agent escapes; an unrelated program named codex stalls cleanup. [r4]
- 2c: 2a or 2b; 2b alone ends the defect class for the next hidden agent under hc. [s5] Cost: a hidden non-codex hc program has no placement route and holds for its whole life; the hc unit name `hc-hold-*.service` is hc's internal and needs a loud test. [r4, s5]
- 2b alone rejected: misses the plain-terminal codex. [r4, s5]
- A's leaning: 2a (one rule; hc-launched agents already have the pane check).

## Q3

- 3a: only the pid's own thread record places it; pane and child vetoes stay as independent keeps. [r4, s5]
- 3b rejected: the same pid can exec codex with `-C Y` from a terminal launched at X. [r4, s5]
- Absolute cwd only; missing, invalid or ambiguous evidence means unplaced. [r4, s5]
- Several held thread locks: placed only if every candidate resolves to a rollout with a cwd, then inside each; otherwise unplaced (the transcript rule "more than one gives null" would hold forever for a codex with a sub-thread). [s5]
- One exported reader in `src/transcript.ts` returning the pid's first record(s), shared with transcript callers whose id-only contract stays; `/proc/locks` read through `procRoot()`. [r4, s5]
- Whether `payload.cwd` follows `-C` is unprobed: a leaf done-criterion with one real codex `-C <dir>` launched elsewhere; if it fails, a codex whose cmdline carries `-C`/`--cd` stays unplaced. [r4, s5]
- After `/new` or a reset the pid is unplaced until its next first message; a short hold, expected. [s5]
- Resume can keep an old first record; leaf proof or stated limit. [r4]
- A's leaning: 3a with s5's multi-lock rule.

## Q4

- 4a: the hold applies at Git worktree removal and recursive store-folder deletion under the worktree store roots (registered or not, old-root included); scratch, temp, retired locks and file-only records keep positive matches. One helper both paths call. [r4, s5]
- 4b rejected: one idle codex would stop all directory cleanup. [r4, s5]
- A's leaning: 4a.

## Questions carried into the pick

- Q5: a new kept reason string; check readers that match "process N inside". [s5]
- Q7: the stand-in must pass the identity gate (comm set to codex via PR_SET_NAME or an executable named codex) with an otherwise identical non-matching twin; host pids isolated. [r4, s5]
- Q8: `processesInside` has no caller. [s5]

## Not carried

- 2c [s5]: ground, standing value simplicity; hc-launched agents are already covered by the pane step, so 2b adds a second identity rule on an hc-internal unit name for a case with another cover.

## Where positions differ

- Q2: 2a [r4] versus 2c [s5].

## Rebuttal: batch unknown-process-rebuttal-1, 2026-12-12

Returns slots/unknown-process-rebuttal-1-t0.md, slots/unknown-process-rebuttal-1-t7.md (key slots/keys/unknown-process-rebuttal-1.b64).

- t0 D1, t7 R1: the ground for dropping 2c is wrong: `foreignPaneInside` exempts the leaf's own seat pane, and hc reports launch cwd, not a hidden root's working folder. t7: 2c's real cost is a host-wide worktree stall for the life of a hidden non-codex hc process. t0: under 2a the next hidden harness is unseen and unreported; a configured-harness name is one way to catch it. Outcome: ground corrected; A's final shape takes a new identity rule from t0's point (argv0 basename of a configured akrogon harness executable), not 2c.
- t0 D2, t7 R3: placing by the first record is a wrong answer after resume or fork from another folder; a stated limit is not allowed by signpost 3a. t0: `turn_context` records also carry `payload.cwd` (2 of 3 cwd records in the live seat's rollout); the newest is the current folder. Outcome: carried; A's final shape places only by a cwd record the live process itself wrote (timestamp at or after the pid's start), newest first.
- t0 D3: until the real `-C` proof passes, no tree should place a `-C` codex. Outcome: carried, folded into the written-by-this-process rule plus the leaf done-criterion; the leaf does not merge until it passes.
- t7 R2: several held locks, or lock-folder entries that cannot be stat'd, are ambiguous; s5's "every candidate resolves" rule can release a folder wrongly. Outcome: carried; exactly one candidate and a fully statable lock folder, else unplaced.
- t7 R3: a reset left idle never writes a next message, so the hold can last indefinitely. Outcome: carried as a stated cost.

## Final-shape check, 2026-12-12

Returns slots/unknown-process-final-check-1-c7.md, slots/unknown-process-final-check-1-j8.md (key slots/keys/unknown-process-final-check-1.b64). Shape: slots/unknown-process-final-shape-1.md.

- c7 F1, j8 P4: identity from config templates misses a plain codex on a claude-only machine and a wrapper first token (`env`, `mise`); removing a template releases a live hold. Outcome: carried; identity is akrogon's own harness kinds in code (`Kind` in `src/transcript.ts`: claude, codex, pi, agy), matched on comm or argv0 basename, independent of config.
- c7 F2: a record after the pid's start may be an earlier writer's when the pid resumes a thread (picker or in-session) that another process wrote after this pid started. j8 P3, c7 F2: start time rounding can accept a record up to a second early. Outcome: carried; only a thread created after the pid's start (its `session_meta` timestamp) places it, start rounded up to the next whole second, so every resumed thread is unplaced. Residue named in Taken.
- c7 F3: the lock can change hands during the rollout walk. Outcome: carried; the held-lock set is read again after the rollout read and must be unchanged, else unplaced.
- c7 F4: "clears when it writes a turn" is wrong for a non-codex harness, several locks and unstatable entries. Outcome: carried; clears on exit or placement. The positive stand-in identifies as codex.
- j8 P1: exactly-one-lock holds for life a codex serving several threads. Outcome: carried; several held thread locks place the pid when every one qualifies, counting it inside each folder (each folder comes from a record this process's thread wrote; more folders only keep more). Any non-qualifying one: unplaced.
- j8 P2: the scan drops non-directory `/proc` entries, so a fixture cannot isolate host pids. Outcome: carried as a locked result (the proof is unaffected by other host processes); the means is the leaf's.
- j8 P5: the new reason is reported by `src/leftovers.ts`, which matches `inUse` by exact text. Outcome: not carried as a change; ground, repo fact: today's "process N inside" reasons are reported the same way, so the new reason behaves like the old one.
