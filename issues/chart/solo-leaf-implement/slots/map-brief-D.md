# Brief: opening map, slot D

You are slot D, a consultant to the chart door (slot A) in akrogon (/home/ivan/Work/infra/akrogon). Work alone and blind: do not read any other slot's files under /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/ except your own earlier return signposts-angles-D.md.

## Input

- Intake: /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/INTAKE.md (operator words verbatim).
- Signposts, answered by the operator (a lock for this session): /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/forks/signposts.md, sections `## Question` and `## Taken`.
- Live surfaces: skills/implement-issue/SKILL.md (`## implement`, `## check.fix`), skills/implement-issue/worker-protocol.md, skills/implement-issue/brief-template.md, skills/plan-issue/SKILL.md (`## plan.synthesis`), src/config.ts (`implement`, `max_active`), src/next.ts (how the implement prompt reaches slot A after plan.synthesis), src/seat.ts, src/hc.ts, skills/chart-issues/scripts/door-reset.ts, issues/timings.jsonl, issues/closed/, learnings/LESSONS.md.

## Task

Write your own territory map for this chart. Cover:

1. Evidence from records. Compare delegated leaves with serial-solo leaves on fix rounds, review Fixes, failed exits and, where you can find it, tokens or sessions per leaf. Say how biased the comparison is (solo leaves are smaller). Cite paths and the numbers you computed, with the command you ran.
2. Practitioner evidence from roughly 2026-09 to 2026-12 on single agent versus subagents for coding: named people or teams with a track record (labs, agent tool makers, engineers writing first-hand). Name who, when, the URL, what they say, where they disagree and what conditions flip their advice. Model knowledge alone does not count; say which searches you ran. Use web search if your harness has it, and say so if it does not.
3. The synthetic trial the operator asked for ("taste it on a fake case"). Propose one fake leaf (a small throwaway repo or fixture task with 2 to 3 independent parts) that can be run both ways (subagent waves versus A alone, and A alone with and without a memory wipe after planning). Say what is measured (review Fixes, tokens, wall time, subscription usage), how it runs with existing machinery (akrogon run-check, existing harness logins), what it costs, and what it cannot prove.
4. The memory wipe between plan.synthesis and implement inside akrogon on existing hc commands, for claude, codex, pi and agy: kill and restart the seat versus typing /clear or /new in place. Name the code that would change, what could break (lost seat, prompt delivered into the old conversation, transcript tracking, turn counting, direct leaves where the chart door is A), and how each is avoided.
5. What plan.md must hold so a wiped A can implement from it alone, and what goes away from plan-issue and implement-issue under signposts 3a and 4a (waves, sub-briefs, worker worktrees).
6. The forks this chart must answer, each as one line, and the pitfalls over the work's lifetime with what removes each.

Keep it concrete and short. Plain words. Mark anything low confidence.

## Reading rule

Read process text by named section for the step you are answering: locate the section before reading it, batch independent reads in one call with output bounded to those sections, and read content you already hold at most once per session. A section you have not read, content that changed since you read it, and content lost to compaction stay readable, and the full source stays allowed when the source is the subject of the work. Name sections, never line ranges.

## Report step

Write your return to /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/map-D.md, then run:

hc send t126 "done D: /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/map-D.md"
