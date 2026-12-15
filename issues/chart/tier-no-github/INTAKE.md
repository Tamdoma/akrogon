# Intake: tier-no-github

## Scope

A live e2e tier's agents can write to the real GitHub project with the operator's login, in Tamdoma/akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#214
- Operator: door session 2026-12-15, switch-on words below

## Source: Tamdoma/akrogon#214

# Live e2e tier door filed a real GitHub issue in Tamdoma/akrogon from its scratch repo, and the tier cleanup check did not see it

Source: Tamdoma/akrogon#214
URL: https://github.com/Tamdoma/akrogon/issues/214

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-12-13-live-tier-external-effects.md

Unverified intake.

## Observation

On 2026-12-13, in the clean-start live e2e tier, the paid door ran in a scratch repo and a scratch akrogon home. While collecting replies it found an unrelated defect and followed the normal instruction to file it. Its GitHub CLI created a real issue in Tamdoma/akrogon: #210 (transcript `09e74ce5-c9e6-48bb-a10a-c9fc3201df28.jsonl`, lines 325-326; run `baa909f7` on `5acce51e`, recorded in `issues/open/autopilot-lean/clean-start/implementation/clean-start-tier-2/fresh-result.json`, a leaf folder since closed). The tier's local absence check returned an empty list. The run's report said all writes stayed within the grant, which missed the external write.

## Location

`tests/e2e/tier.ts` (`startTier`, `coreEnv`, `stopTier`). Paid live tiers whose door or seats can run akrogon skills that call `gh` (the seed-issue filing step). Found again while charting tier-runtime on 2026-12-14.

## Reproduction

Not provided beyond the single run above. It occurs whenever a live tier's agent reaches a filing step.

## Expected behavior

Not provided.

## Urgency

A test run can write to the real project's issue tracker unseen. The cleanup receipt covers only local resources. Known workaround: none recorded. Reviewers check transcript tool results by hand.

## Suspected cause

Supported hypothesis (agent): `coreEnv` in `tests/e2e/tier.ts` gives the tier core the operator's real `HOME` and session bus, so `gh` inside tier terminals uses the operator's real login. The scratch repo has a local-path origin, but akrogon's seed-issue routing falls back to the installed akrogon repository's issue destination when a failure names an akrogon-owned path. That would send the filing to Tamdoma/akrogon. `stopTier`'s `absent` checks only local paths.
Whose view: agent.
Files read: `tests/e2e/tier.ts` (`coreEnv`, `startTier`, `stopTier`, `absent`), `learnings/history/2026-12-13-live-tier-external-effects.md`.
Not inspected: the transcript lines themselves (the leaf folder has since closed). Whether the routing went through the akrogon-owned-path rule or another route is not confirmed.
Related reports: Tamdoma/akrogon#210 (the issue this run created), #211 and #213 (other tier setup faults, different mechanisms). Searched Tamdoma/akrogon, all states: own reports since 2026-12-12 (limit 40), "tier gh real" and "scratch repo external" (limit 10 each), none covering.

## Source: operator 2026-12-15 switch-on

We need to fix the 2 Issues that just came in use the same consultants and do it on full autopilot mode. Run Akrogon next when you're done with every chart.

## Agent findings

