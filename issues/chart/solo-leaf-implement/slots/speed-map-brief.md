# Brief: lifecycle bottlenecks map (fork lifecycle-speed)

## Operator words (2026-12-05, verbatim)

"okay, after the tests are done, we can create another fork and look into the planning process and how we can optimized it to the maximum without losing any quality. Elegance, simplicity and clarity, followed by price in token amount and speed. All consultants must participate in this. Find the bottlenecks in the process, it doesn't have to be just implementation, but what you had just found (the planning). That's why we're testing."

"I forgot, you have to take into token account, but also the caching as well. So, even if the token count is a bit higher, in some cases, you have to take into account the caching. And that is model neutral. Do not count only on Devon SWE 2.1 because we can swap the models at any time. I just need a good overall trend, not specific deterministic. Bottlenecking into specific models, etc. Do you understand?"

## Carries (locks)

- Order of judgement: no quality loss; then elegance, simplicity and clarity; then token price (cache-weighted); then speed.
- Findings must be model-neutral trends, not tuned to one model.
- Taken in this chart: slot A implements alone (no workers), with a context reset (/new or /clear through hc) between plan and implement. Do not re-argue it; build on it.

## Evidence to read

- Fork: /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/forks/lifecycle-speed.md and forks/trial.md (run-3 result table and anomalies at the end).
- Per-leaf scores: /tmp/claude-1000/s/536786591203/scratchpad/cases/score.json (plan_min, impl_min, Fixes, tokens split by cache).
- 30 trial leaves: /home/ivan/Work/trials/tally-{sub,warm,fresh}/issues/{open,closed}/*/<slug>/ (brief.md, design.md, plan.md, implementation/, review-B.md), timings in each repo's issues/timings.jsonl (UTC).
- Slot A sessions (pi, every tool call and timestamp): ~/.pi/agent/sessions/--home-ivan-.akrogon-worktrees-tally-<arm>-<slug>--/ ; B sessions are codex under ~/.codex/sessions/2026/12/05/.
- Skill text: planned text in /home/ivan/Work/trials/tally-warm/.pi/skills/{plan-issue,implement-issue,check-issue}/SKILL.md; today's text in ~/.claude/skills/. akrogon source: /home/ivan/Work/infra/akrogon/src/.
- Known lead (not a conclusion): planning took a median 25–27 min against 4–6 min solo implement; both new-text arms missed the same docs edge case (kv-del-rename-docs: default README path without KV_README) that the workers arm caught.

## Your task

Map independently (do not read the other slots' answers):

1. Where does a leaf's time and cache-weighted cost go, phase by phase and inside plan.synthesis (reading, check runs, writing plan.md, waiting on tools, model turns)? Measure from the sessions; cite path and timestamps.
2. Which of that work is needed for quality, and which is ceremony a current agent no longer needs? Name what each cut could break or invite later.
3. The docs miss: what in the plan or review text let it through? Cite the plan line.
4. Practitioner or primary sources from 2026-09 to 2026-12 on plan length, planning cost and context reset for coding agents; say when you found nothing.
5. Your ranked top 3 changes, each with expected effect and the evidence behind it.

Write /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/speed-map-<your letter>.md, under 900 words, citing path:line or timestamps for each claim. Change no other file. Report back with its path.
