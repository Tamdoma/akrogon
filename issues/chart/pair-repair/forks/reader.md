# Reader form

## Question

Q1. If the replay calls for a reader, what reads B's pair repair and where does it run?

### Carries

Taken only after `forks/replay.md`; build only the branch the replay picks (A,B,C,D).

## Findings

- One fresh read-only session inside the repair visit, fixed brief, verdict bound to the committed head and each pair (B, D). A new check.repair -> check.review edge with a fresh A auditing (C); B: A's blind review added a fix on 3 of 165 framework leaves; C: an in-visit reader is unenforced and same-model.

## Taken

Not needed, 2026-12-07: the replay (forks/replay.md `## Charting proofs`) read under the operator's Q2 2a gives no reader (B 19 of 20 >= A 19 of 20, B fails 1 of 20 <= 2). No reader is built; the old acceptance clause holds only while `pair_repair` is false. Recorded by A under semi-autopilot; nothing to pick.
