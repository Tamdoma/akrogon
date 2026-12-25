# Brief: setup-failure-drop

## What

In `dispatchLeaf` (src/next.ts), slot D is dropped with `seat D worktree setup failed` only when the worktree's setup step failed. Any other error of `allocate` in a `harden` visit is printed and handled as in every other phase, and D is left alone. When that error hits the pass that starts D, the start note is taken back, so a later dispatch starts D.

## Why

Today every error of `allocate` during a `harden` visit counts as a failed setup (Tamdoma/akrogon#229). One failed hc read while D works ends D's terminal, resets the branch to the entry head and deletes D's uncommitted files, with a reason that names the wrong cause and exit code 0. The same happens when the registered checkout stops ignoring `.env` while D works. The issue then lands without its only hardening visit.

Reproduced at charting on cf1a567c with the real `akrogon next` in a temporary repo.

## Done-criteria

1. D is at work with a commit and an untracked file, and the seat read inside `allocate` fails once. `akrogon next` prints that error and exits nonzero. D's terminal, its commit and its file are still there, and the leaf is still in `harden` with no drop recorded. The next pass exits 0 and sends D no second prompt.
2. The same holds when the pass is refused in the `.env` step, for example because the registered checkout no longer ignores `.env`, and that check works again on the next pass.
3. The seat read inside `allocate` fails once on the dispatch that would start D. The error is printed and D is not dropped. A later dispatch, at the latest the next pass, starts D, and D gets its prompt once. This holds for a leaf already in `harden`, where the failing pass exits nonzero, and for a leaf that enters `harden` in the same command, where the exit code stays that of a follow-up dispatch.
4. A setup command that writes a file and then fails drops D once with the reason `seat D worktree setup failed: <message>`, on the pass that starts D and on a later pass where setup is newly due and D is idle with a commit. Afterwards branch and worktree are at the entry head, the file is gone and the leaf is in `merge`.
5. Outside `harden` a failed setup is reported as today, by `akrogon next` and by `akrogon seat <slug> <slot>`, which prints one error record.
