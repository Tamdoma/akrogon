# Record compatibility

## Question

1. New keys on verify rows (#188) make every older akrogon release throw on the whole `issues/verify-runs.jsonl`, because `verifyRunSchema` and `commandRowSchema` are `z.strictObject` (src/verify.ts) and the land path reads the ledger. Accept and document the cliff, loosen the reader so future additions are safe, or keep the new numbers in a separate ledger?

### Carries

- seed-decision-188.md `## Taken`: "Verify rows record per-script wall time and counts ..." (lock).
- docs/reference/files.md `## Repo records` already documents the cliff for `failures`, `patch_id`, `timeouts`, `durations`, `attempt`.

## Findings

- Strict verify reader, whole-file parse, land path reader (A,B,C,D: map-*.md). `attemptRecordSchema` is plain `z.object`, so new attempt keys already strip on old readers (B,C). `src/timing.ts` `readTimings` skips newer lines (C).
- A separate ledger contradicts the #188 lock, which says verify rows record the numbers (C rebuttal, seed-decision-188.md). B holds no lean (B rebuttal B5).
- Loosening protects every rollback to a release that has the loose reader, never a rollback to today's release (C).

## Taken
A's pick under semi-autopilot, 2026-12-05: 1a. The release that adds verify-row fields also makes `readVerifyRuns` read unknown keys without refusing (non-strict read), while every write stays fully typed. A rollback to a release with the loose reader stays safe; a rollback to today's release breaks once, stated in docs/reference/files.md `## Repo records`. Reason: removing over adding; removes the cliff class. Rejected: 1b strict and documented (repeats every field), 1c separate ledger (contradicts seed-decision-188). Dissent: none (B no lean).

Correction (A, 2026-12-05, after the focused check by B C1–C3, C, D F1): the reader keeps unknown keys, never strips them: every object level of the verify row (`verifyRunSchema`, `slow`, `commandRowSchema`, its `rerun`, `durations` items) reads with a key-preserving loose schema, and `runOnce`'s whole-ledger rewrite writes unknown keys back unchanged. Done when: a pass completed by this release over a ledger row holding an unknown key at the run, command and rerun level leaves those keys byte-equal. The docs line says new keys only: a new enum value or changed type still fails an older reader.
