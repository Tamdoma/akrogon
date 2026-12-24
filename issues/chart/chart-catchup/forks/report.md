# What does the operator see?

## Question

What is in the report, and where does the fork printed in full come from?

Research: better-than-training · skills/chart-issues/assets/shapes.md fork shape, assets/round.md, 2026-12-17 · the fork file keeps each question's research line and options only under autopilot, so a new conversation under No autopilot has only the bare question · made storing them in every mode part of this chart.

- a: rebuild the round from the fork file, which keeps question, research line and options in every mode. Cost: a few more lines in a fork file.
- b: store every round exactly as printed. Cost: longer files, and an old copy has to be refreshed anyway.

### Carries

signposts 3 (operator: "it also prints the current fork in full format if I need to answer the questions"). Operator: "the new skill must mention "elid" inside" and "All output needs to be elid style output."

## Findings

slots/merged/map.md F8, Report and `## After rebuttals`. `elid` is in the global instructions of claude, codex and pi and was not found for agy.

## Taken

A's pick, 2026-12-17: a.

1. Parts, in this order: what this is, what is done, what changed and what it means, what is left, one next step with the exact words to reply. Short, no commit list.
2. When the current fork waits on the operator's answer, that fork follows in full, in round.md's shape, drawing included, with what landed worked in. Settled choices are marked and the numbers kept. If what landed makes the question wrong, or it is not researched yet, the report says so and charting prepares it on `continue`. The skill never researches a round.
3. The skill names `elid` as the style of all its output and says in one plain sentence what it means, so it also works where the alias is missing: simple words, short, the same structure, and enough background to decide well. The report as printed first is already in that style.
4. shapes.md's fork shape keeps each question's research line and options in every mode, not only under autopilot.

Rejected: b.

Correction after leaf review, A, 2026-12-17, binding over the lines above:

5. The five parts belong to the report on an unfinished chart. An ended chart gets its shipping line and the other open charts, and no match gets the list and the question. The style holds for all of them.
