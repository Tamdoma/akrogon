# Intake: inline-everywhere

## Scope

slot A builds without implement workers in every registered repo (Tamdoma/akrogon#201)

## Provenance

- GitHub: Tamdoma/akrogon#201
- Operator: 2026-12-12 message 1

## Source: Tamdoma/akrogon#201

# New and other repos still run slot A with implement subagents: the switch to inline reached 2 of 13 registered repos and nothing carries it further

Source: Tamdoma/akrogon#201
URL: https://github.com/Tamdoma/akrogon/issues/201

Origin repo: withheld (private consumer repository)

Unverified intake.

## Observation

On 2026-12-11 a newly initialized repo's leaf entered `implement` and slot A split it into four worker briefs, with two worker terminals seen running. The operator expected slot A to build alone, since that change was made recently.

`akrogon config` in that repo prints `implement: subagents`. Of the 13 registered repos, 2 are set to `inline` (akrogon and one other) and 11 to `subagents`.

The workers also ran a different model from slot A, with no model for them set in the akrogon config.

## Location

- `src/config.ts:81`: the default is `subagents`
- `skills/init-akrogon/SKILL.md:26`: the proposal for a new repo is `implement: subagents`
- `docs/reference/config.md:88` and `docs/guide/09-lifecycle.md:127`: both give `subagents` as the default
- `issues/chart/solo-leaf-implement/`: the decision and its limits

## Reproduction

1. Run `/init-akrogon` in a new repo and accept the proposal.
2. Hand off a leaf whose plan has a wave of two or more units.
3. Slot A starts workers at `implement`.

It follows from the stored setting. Seen here on the third leaf; whether the first two ran workers was not checked.

## Expected behavior

The operator's words: "I thought we changed this recently in Akrogon" and "we changed slot A not to use subagents anymore". That is, slot A builds without workers in the repos they use.

## Urgency

Every leaf in the other 11 repos can still use the mode the operator meant to leave. Akrogon's own verdict recorded about 2x the tokens for delegated leaves in past records and about 7x in its trial, with quality no worse without workers. The operator's reasons on 2026-12-05 were that cost and hitting a subscription limit when several workers run at once. Workaround: set `implement: inline` in each repo's `issues/config.yaml`.

## Suspected cause

Supported hypothesis: the change was a pilot that never got a rollout step.

- The operator's reply "4a" on 2026-12-05 took "Flip akrogon to A alone now, keep workers as an opt-in switch, delete the worker path in a later chart after the pilot" (`forks/signposts.md:26`).
- The two things left for later, the other repos and deleting the worker path, sit in that chart's `CHART.md:33-34` as Off route notes. The chart's Pending steps held only a docs update, which is done. So no open step, owner or date carries them.
- The trigger is "after 15 akrogon leaves run inline". Nothing counts to it or reports it.
- Called an opt-in, workers are in fact still the default: the code default and the init proposal were left at `subagents`. A repo created six days after the decision therefore starts in the old mode.

The wider pattern: work parked in Off route with a future trigger is not seen again unless a person remembers it.

Whose view: both. The operator saw the workers and suspected a systemic cause; the agent inspected the records. The operator's memory of a general switch differs from the record, which limits that session to akrogon.

Files read: the Location files in the akrogon workspace, `forks/signposts.md` and `forks/verdict.md` of the named chart, and the `implement` line of every registered repo's `issues/config.yaml`.

Not inspected: how many leaves have run inline since the switch, how the second inline repo was decided, and whether other charts have parked triggers that never fired. A step or open issue that tracks this rollout would disprove the cause; none was found.

Related reports: none found covering this. Searched Tamdoma/akrogon, all states: own reports since 2026-12-09 (limit 20), and "inline", "subagents", "implement inline default", "init-akrogon default", "implement mode workers" (limit 10 to 15 each). Tamdoma/akrogon#45 and Tamdoma/akrogon#31, both closed, concern leaf size and implement speed.

## Source: operator 2026-12-12 message 1

Look at the latest issues that I've pulled. We need to resolve all of them. The most important one is the latest one that the framework just posted. All the other ones I want to do semi-autopilot, but this one I want to do manually. These are the following consultants that we use. Slot B will be GPT 6.3 Astra High, slot C will be Claude Fable 5.2 Medium Effort, and slot D will be Muse wonderful with pie as harness, high effort. We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place.

## Agent findings

- 2026-12-12 count: 3 repos inline (akrogon, framework, patientnow-automation), 10 subagents; the report's 2/11 is stale (map-merged.md).
- Destination pull 2026-12-12T12:38:13Z: akrogon pulled 4 open issues; seed 201 matches this intake byte for byte; 198, 204, 205 are other work.
- Territory map: slots/map-merged.md.
