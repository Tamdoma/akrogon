# Implementation report: run-check-stdin-and-leftovers

Mode: inline (config `implement: inline`), seat A implemented directly, no workers, no sub-briefs.

Base: `dab611876d6a42bc6f5aa31936a0086ea5eafead` (origin/main at pass start and at implement end; both refreshes were no-ops, no rebase needed). Initial committed head: `3db0d4365f8308c57cc98217ead784c7dc16e053`. Final repaired head: `bd926dede593e7bc826daec40533b35c84262137` (see B repair and final proof/verification below).

## Seat stdin record (criterion 3, before any edit)

From this seat's tool shell directly, no run-check:

```
readlink /proc/self/fd/0            -> /dev/null
stat -L -c %F /proc/self/fd/0       -> character special file
timeout 10 cat >/dev/null; echo $?  -> cat=0
```

Not a FIFO or regular file, and `cat` did not wait: the pass continues. No product fd 0 of this seat is forwarded into a waiting read.

## Changed files and reasons

- `src/run-check.ts` — `runCheck` stats fd 0 once (`fstatSync`) and passes `'inherit'` into `checkedRun` only when fd 0 is a regular file or FIFO, `'ignore'` otherwise; `checkedRun`/`spawnLogged` default to `'ignore'` so verify's five call sites change nothing. `spawnLogged` gained the `stdin` parameter and the `onExited` hook; the held path supplies a hook that samples the payload scope the moment the command's exit is observed (before the capture reads): a `cancel` mark re-read through `runCancelled` suppresses the sample, otherwise `unitPopulated` plus the recursive `unitProcs` walk are recorded and ride the `checkedRun` return. `runCheck` prints the leftover line (pid/name list or "none readable", never claiming run-check killed them) right before the `check` line, only on exit 0 with a populated sample; the `stderr_final_nl` newline goes first and the `check` line stays last.
- `src/scope.ts` — `unitProcs(slice, unit)`: recursive `cgroup.procs` walk under the unit cgroup with command names from `comm` under `procRoot()`, control characters `\xHH`-escaped, pids gone before their read skipped, cgroup-vanish races reading as empty; honours `AKROGON_CGROUP_ROOT`/`AKROGON_PROC_ROOT` like the sibling readers.
- `docs/reference/config.md` — `DBUS_SESSION_BUS_ADDRESS` added to the refused reserved names with the why (test browsers stay in the run's cgroup), the keyring effect (agy/gh logins unreachable) and the worktree `setup` cut.
- `docs/reference/checks.md` — the check-environment paragraph states the same bus cut, why, keyring effect and setup cut.
- `docs/reference/commands.md` — the run-check row states the forwarded stdin types (regular file/FIFO forward; terminal, `/dev/null`, socket keep `/dev/null`; verify and land always discard) and the leftover line.
- `src/AREA.md` — the run-check sentence states the stdin types and the leftover line.
- `learnings/LESSONS.md` — dropped the "run-check discards stdin (2026-11-27)" line; the two 2026-11-07 lines stay.
- `learnings/history/2026-11-27-run-check-discards-stdin.md` — appended `Applied 2026-12-07 by src/run-check.ts:325: run-check forwards regular-file and FIFO stdin; terminals and sockets stay on /dev/null`.

No test file was written or edited in this pass (the permanence case was the planning-era commit `9fb2f72a` with its `Test-Change:` trailer, red in the planning criteria-red run). No removal of a check, gate or test.

## Commits

- `9c4c958b` feat(run-check): forward regular-file and FIFO stdin, report scope leftovers on exit 0
- `3db0d436` docs(run-check): drop em dashes from the run-check row per the docs guard (repair of the first verify's red `docs-em-dash` test, caused by this leaf's own diff)

## Criterion proofs

### Criterion 1 — stdin forwarding, held and nested (red before / green after)

Red before, installed release `dab611876d6a42bc6f5aa31936a0086ea5eafead` (deploy.yaml `commit`, deployed 2026-12-07T17:08:51Z), run straight from the tool shell in the leaf worktree, never wrapped:

- heredoc, held: `akrogon run-check --name stdin-red-held-heredoc -- bash -s <<'EOF' (echo red-heredoc-held-line; exit 23) EOF` → `exit=0` (not 23), stdout empty, `check stdin-red-held-heredoc: 0 .../check-stdin-red-held-heredoc-1796667255344-710730.log`; the kept log is 0 bytes.
- pipe, held: `printf 'echo red-pipe-held-line\nexit 23\n' | akrogon run-check --name stdin-red-held-pipe -- bash -s` → `exit=0`, `check stdin-red-held-pipe: 0 .../check-stdin-red-held-pipe-1796667267419-711672.log`.
- heredoc, nested: outer `akrogon run-check --name stdin-red-nested-outer -- sh -c '<inner akrogon run-check --name stdin-red-nested-inner -- bash -s with heredoc; echo inner-exit=$?; exit $?>'` → outer exit 0, stdout `inner-exit=0` (not 23), `check stdin-red-nested-inner: 0` / `check stdin-red-nested-outer: 0`; no `red-heredoc-nested-line` anywhere.
- pipe, nested: same shape with `printf ... | akrogon run-check --name stdin-red-npipe-inner -- bash -s` → outer exit 0, stdout `inner-exit=0`, both `check` lines exit 0.

Green after, leaf entry `bun src/akrogon.ts run-check` from the leaf worktree, straight from the tool shell, on the committed tree (run before commit on identical content; the second commit touches only docs/reference/commands.md):

- heredoc, held: exit `23`, stdout `green-heredoc-held-line`, `check stdin-green-held-heredoc: 23 .../check-stdin-green-held-heredoc-1796668000665-774162.log`; the kept log holds `green-heredoc-held-line`.
- pipe, held: exit `23`, stdout `green-pipe-held-line`, `check stdin-green-held-pipe: 23`.
- heredoc, nested: outer exit 0, stdout `green-heredoc-nested-line` then `inner-exit=23`; `check stdin-green-nest-inner: 23` (inner log holds the line), `check stdin-green-nest-outer: 0`.
- pipe, nested: stdout `green-pipe-nested-line` then `inner-exit=23`; `check stdin-green-npipe-inner: 23`, outer 0.

### Criterion 2 — no over-forwarding (records on the leaf entry)

`timeout 5 cat >/dev/null` inside the command, each record printing the fd type the parent handed over and what the child saw; all on the pre-commit identical tree:

- fd 0 = `/dev/null`: parent handed `character special file (/dev/null)`; child saw `character special file /dev/null`; `cat=0`; `check stdin-c2-devnull: 0` (not 124).
- fd 0 = terminal, through `script -qec`: parent handed `character special file /dev/pts/58`; child saw `character special file /dev/null`; `cat=0`; `check stdin-c2-pty: 0`.
- fd 0 = idle socket, `Bun.spawn` `stdin: 'pipe'` left open (driver `c2-socket-driver.ts`, stdin never written or ended): parent handed `socket`; child saw `character special file /dev/null`; `cat=0`; `run-check-exit=0`, `check stdin-c2-socket: 0`.

Caller coverage (only `runCheck` passes fd 0; verify/verify-pass/land keep `'ignore'`): readable in the diff — `checkedRun`'s `stdinInput` parameter defaults to `'ignore'`, only `runCheck` passes the fstat-resolved value, and verify's `checkedRun` call sites pass nothing new; `spawnCaptured` in src/shell.ts is unchanged.

### Criterion 3 — seat records

This seat's record is at the top of this file (no FIFO/regular-file fd 0, `cat=0`). The review seat records its own in its own record file.

### Criterion 4 — leftover line (red before / green after)

Red before, installed release `dab61187`, tool shell direct: `akrogon run-check --name leftover-red -- sh -c 'setsid -f sleep 600; <wait for /proc/<pid>/comm = sleep>; echo sleeper-pid=$pid'` → outer exit 0, stdout `sleeper-pid=721148`, stderr holds only `run`, `capture` and `check leftover-red: 0` lines — no leftover line. After return: `pid 721148 gone (reaped by run-check, silently)`, no `sleep 600` anywhere.

Green after, leaf entry on the pre-commit identical tree: same command through `bun src/akrogon.ts run-check --name leftover-green` → outer exit 0, stdout `sleeper-pid=781136`, stderr:

```
run-check scope still held processes when the command exited: 781136 sleep; run-check stopped the scope
check leftover-green: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-leftover-green-1796668102817-781050.log
```

The line names the pid with `sleep` and sits right before the `check` line, which stays last; it says run-check stopped the scope, never that it killed the pid. After return: `pid 781136 gone when run-check returned`. Silence case: `bun src/akrogon.ts run-check --name leftover-true -- true` → exit 0, stderr holds only `run`/`capture`/`check leftover-true: 0`, no leftover line.

### Criterion 5 — reference text

docs/reference/config.md (reserved-names paragraph), docs/reference/checks.md (check-environment paragraph), docs/reference/commands.md (run-check row) and src/AREA.md (run-check sentence) hold the bus/stdin/leftover text per What item 3; for the reviewing seat to read. The docs-links check runs inside `akrogon verify`: the `test` check of run `2197b724-9ea6-4579-a91c-c8f72fa353d0` (head 3db0d436) is green and includes tests/docs-links.test.ts.

### Criterion 6 — lesson retirement

`grep -c "discards stdin" learnings/LESSONS.md` → 0. History file tail:

```
Report: https://github.com/Tamdoma/akrogon/issues/176

Applied 2026-12-07 by src/run-check.ts:325: run-check forwards regular-file and FIFO stdin; terminals and sockets stay on /dev/null
```

## Commands run, results and wall times

All product proof runs are seconds each (durations from timings.jsonl `check_end` rows, ms): red stdin runs 33/33/89/87, leftover-red 83, green stdin runs 29/34/90/100, c2 runs 28/30/32, leftover-green 88, leftover-true 35.

- `akrogon run-check --name implement-stdin-test -- sh -c '<setup> && bun test ./tests/run-check.test.ts -t "forwards FIFO and regular-file stdin"'` → exit 0, 1 pass / 0 fail ([log](check-implement-stdin-test-1796667846043-757668.log)); this is the planning-red case now green, no deliberate break needed (plan proof rule: red at planning for the real missing behaviour).
- `akrogon run-check --name implement-suite -- sh -c '<setup> && bun test ./tests/run-check.test.ts ./tests/verify.test.ts ./tests/leaf-stop.test.ts --timeout=120000'` → exit 0, 174 pass / 0 fail, 12.8 s ([log](check-implement-suite-1796668165815-783127.log)).
- `akrogon verify` on `9c4c958b` → red: `test` exit 1 in 131.6 s, one failure: `README, docs markdown and docs pictures hold no em dashes` — caused by this leaf's own commands.md edit (em dashes), not a pre-existing red. Repaired in `3db0d436`.
- `akrogon verify` on `3db0d436` → green: setup 0 (0.1 s), format 0 (3.5 s), typecheck 0 (3.1 s), test 0 (141.3 s), `verify leaf 3db0d4365f8308c57cc98217ead784c7dc16e053: green`. Minutes-sized wall time: the two verify passes, roughly 2.5 minutes each end to end (test leg ~2.2 minutes).

## Kept output

Proof runs here ran straight from the tool shell per the brief's lock (never wrapped in the installed `akrogon run-check`); their own run-check `check` lines and kept logs are quoted above with paths under this folder. The suite runs went through `akrogon run-check` with the `check <label>: <exit> <path>` lines cited above. Refresh fetches printed nothing of note; no fetch failure occurred.

## Known limitations and unverified criteria

- Green-after product runs and the implement-suite ran on the tree of commit `9c4c958b` before committing; the committed head `3db0d436` differs only in docs/reference/commands.md (em-dash repair), which no product proof input reads. The full `test` check re-ran green on the committed head inside the second verify.
- The initial pass did not exercise stop-run silence. B reproduced and repaired the missing live-run cancellation mark, then recorded the real stop command red before and green after in review-B.md.
- The `--rerun` and deadline-leg paths of `checkedRun` keep `'ignore'` stdin by default like verify's; only the run-check CLI resolves `'inherit'`.

## Recovered exact proof commands (F2, 2026-12-07)

Recovered from the original implement session `2026-12-07T18-02-48-108Z_01a251ac-2dac-70a1-ba1e-d9e7633fc048.jsonl`, tool-call arguments. These are historical commands, not replacements or fresh runs. They ran from the leaf worktree. Red uses installed revision `dab611876d6a42bc6f5aa31936a0086ea5eafead`. Green uses the product tree committed as `9c4c958b1d88263de9cfe3c2dc4128d491ef984b`; `3db0d436` changes only the docs row. Their exits and decisive output are in the criterion sections above. The original socket driver **file was written**; its stdin was never written or ended.

The historical leftover commands used host-wide `pgrep` to select a pid, and the historical green command also contains a pattern-based kill. Those operations are recorded verbatim to make the earlier proof reviewable. They are not run in repair. The final repair records a fresh leftover run using its own child pid and readiness handshake instead.

```sh
mkdir -p "${TMPDIR:-/tmp}/rc-red" && cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && akrogon run-check --name stdin-red-held-heredoc -- bash -s >"${TMPDIR:-/tmp}/rc-red/held-heredoc.out" 2>"${TMPDIR:-/tmp}/rc-red/held-heredoc.err" <<'EOF'
echo red-heredoc-held-line
exit 23
EOF
echo "exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/held-heredoc.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/held-heredoc.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && printf 'echo red-pipe-held-line\nexit 23\n' | akrogon run-check --name stdin-red-held-pipe -- bash -s >"${TMPDIR:-/tmp}/rc-red/held-pipe.out" 2>"${TMPDIR:-/tmp}/rc-red/held-pipe.err"; echo "exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/held-pipe.err"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && akrogon run-check --name stdin-red-nested-outer -- sh -c 'akrogon run-check --name stdin-red-nested-inner -- bash -s <<INNEREOF
echo red-heredoc-nested-line
exit 23
INNEREOF
echo inner-exit=$?
exit $?' >"${TMPDIR:-/tmp}/rc-red/nested-heredoc.out" 2>"${TMPDIR:-/tmp}/rc-red/nested-heredoc.err"; echo "outer-exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/nested-heredoc.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/nested-heredoc.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && akrogon run-check --name stdin-red-npipe-outer -- sh -c "printf 'echo red-pipe-nested-line\nexit 23\n' | akrogon run-check --name stdin-red-npipe-inner -- bash -s; echo inner-exit=\$?; exit \$?" >"${TMPDIR:-/tmp}/rc-red/nested-pipe.out" 2>"${TMPDIR:-/tmp}/rc-red/nested-pipe.err"; echo "outer-exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/nested-pipe.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/nested-pipe.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && akrogon run-check --name leftover-red -- sh -c 'setsid -f sleep 600; for i in 1 2 3 4 5 6 7 8 9 10; do pid=$(pgrep -f "^sleep 600$" | head -1); [ -n "$pid" ] && [ "$(cat /proc/$pid/comm 2>/dev/null)" = sleep ] && break; sleep 0.2; done; echo sleeper-pid=$pid' >"${TMPDIR:-/tmp}/rc-red/leftover.out" 2>"${TMPDIR:-/tmp}/rc-red/leftover.err"; echo "outer-exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/leftover.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/leftover.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && bun src/akrogon.ts run-check --name stdin-green-held-heredoc -- bash -s >"${TMPDIR:-/tmp}/rc-red/green-held-heredoc.out" 2>"${TMPDIR:-/tmp}/rc-red/green-held-heredoc.err" <<'EOF'
echo green-heredoc-held-line
exit 23
EOF
echo "exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/green-held-heredoc.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/green-held-heredoc.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && cat "/home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-stdin-green-held-heredoc-1796668000665-774162.log"; echo "=== pipe:"; printf 'echo green-pipe-held-line\nexit 23\n' | bun src/akrogon.ts run-check --name stdin-green-held-pipe -- bash -s >"${TMPDIR:-/tmp}/rc-red/green-held-pipe.out" 2>"${TMPDIR:-/tmp}/rc-red/green-held-pipe.err"; echo "exit=$?"; tail -1 "${TMPDIR:-/tmp}/rc-red/green-held-pipe.err"; cat "${TMPDIR:-/tmp}/rc-red/green-held-pipe.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && bun src/akrogon.ts run-check --name stdin-green-nest-outer -- sh -c 'bun src/akrogon.ts run-check --name stdin-green-nest-inner -- bash -s <<INNEREOF
echo green-heredoc-nested-line
exit 23
INNEREOF
echo inner-exit=$?
exit $?' >"${TMPDIR:-/tmp}/rc-red/green-nested-heredoc.out" 2>"${TMPDIR:-/tmp}/rc-red/green-nested-heredoc.err"; echo "outer-exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/green-nested-heredoc.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/green-nested-heredoc.out"
```

```sh
L=/home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-stdin-green-nest-inner-1796668018477-776327.log; echo "--- inner log:"; cat "$L"; cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && bun src/akrogon.ts run-check --name stdin-green-npipe-outer -- sh -c "printf 'echo green-pipe-nested-line\nexit 23\n' | bun src/akrogon.ts run-check --name stdin-green-npipe-inner -- bash -s; echo inner-exit=\$?; exit \$?" >"${TMPDIR:-/tmp}/rc-red/green-nested-pipe.out" 2>"${TMPDIR:-/tmp}/rc-red/green-nested-pipe.err"; echo "outer-exit=$?"; grep "^check" "${TMPDIR:-/tmp}/rc-red/green-nested-pipe.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/green-nested-pipe.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && echo "parent hands run-check: $(stat -L -c %F /proc/self/fd/0) ($(readlink /proc/self/fd/0))" | tee "${TMPDIR:-/tmp}/rc-red/c2-devnull.parent"; bun src/akrogon.ts run-check --name stdin-c2-devnull -- sh -c 'echo child-sees: $(stat -L -c %F /proc/self/fd/0) $(readlink /proc/self/fd/0); timeout 5 cat >/dev/null; echo cat=$?' >"${TMPDIR:-/tmp}/rc-red/c2-devnull.out" 2>"${TMPDIR:-/tmp}/rc-red/c2-devnull.err"; echo "exit=$?"; cat "${TMPDIR:-/tmp}/rc-red/c2-devnull.out"; grep "^check" "${TMPDIR:-/tmp}/rc-red/c2-devnull.err"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && script -qec 'echo parent-pty-hands: $(stat -L -c %F /proc/self/fd/0) $(readlink /proc/self/fd/0); bun src/akrogon.ts run-check --name stdin-c2-pty -- sh -c '"'"'echo child-sees: $(stat -L -c %F /proc/self/fd/0) $(readlink /proc/self/fd/0); timeout 5 cat >/dev/null; echo cat=$?'"'"'' /dev/null >"${TMPDIR:-/tmp}/rc-red/c2-pty.out" 2>"${TMPDIR:-/tmp}/rc-red/c2-pty.err"; echo "script-exit=$?"; cat "${TMPDIR:-/tmp}/rc-red/c2-pty.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && cat > "${TMPDIR:-/tmp}/rc-red/c2-socket-driver.ts" <<'EOF'
const child = Bun.spawn(
  [
    'sh', '-c',
    'echo parent-socket-hands: $(stat -L -c %F /proc/self/fd/0); exec bun src/akrogon.ts run-check --name stdin-c2-socket -- sh -c \'echo child-sees: $(stat -L -c %F /proc/self/fd/0) $(readlink /proc/self/fd/0); timeout 5 cat >/dev/null; echo cat=$?\'',
  ],
  { cwd: process.cwd(), stdin: 'pipe', stdout: 'inherit', stderr: 'inherit' },
);
// stdin left open and idle: never written, never ended.
const code = await child.exited;
console.log('run-check-exit=' + code);
EOF
bun "${TMPDIR:-/tmp}/rc-red/c2-socket-driver.ts" >"${TMPDIR:-/tmp}/rc-red/c2-socket.out" 2>"${TMPDIR:-/tmp}/rc-red/c2-socket.err"; echo "driver-exit=$?"; cat "${TMPDIR:-/tmp}/rc-red/c2-socket.out"
```

```sh
cd /home/ivan/.akrogon/worktrees/akrogon/run-check-stdin-and-leftovers && pgrep -f "^sleep 600$" | xargs -r kill 2>/dev/null; bun src/akrogon.ts run-check --name leftover-green -- sh -c 'setsid -f sleep 600; pid=""; for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do pid=$(pgrep -f "^sleep 600$" | head -1); [ -n "$pid" ] && [ "$(cat /proc/$pid/comm 2>/dev/null)" = sleep ] && break; sleep 0.2; done; echo sleeper-pid=$pid' >"${TMPDIR:-/tmp}/rc-red/c4-leftover.out" 2>"${TMPDIR:-/tmp}/rc-red/c4-leftover.err"; echo "outer-exit=$?"; echo "--- stderr:"; cat "${TMPDIR:-/tmp}/rc-red/c4-leftover.err"; echo "--- stdout:"; cat "${TMPDIR:-/tmp}/rc-red/c4-leftover.out"
```

## Final product proof replay (B, 2026-12-07)

Revision: `bd926dede593e7bc826daec40533b35c84262137`. Commit `bd926ded` repairs F1 by marking a selected live run before stopping it under the existing admission locks. The run-check stdin implementation, scope reader and reporting order are unchanged. The shared admission input changed, so criteria 1, 2 and 4 were replayed on this committed revision. Each product invocation below starts directly from the tool shell, with no installed outer run-check.

The commands below are the exact current replay, separate from the recovered historical record. The shell checks return non-zero on a wrong exit, including a timed-out cat; the idle socket's stdin stays open without a write or end call. `$repair_scratch` is a fresh directory made by `mktemp -d "$TMPDIR/repair-stdin-XXXXXX"`, removed after the recordings were copied here.

`stdin-current.sh`:

```sh
flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c 'bun install --frozen-lockfile --backend=copyfile' || exit $?
git rev-parse HEAD
bun src/akrogon.ts run-check --name repair-heredoc -- bash -s <<'EOF'
echo repair-heredoc-line
exit 23
EOF
code=$?
printf 'held-heredoc-exit=%s\n' "$code"
test "$code" -eq 23 || exit 1
printf 'echo repair-pipe-line\nexit 23\n' | bun src/akrogon.ts run-check --name repair-pipe -- bash -s
code=$?
printf 'held-pipe-exit=%s\n' "$code"
test "$code" -eq 23 || exit 1
bun src/akrogon.ts run-check --name repair-nested-heredoc-outer -- sh -c 'bun src/akrogon.ts run-check --name repair-nested-heredoc-inner -- bash -s <<"EOF"
echo repair-nested-heredoc-line
exit 23
EOF
code=$?
printf "inner-exit=%s\n" "$code"
exit "$code"'
code=$?
printf 'nested-heredoc-exit=%s\n' "$code"
test "$code" -eq 23 || exit 1
bun src/akrogon.ts run-check --name repair-nested-pipe-outer -- sh -c 'printf "echo repair-nested-pipe-line\nexit 23\n" | bun src/akrogon.ts run-check --name repair-nested-pipe-inner -- bash -s; code=$?; printf "inner-exit=%s\n" "$code"; exit "$code"'
code=$?
printf 'nested-pipe-exit=%s\n' "$code"
test "$code" -eq 23 || exit 1
printf 'parent-fd='
stat -L -c %F /proc/self/fd/0
bun src/akrogon.ts run-check --name repair-devnull -- sh -c 'timeout 5 cat >/dev/null; code=$?; printf "cat=%s\n" "$code"; exit "$code"' </dev/null || exit $?
script -qec 'printf "parent-pty-fd="; stat -L -c %F /proc/self/fd/0; exec bun src/akrogon.ts run-check --name repair-pty -- sh -c '\''timeout 5 cat >/dev/null; code=$?; printf "cat=%s\n" "$code"; exit "$code"'\''' /dev/null || exit $?
```

Launch: `bash "$repair_scratch/stdin-current.sh"`.

`socket-current.ts`:

```typescript
const command: string = `printf "parent-socket-fd="; stat -L -c %F /proc/self/fd/0; exec bun src/akrogon.ts run-check --name repair-socket -- sh -c 'timeout 5 cat >/dev/null; code=$?; printf "cat=%s\\n" "$code"; exit "$code"'`;
const child: Bun.Subprocess = Bun.spawn(['sh', '-c', command], {
  cwd: process.cwd(), stdin: 'pipe', stdout: 'inherit', stderr: 'inherit',
});
const code: number = await child.exited;
console.log(`socket-driver-exit=${code}`);
process.exit(code);
```

Launch: `bun "$repair_scratch/socket-current.ts"`.

`leftover-current.py`:

```python
import os
import subprocess
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory(prefix='leftover-exec-', dir=os.environ['TMPDIR']) as folder:
    fifo = str(Path(folder) / 'exec-ready')
    os.mkfifo(fifo)
    child = '''import os,sys
fd=os.open(sys.argv[1], os.O_WRONLY)
os.write(fd, str(os.getpid()).encode())
os.execvp('sleep', ['sleep', '600'])
'''
    command = '''import subprocess,sys
from pathlib import Path
subprocess.run(['setsid', '-f', 'python', '-c', sys.argv[2], sys.argv[1]], check=True)
with open(sys.argv[1]) as ready:
    pid=int(ready.read())
comm=Path(f'/proc/{pid}/comm').read_text().strip()
assert comm == 'sleep', comm
print(f'sleeper-pid={pid} comm={comm}')
'''
    argv = ['bun', 'src/akrogon.ts', 'run-check', '--name', 'repair-leftover', '--', 'python', '-c', command, fifo, child]
    result = subprocess.run(argv, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=30)
    print(result.stdout + result.stderr, end='')
    assert result.returncode == 0, result.returncode
    pid = int(result.stdout.split()[0].split('=')[1])
    assert f'{pid} sleep' in result.stderr
    assert 'run-check scope still held processes when the command exited:' in result.stderr
    assert not Path(f'/proc/{pid}').exists(), pid
    print(f'pid={pid} absent-after-return=true exit={result.returncode}')
    result = subprocess.run(['bun', 'src/akrogon.ts', 'run-check', '--name', 'repair-true', '--', 'true'], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=30)
    print(result.stdout + result.stderr, end='')
    assert result.returncode == 0, result.returncode
    assert 'run-check scope still held processes when the command exited:' not in result.stderr
```

Launch: `python "$repair_scratch/leftover-current.py"`.

The leftover command uses `setsid -f` and a private FIFO. The detached child's FIFO fd is non-inheritable and closes at exec. The parent reads its pid to EOF, then reads that exact pid's `/proc/<pid>/comm` as `sleep` before the command exits. The driver checks that same pid is absent afterward. It never searches or kills by process pattern.

Observed current results:

- Held heredoc: `repair-heredoc-line`, command/check exit 23. Held pipe: `repair-pipe-line`, command/check exit 23.
- Nested heredoc: `repair-nested-heredoc-line`, inner exit 23, inner and outer checks exit 23. Nested pipe: `repair-nested-pipe-line`, inner exit 23, inner and outer checks exit 23. The inner/held logs contain the script line.
- `/dev/null`: `parent-fd=character special file`, `cat=0`, check exit 0. PTY via `script`: `parent-pty-fd=character special file`, `cat=0`, check exit 0. Idle socket: `parent-socket-fd=socket`, `cat=0`, check exit 0, `socket-driver-exit=0`.
- Precise leftover proof: pid 2226163 had `comm=sleep` before exit, diagnostic named `2226163 sleep`, command/check exit 0, and `/proc/2226163` was absent after return. `true` exited 0 without a diagnostic.

The new precise leftover recording was checked with one deliberate break: `src/run-check.ts`'s sample was temporarily forced to `populated = false`. The same driver failed its pid-in-diagnostic assertion, exit 1, on `check-repair-leftover-1796669560883-2370912.log` (command exit 0, pid 2371047, no diagnostic). The break was removed immediately. The same driver then passed, exit 0, with:

```text
sleeper-pid=2372728 comm=sleep
run-check scope still held processes when the command exited: 2372728 sleep; run-check stopped the scope
check repair-leftover: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-leftover-1796669564756-2372660.log
pid=2372728 absent-after-return=true exit=0
check repair-true: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-true-1796669564865-2372740.log
```

Both broken and restored payloads were reaped. The worktree was clean after restoration. No proof case was removed, skipped or weakened.

Current check-line records, with the path rooted at this report's folder:

```text
check repair-format: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-format-1796669454247-2006399.log
check repair-heredoc: 23 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-heredoc-1796669489347-2111416.log
check repair-pipe: 23 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-pipe-1796669489466-2112048.log
check repair-nested-heredoc-inner: 23 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-nested-heredoc-inner-1796669489653-2113249.log
check repair-nested-heredoc-outer: 23 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-nested-heredoc-outer-1796669489669-2112692.log
check repair-nested-pipe-inner: 23 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-nested-pipe-inner-1796669489842-2114241.log
check repair-nested-pipe-outer: 23 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-nested-pipe-outer-1796669489860-2113720.log
check repair-devnull: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-devnull-1796669489988-2114770.log
check repair-pty: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-pty-1796669490106-2115438.log
check repair-socket: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-socket-1796669518928-2223800.log
check repair-leftover: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-leftover-1796669519113-2225174.log
check repair-true: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-true-1796669519264-2226399.log
check repair-leftover: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-leftover-1796669560883-2370912.log
check repair-leftover: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-leftover-1796669564756-2372660.log
check repair-true: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-repair-true-1796669564865-2372740.log
```

All current payload logs were read back with `akrogon log`; wrapper-only diagnostics correctly do not appear in the kept payload bytes. Initial docs/lesson readings remain valid: the repair changes neither their inputs nor their text.

### Final verification

`akrogon verify` ran on committed head `bd926dede593e7bc826daec40533b35c84262137` through the named hc terminal `stdin-repair-verify`. Its exit was 0. Receipt: `5417f3a9-948a-4859-a2a9-21e3ce4a7051`, leaf scope, 2026-12-07T18:50:59.946Z through 18:53:33.358Z. Setup, format, typecheck and test all exited 0. No merge_checks command was run.

```text
verify format: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-format-1796669463987-2007035.log
verify typecheck: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-typecheck-1796669467219-2007035.log
verify test: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-truth/run-check-stdin-and-leftovers/implementation/check-test-1796669613353-2007035.log
verify leaf bd926dede593e7bc826daec40533b35c84262137: green
```

Full-suite result: 1684 pass, 0 fail, Ran 1684 tests across 114 files. [134.26s], 255 pass, 0 fail, Ran 255 tests across 1 file. [11.83s]. The changed-file repeat stage ran the planned five repetitions. Logs were read back with `akrogon log`; no missing or filtered planned stage.

No unresolved finding, operator action, handed-off item or Nit. All temporary repair drivers were copied into the pass artifacts, verified present there and removed from the fresh scratch directory. The worktree is clean and the only repair commit is `bd926ded`. Final pair count is 1.
