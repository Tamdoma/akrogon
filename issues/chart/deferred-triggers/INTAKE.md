# Intake: deferred-triggers

## Scope

Tamdoma/akrogon#206: deferred Off route work with a future trigger is owned and seen again. Destination repo akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#206
- Operator: door t57w, 2026-12-12 2026-12-12T16:13:51Z

## Source: Tamdoma/akrogon#206

# chart-issues Off route holds deferred work with a future trigger ("after X lands", "a later chart after N leaves") that nothing counts, reports or owns, so it is not seen again unless a person remembers it

Source: Tamdoma/akrogon#206
URL: https://github.com/Tamdoma/akrogon/issues/206

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

Charts record deferred work under `## Off route` with a future trigger, and no step, owner or reading follows the trigger. Tamdoma/akrogon#201 is one instance: `issues/chart/solo-leaf-implement/CHART.md` Off route says the worker path is deleted in "a later chart under signpost 4a, opened after 15 akrogon leaves run inline". Between 23 and 36 inline leaves ran after 2026-12-05 and no chart opened until the operator saw workers in a new repo on 2026-12-11.

A scan of `issues/chart/*/CHART.md` Off route sections on 2026-12-12 finds other entries of the same shape, for example:

- solo-leaf-implement: "A sandbox per leaf ...: a seed after this lands"; "B writing the criterion tests in parallel ...: tried after this lands".
- merge-stacks: "Parallel next-leaf testing ... Revisit trigger: after this chart and the framework suite reshape land, a measured probe shows ...".
- lesson-guards: "Recurrence matching against issues/merge-attempts.jsonl: later measurement after merge-attempt-records lands".
- host-test-load: "Framework fan-out caps: later chart only on the triggers in forks/framework-fanout.md".
- merge-covers: "Adding `merge_covers` to framework `issues/config.yaml`: operator step on framework main after this leaf lands".
- fix-loop-records: "Deleting the framework's saved query fix-loop.py: a framework-repo step after the report lands".

Whether each of these fired was not checked.

## Location

chart-issues: `skills/chart-issues/assets/shapes.md` `## Chart records` (the CHART.md `## Off route` and `## Pending steps` shapes) and `skills/chart-issues/SKILL.md` `## Take` (cuts land "an Off route entry"); chart records under `issues/chart/*/CHART.md`.

## Reproduction

1. Chart work that defers part of the outcome with a condition ("after N leaves", "after X lands").
2. Record it under `## Off route`, as the shape allows.
3. Hand the chart off. Nothing reads the line again: `akrogon status` and `akrogon status --charts` do not list Off route entries, and no door step owns them.

Frequency: the scan above found at least 9 such lines in 8 charts.

## Expected behavior

Not provided by the operator beyond #201's words: the change they made should reach where it was meant to go, without someone having to remember it.

## Urgency

Decided follow-up work silently does not happen. In #201 that cost the 11 repos still on workers about 2x the tokens per leaf (records), and a new repo started in the old mode. Workaround: a person rereads old charts' Off route sections.

## Suspected cause

Supported hypothesis: the chart shape has one place for deferred work with no owner or check (`## Off route`), next to a place that has an owner and a check but only for main steps blocked on a leaf's merge (`## Pending steps`: "the exact edit, its owner, the prerequisite leaf it waits on and the check that proves it done"). Work deferred on any other trigger (a count of leaves, a measurement, another repo's step, "a later chart") fits only Off route. Shapes says a step on main a taken decision needs is never Off route, but some entries above (merge-covers, fix-loop-records) are steps in another repo's main and still sit there.

Whose view: agent, from the inline-everywhere chart's map (D's F12, A) and the operator's signpost 4a of 2026-12-12, which named "untracked deferred triggers" as a different mechanism needing its own report.

Files read: `skills/chart-issues/assets/shapes.md` `## Chart records`, `skills/chart-issues/SKILL.md` `## Take`, `issues/chart/solo-leaf-implement/CHART.md`, and the Off route sections of all `issues/chart/*/CHART.md` (grep for "later chart", "after ... lands", "after ... leaves").

Not inspected: whether each listed trigger has since fired or been done by hand; other registered repos' charts. A door or status step that lists Off route triggers would disprove the cause; none was found.

Related reports: Tamdoma/akrogon#201 (one instance; its own fix deletes worker mode and does not touch this pattern). Searched Tamdoma/akrogon, all states: own reports since 2026-12-10 (limit 20), "Off route trigger" and "deferred later chart" (limit 10 each).

## Source: operator door t57w 2026-12-12T16:13:51Z

are these serious? Chart them out on full autopilot with existing consultants and run akrogon next after each chart. w-akrogon watcher is live. Also, you can delete the two-week check, I've already figured that this is the better mode to work with, and am not going back. Also, do the cleanup of all the redundant leftovers based on that.

## Agent findings

- none yet
