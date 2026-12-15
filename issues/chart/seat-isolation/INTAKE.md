# Intake: seat-isolation

## Scope

Leaf seats can read other leaves' plans and code on the same host (#208), in Tamdoma/akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#208
- Operator: door session 2026-12-14, switch-on words below

## Source: Tamdoma/akrogon#208

# Leaf seats read other leaves' plans and code on the same host: trial seats searched sibling repos for example plans before writing their own

Source: Tamdoma/akrogon#208
URL: https://github.com/Tamdoma/akrogon/issues/208

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

During the solo-leaf-implement trials (2026-12-05), lifecycle seats on their own searched sibling repos on the same host for example plans and read them before writing their own:

- Run 3 (issues/chart/solo-leaf-implement/forks/trial.md): the "sub" arm's bugfix slot A ran `find /home/ivan/Work/trials/tally-warm ... plan.md`, then `sed` of the warm arm's bugfix plan at 09:46, before writing its own plan. The run was voided and rerun with every earlier bugfix plan and solution made unreadable.
- Lifecycle-speed run (issues/chart/solo-leaf-implement/forks/lifecycle-speed.md, `Leak scan`): the "newlo" arm's parser implement session read the "new" arm's parser plan, report and tests (8 calls from 14:39:49Z); that pair was voided. Other cross-arm calls found no sibling solution (newlo docs inspected tally-new git history; new migration read akrogon history).

Nothing stopped those seats from reading another leaf's plan and code: they run as the same user with the whole home folder readable.

Not observed: a leak in a non-trial production leaf.

## Location

akrogon seat launch (`src/seat.ts`, `src/scope.ts`): leaf seats start as the operator's uid in their worktree; other repos, worktrees and `issues/` records on the host are readable.

## Reproduction

Not provided beyond the two trial records above. Copies of both scans: issues/chart/deferred-triggers/forks/origin-solo-leaf-implement-trial.md and origin-solo-leaf-implement-lifecycle-speed.md.

## Expected behavior

Not provided.

## Urgency

Trial comparisons are voided when a seat reads another arm's work (two voided runs). For production leaves the impact is Not provided. Known workaround used in the trials: make earlier plans and solutions unreadable before a rerun.

## Suspected cause

Agent's view: seats are not isolated from other leaves' files. `src/seat.ts` and `src/scope.ts` hold no file-access restriction (no sandbox or systemd path restriction found by grep for sandbox, ProtectHome, ReadOnlyPaths, InaccessiblePaths, bwrap), so a seat that looks for examples finds sibling plans. The chart recorded this for a later seed: issues/chart/solo-leaf-implement/CHART.md Off route.
Files read: issues/chart/solo-leaf-implement/forks/trial.md, forks/lifecycle-speed.md, CHART.md Off route; grep of src/seat.ts and src/scope.ts.
Not inspected: how often production seats read outside their worktree; a transcript scan of non-trial leaves would show it.
Related reports: none found (Tamdoma/akrogon, my reports since 2026-12-10 and search "sibling plans sandbox", all states).

## Source: operator 2026-12-14 switch-on

Okay, I want you to chart all six. Slot B consultant will be GPT-6.3 Astra inside of the Pi harness with high effort, and slot C will be Claude Fable 5.2 high effort in Claude code. Slot D should be AGY Neon X High. Full autopilot mode. Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it. When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent

## Agent findings


Shared opening map (2026-12-14, all five session charts, consultants B C D plus A): issues/chart/collect-wake/slots/merged/map.md, this chart's section plus `## Rebuttal: map-rebuttal`, whose outcomes supersede the first pass where they differ. Signposts research: issues/chart/tier-runtime/slots/merged/signposts-research.md.
