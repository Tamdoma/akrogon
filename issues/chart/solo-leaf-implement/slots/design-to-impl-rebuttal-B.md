# Design to implementation rebuttal, slot B

- R1. F2 "mostly deciding the implementation" is not B's finding. B sized it at about 30% of planning thought, low confidence. Test design is larger (41%).
- R2. F4: the reset costs time, not tokens. Implement cost is about equal.
- R3. W1's note should not hold "ordering or dependencies the design does not show". To know them, session 1 must design the implementation, which W1 removes.
- R4. W2 "takes planning off the critical path (median 25 min)" overstates. A still reads and decides. Only test writing moves off.

## Sides

- W4: yes, but smaller. Turns holding a git or phase call are 14-25% of plan time, but turns holding only those calls are 4-7% (20 leaves). The rest is thinking that stays. Under W1 the phase's paths are the tests and the note, so the phase-move commit is the test commit. It must still carry the `Test-Change:` trailers (`src/phase.ts:664`).
- W5: yes, if akrogon reads the files at dispatch and pastes only brief, design and the phase's section (about 2,100 words), never `lifecycle-rules.md`. Saving is small: short turns before the first test total 1.5-2.7 minutes.
