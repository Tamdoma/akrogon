# Intake: grouped-forks

## Scope

Destination repo akrogon (skills/chart-issues). One report: charting asks one fork per round, so similar independent decisions wait for separate replies. Proposed grouping: one chart, scope set by the map.

## Provenance

- GitHub: Tamdoma/akrogon#226
- Operator: door message 2026-12-20T15:56Z

## Source: Tamdoma/akrogon#226

# Charting waits for separate replies to similar, independent decisions

Source: Tamdoma/akrogon#226
URL: https://github.com/Tamdoma/akrogon/issues/226

Origin repo: Tamdoma/frelm

Unverified intake.

## Observation

During the Frelm initial-build chart, the operator reported that answering one fork at a time felt slow. After the operator asked to group independent decisions, one reply answered three questions and added a new requirement about concurrent workspaces. That comment changed the scope of the testing evidence even though the three selections remained usable. The number of replies fell for this example. Elapsed time and equivalent decision quality were not measured.

## Location

Akrogon’s chart-issues interview in attended mode. See `skills/chart-issues/SKILL.md` under Drain and Take, `skills/chart-issues/assets/round.md` and `skills/chart-issues/assets/questions.md` under Blind peer exchange.

## Reproduction

In a chart with several related, separately answerable forks, follow the normal interview order. Observe when the next fork can be researched and when the operator can answer it. The operator reported this during one ongoing chart. Frequency elsewhere was not provided.

## Expected behavior

The operator wants to answer similar, independent forks together when that reduces waiting without losing any research, challenge, clarity or decision quality. An answer or an aside may still change another question or open a new fork. Neither an unanswered question nor a comment should silently settle another decision.

## Urgency

Repeated waits slow the operator’s review of large charts. The operator explicitly requested grouping for this chart. No urgency date was provided.

## Suspected cause

Agent assessment. The current order is intentional. SKILL.md:61 selects a single fork per round and assets/round.md:35 puts research and presentation of the next fork after the answer. Multiple questions inside one fork are possible today. Separately tracked forks incur different waits even when their answers cannot affect each other. SKILL.md:71–73 and assets/questions.md:34–40 also require independent evidence, challenge and review of changes. How much time comes from the order versus the underlying research is unknown.

I read those files in the Akrogon checkout at 1663625b374107feb487cb246bfb46ba0e9c2899 and compared the round rules with the installed skill used by this session at e5b1c2033d75956a8783b3d577b27f72d0b3d793. The installed copy is separate from the destination source. Both have the same sequencing rule. No controlled comparison or cross-chart survey was performed. Hidden dependencies or greater rework could remove the speed benefit.

Related reports in Tamdoma/akrogon, both closed. #128 concerns chart-level direction before individual decisions. #190 concerns the information shown during that direction round. Neither covers collecting separate independent decisions together. Searched Tamdoma/akrogon in all states for the filing account’s reports created since 2026-12-18 (limit 100) and for “chart-issues forks” (limit 30). No covering report found.

## Consultant feedback on the proposal, not decided (Ivan Juras, 2026-12-20)

The operator requested an assessment of speed with zero quality loss. Both consultants saw potential when answers cannot change one another. One favored small groups late in a chart. The other highlighted that comments can reshape a question answered in the same reply. Both identified a risk of giving each decision less attention. The first grouped exchange in this example used shorter requested notes per decision. That is a reason to check depth, not proof of lower quality. Missed dependencies, lost objections and corrections first caught much later would count against the proposal. New forks prompted by genuine new operator input remain welcome.

## Source: operator door message 2026-12-20T15:56Z

I just pulled an issue. Let's work it out. Semi-autopilot mode. Same consultant slot B, which is already active in this tab.

## Agent findings

- Seed scan at Open listed this seed as `marked differently`. Its only decision-like heading is `## Consultant feedback on the proposal, not decided (Ivan Juras, 2026-12-20)`, which is not the `## Operator decision (<name>, <date>)` form. Marked differently, not taken: plain intake, no seed-decision fork.
- Destination checkout: local main and origin/main both at 1663625b374107feb487cb246bfb46ba0e9c2899 (fetched 2026-12-20T15:57Z); the installed skill is release 1663625b, same commit.
- The reported rule is present: skills/chart-issues/SKILL.md:61 ("A round takes one fork ...") and skills/chart-issues/assets/round.md:35 ("the next fork is researched and presented after that answer").
