# Intake: codex-worktree-guard

## Scope

Tamdoma/akrogon#207: worktree cleanup must not remove a worktree a live hardened codex process works in. Destination repo akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#207
- Operator: door t57w, 2026-12-12T18:04:25Z

## Source: Tamdoma/akrogon#207

# Worktree cleanup cannot see a live codex process inside a worktree: codex-cli 0.177.1 refuses same-user /proc cwd and fd reads, which procTargets skips

Source: Tamdoma/akrogon#207
URL: https://github.com/Tamdoma/akrogon/issues/207

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

On 2026-12-12, codex-cli 0.177.1 processes on the operator's host (pids 2853866 and 4049486, same user, uid 1000) refuse same-user reads of `/proc/<pid>/cwd` (`readlink: Permission denied`) and `/proc/<pid>/fd` (`ls: Permission denied`). codex sets itself non-dumpable.

`src/reconcile.ts` `procTargets` builds the pid-to-paths map from exactly those two reads (cwd and each fd link) through `readProc`, which treats EACCES/EPERM as "nothing here". A codex process whose cwd or open files sit inside a worktree therefore contributes no targets, so `processesInside` and the cleanup pass's `targets()` (the merged-worktree removal guard) cannot see it.

Not observed: a worktree actually removed under a live codex process.

## Location

akrogon: `src/reconcile.ts` `procTargets`, `pidsInside`, `processesInside`, and the cleanup pass's `targets()` used before worktree removal.

## Reproduction

1. Run codex-cli 0.177.1 with its cwd inside a leaf worktree, outside the leaf's own tab.
2. `readlink /proc/<codex pid>/cwd` and `ls /proc/<codex pid>/fd` as the same user: permission denied.
3. `procTargets()` returns an empty target list for that pid.

Frequency: every codex-cli 0.177.1 process on this host.

## Expected behavior

Not provided.

## Urgency

A worktree may be removed while a codex process still works inside it, when no hc pane check covers that process (pane checks cover seats in the leaf's tab). Workaround: none known.

## Suspected cause

Supported hypothesis (agent): the removal guard identifies processes inside a path only through ptrace-gated `/proc` files (`cwd`, `fd`), and a non-dumpable process hides both from the same user; `readProc` skips the refusal silently.
Files read: `src/reconcile.ts` (`procTargets`, `processesInside`, cleanup `targets()`), `src/scope.ts` (`readProc`).
Not inspected: whether hc's pane cwd covers every case where a codex process works inside a worktree.
Related reports: Tamdoma/akrogon#205 (same codex hardening, transcript lookup; its chart fixes transcript lookup only), Tamdoma/akrogon#203 (closed, phase log EACCES). Searched Tamdoma/akrogon, all states: "procTargets worktree", "non-dumpable reconcile", and the account's reports since 2026-12-10.

## Source: operator door t57w 2026-12-12T18:04:25Z

1a

(Answer to the door's question: "1a (recommended): chart #207 on Full autopilot with the current B and C consultants, then run `akrogon next` after handoff, the same way as the other three.")

## Agent findings

- none yet
