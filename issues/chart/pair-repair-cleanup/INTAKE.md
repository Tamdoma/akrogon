# Intake: pair-repair-cleanup

## Scope

Close Tamdoma/akrogon#198 (the two-week reading the operator cancelled) and remove what existed only to measure the pair-repair trial; pair repair stays the mode. Destination repo akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#198
- Operator: door t57w, 2026-12-12 2026-12-12T16:13:51Z

## Source: Tamdoma/akrogon#198

# Pair-repair two-week reading: read B pair repairs across every repo 14 days after the release

Source: Tamdoma/akrogon#198
URL: https://github.com/Tamdoma/akrogon/issues/198

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

Chart `issues/chart/pair-repair` handed off two leaves on 2026-12-07:
- `issues/open/pair-repair/pair-repair-switch`: the `--pairs` log marker and two scoreboard lines.
- `pair-repair-rule`, blocked-by the switch leaf: B repairs code-plus-proof pairs in check.repair.

Operator 2026-12-07: "We'll run it everywhere immediately ... but we'll still keep the log so we know what happens after two weeks." The rule turns on in every repo at the release that carries both leaves, with no key and no trial gate. This issue is the dated two-week reading.

## Location

akrogon lifecycle: `skills/check-issue/SKILL.md` `## check.repair`, `akrogon phase --pairs`, `akrogon scoreboard`.

## Reproduction

The reading is due 14 days after the release that carries both leaves. The door records that date in a comment here.

1. In each registered repo, run `akrogon scoreboard --since <release date>`.
2. Read the B pair repairs line (slug, merge date, pairs per leaf) and A trips per merged leaf.
3. For any leaf with a `check.repair -> failed` row, also read its `review-B.md`. Pairs repaired in a visit that ends `failed` carry no `--pairs` marker.

## Expected behavior

Report to the operator, per repo:
- How many B pair-repaired leaves are 7 days past merge.
- Escapes traced to a repaired behaviour and its SHA: a repeat finding, a leaf-caused land red, or a post-merge fix of that behaviour. Conflicts, base reds and bare path touches are excluded.
- Leaf-caused land reds.
- A trips per merged leaf against the period before the release.
- The reviewing model per leaf.

The akrogon baseline is 0 leaf-caused returns in 45 leaves since 2026-11-23 (all six returns were conflicts). That is an all-leaf baseline, not a pair rate.

Nothing changes automatically. The operator decides what follows.

## Urgency

The rule is live everywhere, so an escape pattern would only be seen through this reading.

## Suspected cause

This is not a defect. It is a planned reading the door files at handoff (agent's view).

Evidence is the replay in `issues/chart/pair-repair/forks/replay.md` `## Charting proofs`. On A's shipped tests, B passed 19 of 20 and A's first repair passed 19 of 20.

One case to watch is replay case 15, where B rewrote existing expectations to fit its own output.

Related reports: none found ("pair repair trial", all states, limit 5).

## Source: operator door t57w 2026-12-12T16:13:51Z

are these serious? Chart them out on full autopilot with existing consultants and run akrogon next after each chart. w-akrogon watcher is live. Also, you can delete the two-week check, I've already figured that this is the better mode to work with, and am not going back. Also, do the cleanup of all the redundant leftovers based on that.

## Agent findings

- none yet
