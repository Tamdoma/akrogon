# Brief: signposts angles, slot C

You are slot C, a consultant to the chart door (slot A) in akrogon (/home/ivan/Work/infra/akrogon). Work alone. Do not read other slots' files under /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/.

## Task

The operator will answer a signposts round: 4 to 7 questions that set the direction for this whole charting session (ranked priorities, hard limits, what to give up). Your job is to make sure no direction is missed. Read the intake at /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/INTAKE.md (operator words are verbatim there).

Return:

1. Every direction the session could take on this hypothesis (for example: keep subagents, drop them everywhere, drop them for implement only, keep them for check.fix repair, reset context between plan and implement, how to measure the claim). Be exhaustive; the operator asked that the signposts cover every direction.
2. Your proposed signposts questions (4 to 7), each with 2 or 3 options, your recommended option and which later decisions it steers. Prefer questions evidence cannot settle (values, priorities, limits), not questions the charting research will answer.
3. Every foreseeable operator-only need for this work: keys, accounts, paid model runs, approvals, human-only actions. Write "none" if none.
4. Any evidence source in this repo or on this machine that would prove or disprove the hypothesis (for example issues/timings.jsonl, leaf implementation/report.md files under issues/closed/, transcripts under ~/.claude/projects, ~/.codex/sessions, ~/.pi/agent/sessions), with paths. Do not analyse them in depth yet; name them and what each could show.

Keep it short and concrete. Plain words.

## Reading rule

Read process text by named section for the step you are answering: locate the section before reading it, batch independent reads in one call with output bounded to those sections, and read content you already hold at most once per session. A section you have not read, content that changed since you read it, and content lost to compaction stay readable, and the full source stays allowed when the source is the subject of the work. Name sections, never line ranges. Useful sections: skills/implement-issue/SKILL.md `## implement` and `## check.fix`; skills/plan-issue/SKILL.md `## plan.synthesis`; skills/implement-issue/worker-protocol.md; skills/chart-issues/scripts/door-reset.ts (header comment); src/config.ts `implement` key.

## Report step

Write your return to /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/signposts-angles-C.md, then run:

hc send t126 "done C: /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/signposts-angles-C.md"
