# Intake: codex-transcript

## Scope

Tamdoma/akrogon#205: codex seats name their transcript again. Destination repo akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#205
- Operator: door t57w, 2026-12-12 2026-12-12T16:13:51Z

## Source: Tamdoma/akrogon#205

# codex seats name no transcript since codex-cli 0.177.1: codex makes itself non-dumpable, so the open-rollout lookup through /proc fd can no longer find its session

Source: Tamdoma/akrogon#205
URL: https://github.com/Tamdoma/akrogon/issues/205

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

On 2026-12-12 the running codex-cli 0.177.1 processes on the operator's host (pids 2853866 and 4049486, same user, uid 1000) have `/proc/<pid>/environ` and `/proc/<pid>/fd` owned by root and unreadable. `/proc/<pid>/cmdline` and `stat` stay readable. A same-user Python or Bun process that calls `prctl(PR_SET_DUMPABLE, 0)` shows the same split (charting probes kept in `issues/chart/phase-log-eacces/direct/`).

Akrogon finds a codex seat's transcript only as the newest open `rollout-*.jsonl` among the process's fd links. With fd refused, no codex seat names a transcript.

## Location

- `src/transcript.ts`: `rollouts`, `fromProcess` (codex: the newest open rollout), `proc`
- `tests/e2e/kinds.e2e.ts`: the codex kind expects a rollout path under `~/.codex/sessions`
- `tests/e2e/seat-reset.e2e.ts`: expects a codex path

## Reproduction

1. Start a codex-cli 0.177.1 seat in an hc terminal.
2. `ls /proc/<codex pid>/fd` as the same user: permission denied.
3. `transcriptFor` for that seat throws EACCES today. After the Tamdoma/akrogon#203 leaf `unreadable-seat-keeps-rows` lands, it returns null (or an older terminal label).

Frequency: every codex-cli 0.177.1 seat on this host.

## Expected behavior

A codex seat's log rows, timing rows, chart `seats.yaml` entries and usage records name its transcript, as before the codex update. The e2e kinds and seat-reset tiers pass for codex.

## Urgency

After #203's fix, every codex seat records `session: null`. Usage records and chart-usage show codex seats as unmeasured, `mine-issues` gets no codex transcripts, and watch shows `-` for codex seats. The next paid kinds e2e run aborts at codex, which is the second kind in its loop, before reaching pi and agy. Workaround: none known.

## Suspected cause

Supported hypothesis: codex-cli 0.177.1 runs `prctl(PR_SET_DUMPABLE, 0)` at startup (`codex-rs/process-hardening/src/lib.rs`, `pre_main_hardening_linux`, read 2026-12-12; the CLI call site not read). For a non-dumpable process, proc(5) makes environ and fd reads subject to a ptrace access check that the same user fails. Akrogon's `/proc` fd route is the only codex transcript source, so it ends.

Whose view: agent (chart door slot A and consultants, while charting Tamdoma/akrogon#203).

Files read: `src/transcript.ts` in the akrogon workspace at 93d774e1. tests/e2e kinds and seat-reset expectations as cited by consultants, not opened by this filer.

Not inspected or would disprove: whether codex exports a thread or session id (for example `CODEX_THREAD_ID`) to commands it runs, which would let a seat publish its own transcript label the way pi does through `skills/chart-issues/scripts/transcript.ts`; whether codex versions before 0.177.1 already set the flag; codex's own docs for a session-file handle.

Related reports: Tamdoma/akrogon#203 (open: the same hardening loses log rows; its chart decision 4a sends codex transcript discovery and the e2e codex expectations here). Searched Tamdoma/akrogon, all states: "codex transcript rollout" (limit 8, none), own reports since 2026-12-10 (limit 20).

## Source: operator door t57w 2026-12-12T16:13:51Z

are these serious? Chart them out on full autopilot with existing consultants and run akrogon next after each chart. w-akrogon watcher is live. Also, you can delete the two-week check, I've already figured that this is the better mode to work with, and am not going back. Also, do the cleanup of all the redundant leftovers based on that.

## Agent findings

- none yet
