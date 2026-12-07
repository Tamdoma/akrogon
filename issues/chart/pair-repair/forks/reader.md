# Reader form

## Question

Q1. If the replay calls for a reader, what reads B's pair repair and where does it run?

### Carries

Taken only after `forks/replay.md`; build only the branch the replay picks (A,B,C,D).

## Findings

- One fresh read-only session inside the repair visit, fixed brief, verdict bound to the committed head and each pair (B, D). A new check.repair -> check.review edge with a fresh A auditing (C); B: A's blind review added a fix on 3 of 165 framework leaves; C: an in-visit reader is unenforced and same-model.

## Taken
