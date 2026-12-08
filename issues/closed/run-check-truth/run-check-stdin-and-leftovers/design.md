# Design: run-check-stdin-and-leftovers

## Binding decisions, verbatim

Source: issues/chart/run-check-truth/forks/stdin.md, forks/leftover-line.md and forks/split.md `## Taken`, binding shape issues/chart/run-check-truth/slots/final-shape.md (markers such as [corr: ...], [fc: ...] and [rc: ...] name who raised each correction).

### Stdin


A's pick under semi-autopilot, 2026-12-06: 1a. Not operator words.

Decided by: signpost 3a (real harm, existing lesson LESSONS.md:55, existing code point, removal-shaped) and the evidence (agy PTY rules out 1c; 1b's false-red risk on closed pipes).

Binding shape: slots/final-shape.md items 1, 2 and 3 verbatim, copied into the code leaf's design at writing time.

Rejected: 1b (false reds on closed pipes and read loops; adds a refusal instead of removing the discard), 1c (waits on a terminal, against `## Unattended commands`), 1d (3a), argv denylist (fixes `bash -s`, not the class), empty-log marker (true greens print nothing).

Standing dissent: none after the re-check.

Chosen drawing (1a):

```
heredoc/pipe/file -> command reads it -> real exit
terminal/empty/socket -> empty input (as today)
verify, land -> empty input (as today)
```

Final shape items 1-3:

1. The `akrogon run-check` CLI path (`runCheck`) forwards run-check's own fd 0 to the command when fd 0 is a regular file or a FIFO (here-document, here-string, shell pipe, `< file`); any other fd 0 (terminal, `/dev/null`, socket) keeps the command on `/dev/null`. [corr: C R4] `checkedRun` keeps `stdin: 'ignore'` for every other caller (verify, verify-pass, land), so parallel merge members never share fd 0 even when verify-pass runs outside a systemd unit.
2. [corr: B R1, D] Sockets stay on `/dev/null`: Node's `child_process.spawn` default stdin, or `Bun.spawn` with `stdin: 'pipe'`, left open, is an idle socket [rc: B M1, C1, D] (`Bun.spawn`'s own default is `/dev/null`), so forwarding it would make stdin readers wait. The reference sentence (docs run-check row) names the forwarded types and says a socket-fed script still gets no stdin. [fc: C5] A here-document reaches run-check only as a FIFO, a regular file or (empty) `/dev/null`, never a socket, so F1 stops LESSONS.md:55's mechanism on every reachable path: the leaf retires that line and appends `Applied <date> by <file:line>: run-check forwards regular-file and FIFO stdin; terminals and sockets stay on /dev/null` to learnings/history/2026-11-27-run-check-discards-stdin.md in the same diff.
3. Done-criteria (door's). [fc: B N1, C1] Every run below uses the leaf's own entry, `bun src/akrogon.ts run-check` from the leaf worktree, straight from the seat's tool shell and never wrapped in the installed `akrogon run-check` (which is nested-admitted and hands the child `/dev/null`).
   (a) A here-document `bash -s` printing a line, and the same script through a shell pipe, on the held path and nested (outer and inner both the leaf's entry): the line is in the kept log and the command's own exit code is the check exit (red before on the installed release, recorded; green after).
   (b) [fc: C2, D] `timeout 5 cat >/dev/null` run through the leaf's entry exits 0, not 124, when run-check's fd 0 is `/dev/null`, a terminal (PTY, for example through `script -qec`) and an idle socket (Node's `child_process.spawn` default stdin, or `Bun.spawn` with `stdin: 'pipe'`, left open), each record printing the fd type the parent handed over [rc: B M1, C1, D]. [rc: B M2] That only `runCheck` passes fd 0 and every other `checkedRun` caller keeps `'ignore'` is read by the reviewer in the diff (verify's pass already starts with `stdin: 'ignore'` through `spawnCaptured`, src/verify.ts and src/shell.ts, so no run through verify can go red on it).
   (c) [corr: B R2; fc: B N1, N2, D] Before any edit, each seat the leaf runs (its implement seat and its review seat; codex under the current machine config) records in its own record, from its tool shell directly with no run-check, `stat -L -c %F /proc/self/fd/0` and `timeout 10 cat >/dev/null; echo cat=$?`. A FIFO or regular file on which `cat` waits (124) ends that seat's pass `failed` with the observed type, so the door reopens F1; no repair is attempted inside the leaf.
   (d) [fc: C5] LESSONS.md:55 is removed and its history file carries the Applied line.


### Leftover line


A's pick under semi-autopilot, 2026-12-06: 1a. Not operator words.

Decided by: signpost 3a (real harm, lesson LESSONS.md:38, existing code point; text alone cannot reach a hidden detach) and the evidence (noise probe).

Binding shape: slots/final-shape.md items 6, 8, 9 and 10 verbatim (item 6 is the text leaf's sentence).

Rejected: 1b (false reds), 1c (breaks records, line and folders), 1d (cannot reach a hidden detach), a line for verify and land (their reaping is intended cleanup and their output is read by tests other leaves own).

Standing dissent: none after the re-check.

Chosen drawing (1a):

```
command exits 0 -> box sampled
  empty  -> check <name>: 0 <log>
  held   -> "scope still held: 812 sleep; stopped"
            check <name>: 0 <log>
```

Final shape items 8-10:

8. [fc: D, C3] In the held path, right after the command exits and before `admission.end()`, run-check samples the payload scope (`akrogon-run-<id>.scope`, never the guard): populated through the existing recursive read (`unitPopulated`), and the pids with command names from `cgroup.procs` of the scope cgroup and every cgroup below it, control characters escaped, a pid gone before its read skipped. When the sample read populated and the command's exit code is 0 [corr: C R3, B R4], run-check prints, after `admission.end()` returns, one stderr line right before `check <name>: <exit> <path>`: the run's scope still held processes when the command exited (the pid and name list, or "none readable" when every read raced out) and run-check stopped the scope. The line never says the listed processes were killed by run-check. The newline run-check adds when the command's stderr lacks a final newline goes before this line. The `check` line stays last and unchanged; the kept log stays the command's bytes; the exit code is unchanged.
9. A non-zero exit, a stop-run, a nested run (no scope) and a dead wrapper (guard stop) print nothing. [corr: D] A nested run's leftovers show only when the outer run is a held run-check CLI run; under verify they are stopped without a line.
10. Done-criteria (door's), each through the leaf's own entry [fc: B N1, C1]: (a) a held run whose command starts a `setsid -f` child that has exec'd `sleep 600` before the command exits (a readiness handshake in which the command waits until that pid's `/proc/<pid>/comm` reads `sleep` [rc: C3, D]) prints the line naming that pid with `sleep`, exit 0, and that pid is gone when run-check returns [fc: D] (red before recorded on the installed release: exit 0, no line); (b) `bun src/akrogon.ts run-check -- true` prints no such line. [corr: B R4] No criterion on silence after a stop-run.

Excluded from this leaf: item 6 (the `## Kept command output` sentence), delivered by run-check-bus-rule/keyring-launch-rule (merged 2026-12-06).

### Split


A's pick under semi-autopilot, 2026-12-06: 1a. Not operator words.

Decided by: signpost 6a and the evidence (free text home).

Binding shape: slots/final-shape.md items 11, 12, 13 and 14 verbatim.

Rejected: 1b (holds a cheap warning behind unrelated leaves).

Standing dissent: none.

Final shape items 11, 13 and 14:

11. The leaf restores the reference text for the bus in docs/reference/config.md (reserved name, why, keyring effect, worktree `setup` also cut [C Q8]) and docs/reference/checks.md, and updates the docs run-check row and src/AREA.md:5 for F1 and F3. [corr: C R5] The bus reference text is a locked done-criterion of this leaf with no source; #174 closes on the text leaf.

13. Issue `run-check-truth` (standalone, sources Tamdoma/akrogon#176, Tamdoma/akrogon#171): the F1 + F3 leaf, charted to ready and written after seat-suite-fence's run-fence lands (6a: run-fence owns src/run-check.ts, src/scope.ts, docs/reference/*.md, src/AREA.md, tests/run-check.test.ts); the door re-reads the code points then. It takes src/run-check.ts ahead of land-light-runs.
14. [fc: C5] The code leaf retires LESSONS.md:55 (item 2); :38 (the line reports after the stop) and :39 (text) stay.

Excluded from this leaf: item 12 (issue run-check-bus-rule, merged 2026-12-06). The hold in item 13 has cleared: seat-run-fence/run-fence merged 2026-12-07T15:26:32Z (issues/log.jsonl) and `akrogon status` shows no open leaf.

### Standing design

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md (release 63576bc9 at handoff). Interpretation for this leaf: the product runs of criteria 1, 2 and 4 are made by the leaf through its own entry, red before on the installed release and green after where the criterion says so, quoted in the report; that is the proof order's recorded run, made by this leaf, not one that must already exist. Criterion 3 is each seat's own tool-shell record with no run-check, and criteria 5 and 6 and the caller coverage of criterion 2 are the reviewing seat's reading of the diff. The planner keeps the permanence decision. Under the session's signpost 1a (issues/chart/test-keep-reason/forks/signposts.md, A's pick, not a lock on this leaf's planner) the door's reading is that a case joins tests/run-check.test.ts only when the planner names a later change that could pass green while a caller gets a wrong result and no kept test would catch it (the #176 false green is the likely candidate); the leftover line and the docs need none. If test-keep-reason's text lands while this leaf is open, the seats' installed skills govern and this paragraph is read under them. No paid session (signpost 6a of 2026-12-07, 7a of 2026-12-06). The leaf's own `akrogon verify` runs the destination's `checks` as the lifecycle gate, not as a done-criterion.

### Lessons

The leaf's sources trace two lessons. #176 traces learnings/history/2026-11-27-run-check-discards-stdin.md: the leaf removes the mechanism on every reachable path (a here-document reaches run-check only as a FIFO, a regular file or an empty `/dev/null`), so it retires that line (criterion 6). #171 traces learnings/history/2026-11-07-run-check-ends-detached-window.md: the reaping stays intended and the leaf adds a report after the stop, not a removal, refusal or running guard, so that line stays (final shape item 14).

## Leaf architecture

Owned surfaces: src/run-check.ts (`runCheck`, `checkedRun`, `spawnLogged` and the held path's `spawnHeld`), src/scope.ts (a reader of pids and command names under a unit's cgroup, beside `unitPopulated`, when the plan puts it there), docs/reference/config.md, docs/reference/checks.md, docs/reference/commands.md (run-check row), src/AREA.md (the run-check sentence), learnings/LESSONS.md (one line), learnings/history/2026-11-27-run-check-discards-stdin.md, and tests/run-check.test.ts only for a case the planner keeps under the interpretation above.

Interfaces:
- `spawnLogged(argv, cwd, env, capture)` starts every command with `stdin: 'ignore'` today. Its callers are the held path (`spawnHeld`, through `flock -s <lock> <runUnitArgv ...>`) and the nested path (`flock -s <lock> <argv>`), both inside `checkedRun`. The forwarded fd must reach the command through `flock` and the `systemd-run --scope` argv on the held path. Open for the plan: how `runCheck` hands the choice to `checkedRun` while every verify caller (src/verify.ts, five `checkedRun` calls) keeps `'ignore'` without passing anything new.
- `runCheck` prints `check <name>: <exit> <path>` after `checkedRun` returns, with the newline fix from `stderr_final_nl`. The leftover line is printed in that same write order, so `checkedRun` returns the sample (or nothing) to `runCheck`. "Right after the command exits" (item 8) means when the held child's exit is observed: `spawnLogged` today awaits `child.exited` and then reads both whole capture files before returning, and a sample taken after that read can miss a short-lived leftover (D). The sample is taken before the capture bytes are copied and before `held.end()`, and printed only after `held.end()` returns. Open for the plan: how the held path gets that moment (a hook or split in `spawnLogged`, both owned) and how a verify caller ignores the sample.
- `unitPopulated(slice, unit)` in src/scope.ts reads `cgroup.events` of the unit's cgroup; `populated 1` counts children below it. It is reusable for the populated read as is. The pid list reads `cgroup.procs` of the unit cgroup and every cgroup below it under `sliceCgroup(slice)`, honouring `AKROGON_CGROUP_ROOT`, and the names under `procRoot()` (`AKROGON_PROC_ROOT`), so a fixture cgroup root never names a host process. `stopLeg` in src/run-check.ts already reads the run unit's own `cgroup.procs` and each pid's `/proc/<pid>/cmdline` under `procRoot()` (B): that is the existing reader to share or extend (it reads the unit's own cgroup only, and command lines, not names).
- A leg stopped by its deadline exits forced 124, so it prints no leftover line. A stop-run (src/stop-run.ts `stopRunCommand`) stops the scope through systemctl without that mark, and a payload that handles TERM can exit 0 while a descendant drains (D). Open for the plan: the observation in the owned path that tells a stop-run apart (for example the run record's cancel state) so item 9's silence holds; if the owned path has none, the plan records that gap for the door. Item 10 keeps no criterion on silence after a stop-run.

Consumers of changed state:
- The kept log and `check_end` timing row: unchanged (the line goes to stderr only, never into the kept log; the exit code is unchanged).
- tests that read run-check's stderr: the `check` line stays last, so a reader of the last line is unaffected. Open for the plan: any test that asserts run-check's whole stderr on a held exit-0 run whose command leaves a process behind.
- Seats and workers that pipe a here-document into `akrogon run-check` today get an empty stdin; after the change the script runs. Seat shells observed `/dev/null` (claude, pi), a PTY (agy) and the verify service `/dev/null` (stdin fork findings), so no seat's own fd 0 is forwarded into a waiting read; criterion 3 records each seat's own type before any edit.

Exclusions: verify, verify-pass and land stdin (stay ignored); the bus cut itself (kept, only documented); the skill text for keyring launches (run-check-bus-rule, merged); any change to how scopes are stopped.
