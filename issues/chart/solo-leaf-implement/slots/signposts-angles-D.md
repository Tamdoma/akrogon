# Directions to keep open

- **D1. Who writes?** Keep today's split (A already works alone on serial plans), keep workers but reduce briefing and integration work, delegate only genuinely independent expensive units, default to solo with an opt-in, or remove implement workers. If a leaf is too large for A, compare splitting the leaf earlier against splitting its implementation.
- **D2. Where?** Initial implementation and A's `check.fix` repair can each be solo or delegated. Keep B's independent review and the chart consultants separate. A repo trial with existing `implement: inline` changes repairs too. Changing the shared default, removing the switch, and changing standalone runs are separate choices.
- **D3. What context?** Keep A's planning context, let normal compaction happen, or deliberately start fresh after the plan and red tests are durable. Compare a reset in the same seat with a fresh session assigned to A. If reset is unsafe on one harness, choices include staying warm, a human reset, or stopping. Solo need not depend on reset.
- **D4. What replaces the worker briefs?** Keep the current plan, make it sufficient for a fresh A without duplicating tests or briefs, or retain unit briefs only when actually delegating. Count extra planning and rereading against any implementation savings.
- **D5. How strong is the claim?** Audit recent leaves, run matched trials, or pilot the change on real leaves with rollback. Compare warm solo with warm delegated first, then warm solo with fresh solo. Include leaves with parallel work: a serial-only sample cannot show what giving up parallelism costs. A mixed result, no change, and insufficient evidence are valid outcomes.

# Proposed signposts

| | Ask the operator | Recommendation and decision it steers |
|---|---|---|
| Q1 | If results disagree, favor fewer confirmed defects and repairs, shorter time from plan to accepted leaf, or lower total model use? | Protect quality first, then prefer shorter time, then lower use. Sets the adoption rule. |
| Q2 | How far may a positive result go: this repo only, a shared default with opt-out, or removal of leaf workers everywhere? | Start with this repo. A pilot need not settle the fate of the shared switch or standalone work. |
| Q3 | For A's repair passes, keep today's behavior, follow the initial implement mode, or choose separately based on the findings? | Keep today's repair behavior for the first comparison. This rules out using repo-wide inline as an implement-only switch. |
| Q4 | If solo is better overall but slower on wide leaves, accept the slowdown, allow a narrow delegation exception, or require those leaves to be split before planning? | Allow an exception for costly units that can run independently. Steers the leaf-size rule and whether worker support stays. |
| Q5 | Is clearing A's context mandatory, a separately tested option, or outside this change? | Test it separately. Decide whether solo may ship even if a harness cannot reliably clear and resume A. |
| Q6 | What evidence may we buy: existing records only, a capped matched replay if records are inconclusive, or a live pilot before deciding? | Use records first, then a capped replay if needed. Sets spend, time and strength of conclusion. |

**Operator-only needs:** None for local research beyond answering the signposts. For new paid runs, approve a model-use or spend cap and provide account access only if existing access is insufficient. A live pilot needs permission to change the selected repo or use named leaves. No pasted keys or reset of an operator's live terminal are needed.

**Evidence sources** (relative paths are in the akrogon checkout):

- **E1.** `issues/timings.jsonl`: phase visits, timestamps and session links. Measure planning through acceptance, separating queue or merge waits where identifiable.
- **E2.** `issues/closed/**/plan.md`, `implementation/brief*.md`, `implementation/report.md` and `review-B.md` under the same leaf: planned parallelism, actual worker use, proof and repair findings. A brief alone does not establish a worker ran.
- **E3.** `~/.claude/projects/`, `~/.codex/sessions/` and `~/.pi/agent/sessions/`: session turns, spawning, compaction, repeated reads and model usage where recorded. Compare recent harness/model versions and include worker sessions, not just A.
- **E4.** `src/config.ts`, `issues/config.yaml`, `skills/plan-issue/SKILL.md`, `skills/implement-issue/{SKILL.md,worker-protocol.md}` and `learnings/LESSONS.md`: baseline rules and reported failures to check against actual runs.
- **E5.** `skills/chart-issues/scripts/door-reset.ts` and `src/phase.ts`: compare chart reset with lifecycle handoff. A disposable hc seat can test whether the next prompt arrives exactly once in a new context with the right leaf, checkout and plan. Door reset alone does not prove that.
