# Brief: codex-lock-transcript

## What

Make `transcriptFor` in `src/transcript.ts` name a hardened codex seat's current rollout again, and stop an older `akrogon.transcript` label from answering for any seat whose `/proc` reads are refused.

How `proc` reads a process:

- It reads cmdline, environ and fd separately. EACCES or EPERM on a live pid counts as refused; ENOENT or ESRCH counts as gone.
- For a refused pid, only the lock route runs, since the claude, readable-fd, agy and pi routes need environ or fd.

The new lock route:

- It reads the `/proc/locks` FLOCK holder lines of the seat pid. Blocked waiters (`->`) are skipped.
- It matches each inode against the files in `<codex home>/thread-writer-locks/`. A missing folder means no candidate.
- It takes the file name as the thread id, and finds the one rollout `<codex home>/sessions/**/rollout-*-<thread-id>.jsonl` whose `session_meta` `payload.id` equals that id.
- Codex home is akrogon's own `CODEX_HOME`, else `$HOME/.codex`.

When a route finds more than one distinct candidate, it gives null. That also applies to readable fd rollouts, which today take the newest.

Every caller (`logMove`, `next.ts` rows, the door's `scripts/transcript.ts`, `door-reset.ts`, watch, chart-usage) then gets the codex path with no change of its own.

## Why

Tamdoma/akrogon#205. codex-cli 0.177.1 makes itself non-dumpable, so its `/proc/<pid>/environ` and `fd` are refused to the same user. `proc` reads all three in one `readProc` call, so the refusal drops the whole pid. `fromProcess` then returns null, and `transcriptFor` falls back to the terminal label, which for a codex seat can only name an older file. Since the 0.177.1 install (2026-12-11 19:50Z), codex log rows, timing rows, seats.yaml entries and usage records name no codex transcript, and the paid kinds and seat-reset runs fail at codex.

## Done-criteria

The stand-in seat in criteria 1 to 3 is an hc terminal running a process that calls `prctl(PR_SET_DUMPABLE, 0)`. Its own `/proc/<pid>/fd` and `environ` reads are refused, and the run shows the refusal before the lookup. It takes `flock` on files under a codex home the run points akrogon at through `CODEX_HOME`. A valid rollout means a file `<home>/sessions/<y>/<m>/<d>/rollout-<ts>-<id>.jsonl` whose first record is `session_meta` with `payload.id` `<id>`.

1. A refused stand-in holds one lock `<home>/thread-writer-locks/<id>.lock`, and a valid rollout exists for `<id>`. `transcriptFor` names that rollout. On the unchanged tree it names no rollout.
2. The same stand-in, while no rollout for `<id>` exists, with its terminal carrying an existing older `akrogon.transcript` label. `transcriptFor` returns null. On the unchanged tree it returns the label.
3. Each of these returns null, and each has a valid rollout present for every id involved:
   - (a) The refused stand-in holds two thread locks.
   - (b) Its one lock's rollout file name carries `<id>`, but its `payload.id` differs.
   - (c) Another process holds the lock, and the refused stand-in is blocked requesting it. The run shows the stand-in's `->` line in `/proc/locks` before the lookup.
   - (d) A readable process has two distinct open rollouts. The unchanged tree returns the newer one here.
4. Two seat pids: a refused pid that names nothing, and a readable pid that names its transcript. The readable pid's path is returned, whatever their order. A seat whose process has exited still returns its existing label, as today. Both may be proven at the function that combines the seat's pids, using two real processes.
5. With a real codex-cli 0.177.1 seat, the paid kinds tier (`tests/e2e/kinds.e2e.ts`) and seat-reset tier (`tests/e2e/seat-reset.e2e.ts`) pass. Both tiers share one hc engine session, `akr-e2e-engine`, and one tier `config.yaml`, so they run one after the other. The run asserts the lock route reached each codex path:
   - Before each codex lookup, the run shows the seat's fd refused and the terminal's `akrogon.transcript` label absent or naming a different file.
   - The returned file name carries the thread id that the run reads itself from the seat pid's `/proc/locks` holder line.
   - In seat-reset, this holds for both the planning seat and the implement seat. The prompt timing row written when the implement prompt is delivered names the implement seat's rollout.

   No codex account home is selected during the run (`omarchy-agent-account-home codex` prints nothing). If a kind other than codex fails for a cause outside this leaf, the builder files it with `/seed-issue`, names the report, and criterion 5 is judged on the codex records alone. The one exception is the agy expectation this leaf corrects, below.
