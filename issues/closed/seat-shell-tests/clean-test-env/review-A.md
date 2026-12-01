# Review A: clean-test-env

Slot A, check.review, 2026-11-28. Base `67ceaf29c0a767a46a74779ab6a2c958fb2f3ea0`, reviewed head `6e53f2cd6085568f53e57b50821270b675b21e85` (three commits: test commit `60bbd49d`, product `ee3aaa1e`, learnings retirement `6e53f2cd`).

## Evidence read

- Full diff `67ceaf29...HEAD` (9 files, +155/−20), plan.md, design.md, brief.md, implementation/report.md, the kept run-check logs for crit1–crit4, and the green verify line (`verify leaf 6e53f2cd6085568f53e57b50821270b675b21e85: green`).
- AREA.md path listing: every path named in the changed `tests/AREA.md` exists from the repository root (57/57 listed paths ok).
- Doc pages opened from the changed behavior: `docs/reference/checks.md` — its environment paragraph never claimed an unfiltered PATH, so the widened drop needs no doc change; `src/AREA.md`'s tool-cgroup line stays accurate ("the wrapper execing the resolved real bash"). No documented behavior contradicts the diff.

## Judgment against the criteria

- Criterion 1: the proof case exercises both wiring shapes through a real child `bun test` at the real boundary; red on base at planning, green on head (`check crit1: 0`). The assertions pin the effect (exit 0, `1 pass`, no `(fail`, filter matched) without coupling to wording that runs literally. The design-locked cgroup exclusion is honored: the proof runs inside `checks`, which is exactly where the brief places it.
- Criterion 2: three shapes covered, each rendering through a `bun` child with a fully controlled PATH — correct harness, since `realBash` reads `process.env` and `[test]` preload never applies outside `bun test` (verified in the plan). The structural assertion plus the execution assertion (`wrapper-ok`) together pin "a real bash outside any tool-entry folder" better than the predicate itself could.
- Criterion 3: the existing run-check test is unchanged and green (`check crit3: 0`); the signature change is behavior-preserving for its entries.
- Criterion 4: the retired lesson's mechanism — seat wrappers propagating into test/check environments — is stopped on every reachable path: `run-check` filters by name (now for any home), the preload strips every `bun test` invocation, and `realBash` can no longer render a wrapper onto itself or a foreign home's wrapper. That is a running mechanical guard per the lesson rule's Retire clause; the `Applied` line is present and names both stops with real `path:line` citations (verified: `tests/isolation.ts:85` is the strip's `setEnv(`, `src/tool-cgroup.ts:91` is the predicate). `src/lessons.ts` scans `+Applied` lines in the diff, so resurrection is diff-visible.
- Criterion 5: verify green on the reviewed head, run while this very seat carries the live `BASH_ENV` wiring that produced akrogon#165 — the end-to-end form of the proof.

## Additional checks

- The preload's strip order: it runs at preload top level before any test module evaluation; the early `chmod` sweep above it resolves a non-bash binary that no tool-entry folder contains, so ordering is safe.
- Consumers of the changed state per the design: tests building child envs from `process.env.PATH` now start stripped — the intent; nothing in the suite unsets PATH or needs a tool-entry folder on it (grep confirms).
- Trailer rule: all three commits carry the required `Test-Change:` citations for the modified `tests/` paths.
- No commit on the branch touches `issues/`; the report records base, head, commands, results and wall times.

## Findings

### Fix

None.

### Nit

- **N1 — the preload converts an unset PATH into an empty one.** `(process.env.PATH ?? '')` re-set unconditionally turns "unset" (default search path at spawn time) into "empty" (cwd-only resolution), where `run-check`'s filter only rewrites PATH when defined. Concern: a `bun test` launched from a fully minimal environment (`env -i`, a stripped systemd unit) loses the default search path it would have had from a clean shell — the exact property the leaf protects. Deferred because no test or launch path in the suite ever runs without PATH, so there is no consequence today, and the divergence is one line. Promoting evidence: any suite or consumer launch environment with PATH unset where a spawned binary fails to resolve, or a future test that exercises minimal environments.

## Verification evidence

No rerun needed: no code change since A's proofs, no missing evidence, no specific concern requiring one. The crit1/crit2/crit3/crit4 logs were read; the verify receipt exists.

## Verdict

`nits` — one nit, no fixes. Requesting merge.

Operator actions: none.
