# Lifecycle speed map, slot A (written before reading B, C, D)

Data: 30 run-3 leaves; scripts and output in /tmp/claude-1000/s/536786591203/scratchpad/cases/ (score.py, score.json, plantime.py, plantime.json).

- A1. Plan is two thirds of a leaf's time to the end of first review. Medians, fresh arm: plan 25.1 min, implement 5.6, review 6.8 (warm 27.0 / 4.0 / 5.4; sub 25.0 / 14.5 / 5.8). Sub's implement is the only other large block, and the solo arms already removed it.
- A2. Planning time is model time, not tool time. Inside plan.synthesis, tool calls total 0.6–2.0 min across all 10 leaves of an arm (checks dominate); model turns are the rest (plantime.json). Median 36–38 turns and 43–47k output tokens per plan. So any model-neutral cut must cut output or turns, not tooling.
- A3. Where the plan's output goes (median characters per leaf, warm): thinking 42.9k, plan.md writes 17.8k, red-test writes 15.8k, other tool arguments 11.6k, chat text 1.1k. Thinking and plan prose are about two thirds.
- A4. Plans are about 3.5× the size of brief plus design: 11.7–20.5k characters against 3.6–7.5k (warm, all 10 cases). Much of it restates design decisions and criteria already on disk. The planned text's "every D-decision states its reason and the alternatives it rejected" pushes length further (warm docs plan D7: a rejected alternative it then got graded against).
- A5. Part of "planning" is real work: plan.synthesis writes the failing tests (about 16k characters per leaf). Any comparison of plan length must keep that, and a change that moves test writing into implement only moves time.
- A6. Cache: about 90% of A's tokens are cache reads in every arm, so cost follows turns × context size more than output. Fewer turns cut cost on any provider; a shorter plan cuts time on any model. The fresh reset costs one uncached re-read (fresh about 12% above warm).
- A7. The docs hidden-test misses are not process defects: warm's was a defensible reading of an underspecified brief line, fresh's was already flagged by B (trial.md correction). So no evidence the planned text loses quality.
- A8. Review is short (median 5–7 min) and B is codex, not counted in A's cost; one provider content block stalled a review for an hour with nothing noticing (trial.md anomalies). That is a reliability gap, not a speed one.

## Top 3 (A)

1. Plan writes only what brief and design do not hold: step order, files per step, the test per criterion, and decisions the design leaves open, pointing to design lines instead of restating them. Expected: plan output roughly halves; the fresh session still reads brief and design from disk. Risk: a plan that leans on design text a later design edit changes; mitigated because design is frozen at plan time.
2. Cap exploration turns by batching reads (brief, design, touched code in one turn). Expected: fewer turns, cost down through fewer cached re-reads. Evidence needed: count of read-only turns before the first write (not yet measured).
3. Measure plan at lower reasoning effort as a probe only, since thinking is the largest output block; take it only if first-review Fixes do not rise. Model-neutral as a setting, model-specific in effect, so it needs the second model.
