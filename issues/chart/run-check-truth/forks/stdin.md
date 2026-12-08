# Stdin: what run-check does with a script fed on stdin (#176)

## Question

Today `akrogon run-check` throws away whatever is fed to the command on stdin. A script sent to `bash -s` through a here-document never runs, and the check still says "0" with an empty log. This round settles what run-check does instead, because the fix decides whether some callers could hang.

### 1 · When a seat feeds a script to a command through run-check, should run-check pass it on, refuse it, or keep dropping it?

stdin is the input a command reads when it is not given a file. run-check gives every command an empty one (src/run-check.ts:129, `stdin: 'ignore'`), so `bash -s <<'EOF' ... EOF` runs nothing and exits 0 (reproduced 2026-12-06, 0-byte log). Seat shells differ: claude and pi give their commands an empty input (`/dev/null`), agy gives a terminal (C, measured), codex is not observed.

Research: better-than-training · src/run-check.ts:117-137, git log (2021aeb6, 2026-10-10, no stated reason), free probes by A, B, C, D on 2026-12-06 · the ignore was boilerplate, and `flock` plus `systemd-run --scope` carry stdin through unchanged · it showed that passing a terminal on would make a reading command wait for typing, which shaped 1a.

- **1a (recommended)** run-check passes its stdin on only when it is a file or a pipe (here-document, here-string, shell pipe, `< file`); a terminal, an empty input or a socket still gives the command an empty input; only the `run-check` command does this, verify and land keep the empty input. The script runs, nothing waits on a terminal. Cost: a caller whose stdin is a pipe that never closes would make a reading command wait (codex unobserved, so each seat records its own stdin type before the leaf edits anything).
- **1b** refuse before running when stdin is anything but a terminal or empty. Loud, never hangs. Cost: a harness that hands an already-closed pipe turns every run red, and shell read loops go red even when the command reads nothing.
- **1c** pass stdin on always. Cost: on agy's terminal a reading command waits for typing (breaks the no-human-wait rule).
- **1d** keep dropping it and add text. Cost: the false green stays; signpost 3a puts #176 in code.

```
1a: heredoc/pipe/file -> command reads it -> real exit
    terminal/empty/socket -> empty input (as today)
1b: heredoc/pipe/file -> refused, exit 1, fix named
1c: anything -> command reads it (terminal waits)
```

How to choose: 1a fixes the bug and keeps today's behaviour everywhere else; 1b only if a harness turns out to hold an open pipe.

Pitfalls avoided: a hang on a terminal (removed by passing only files and pipes); parallel verify members sharing one input (removed by limiting the change to the run-check command); an unknown codex stdin (removed by a done-criterion: each seat records its own stdin type first and a waiting pipe ends the pass `failed` so the door reopens this fork); a socket-fed script (Node and `Bun.spawn` with `stdin: 'pipe'`) stays empty and the reference text says so.

Reply `1a`, or a free-text answer.

Challenge check
B first picked 1b and withdrew it after the rebuttal; D asked that terminals and configured verify stay closed (met by 1a). B, C, D asked that the socket limit be named and that proofs run the leaf's own `bun src/akrogon.ts run-check`, not the installed release (taken into the final shape).

### Carries

- Locks: signposts forks/signposts.md `## Taken` (3a, 5a, 6a, 7a); consolidation issues/chart/lean-proofs/forks/consolidation.md row #176 and `### P2` item 4.

## Findings

- Map: slots/map-A.md, map-B.md, map-C.md, map-D.md (blind; the map brief posed this fork), merged slots/map-merged.md `## F1`, rebuttals slots/map-rebuttal-B/C/D.md, check slots/final-check-B/C/D.md, re-check slots/final-recheck-B/C/D.md. Final shape slots/final-shape.md items 1-3.
- Fd types observed 2026-12-06: claude tool shell `/dev/null` (A, B), pi `/dev/null` (D), agy PTY (C), verify service `/dev/null` (C), here-document FIFO or regular file (>64 KiB), empty here-document `/dev/null` (C), Node spawn default and `Bun.spawn` `stdin:'pipe'` socket, `Bun.spawn` default `/dev/null` (B, C, D).
- Re-observed 2026-12-07 on main 63576bc9 (B, slots/leaf-review-2-B.md R2): a pipe and a here-document through `flock -s` and `systemd-run --user --scope` in runUnitArgv's argv shape reach the command as a FIFO with their bytes, exit 0.

## Taken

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
