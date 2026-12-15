# Design: retire-fix-rounds

## Binding decisions, verbatim

### Does #216 restore the limit or retire the setting, and what must keep working? (issues/chart/fix-rounds-key/forks/signposts.md, question 3)

A's pick (Full autopilot), 2026-12-15: 3a, retire the setting; every config file that still holds it loads. Cost: a file can carry a dead line until init rewrites it.

Reason: the limit was removed on purpose and a kept test requires going past it; two retired keys are already dropped on read while unknown keys stay refused.

Rejected: 3b, restore the limit. It reverses the operator's change in commit 57e6523c.

### What proof is enough? (same record, question 4)

A's pick (Full autopilot), 2026-12-15: 4a, free recorded runs, red before and green after; a kept test only under the keep rule. Rejected 4b, which concerns only the other chart's interrupted run.

Excluded: signposts 1 (chart order) and 2 (what the hc cleanup may touch, owned by stop-own-folder).

### Standing design

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md. For this leaf: criteria 1 and 3 are a fixed bug, so each shows a recorded run of the real command red on the base and green after. Criterion 2 already holds on the base for positive whole numbers; its red is a value the base refuses, such as `fix_rounds: 0`. Criterion 4 is read in the diff by the reviewing seat, with no test on document text. Criterion 5 is held by the kept phase and status tests. No new test case: expectations that name the retired setting change to its absence or go.

## Leaf architecture

Owned surfaces:
- src/config.ts: the `fix_rounds` field leaves `repoSchema`, and `parseRepoConfig` drops the key on read the way it drops `rebuttal` and `implement`. `readRepo` and `initialize` in src/init.ts both read through `parseRepoConfig`, so criteria 2 and 3 need no second place. `effectiveConfig` parses `repoSchema` defaults when it runs outside a repo, so dropping the key only on read would still print 3 there; removing the field covers it.
- skills/init-akrogon/SKILL.md: the key's line in the proposal template.
- docs/guide/02-set-up-a-repo.md: the key in the list of repo settings.
- docs/reference/config.md: the table row and the line in the repo example.
- tests/config.test.ts: the case "config combines defaults and repo values" holds the key in its file and expects 2 in the repo view and 3 outside a repo. Both expectations become absence, with the key kept in the file so the case also shows an old file loading. The refusal of `fix_rounds: 0` is now a false expectation and goes.
- tests/retired-debate.test.ts: the case "legacy rebuttal repo configs load" uses `fix_rounds: 2` to show that other settings survive; it needs a live setting for that.
- tests/phase.test.ts: two cases set the config key to show that rounds pass it ("B hands to A past the configured count" and "at the configured round count"). What they protect stays: repair rounds have no limit. The config line and the words about a configured count go. With the line gone, a move from 1 to 2 no longer goes past any limit, so the second case starts at 3, the retired default, and expects the move to `check.fix` with 4 and no failure.

Same name, different value, not touched: `fix_rounds` in a leaf's `state.yaml` with every reader of it (src/state.ts, src/log.ts, src/phase.ts, src/status.ts, src/next.ts, src/timing-report.ts), and the docs, skills and tests that describe that counter.

Exclusions:
- issues/config.yaml in this repo: the chart removed the line on main on 2026-12-15. A leaf may not touch `issues/`.
- The other 12 registered repos' config files: their line is ignored on read and goes when `akrogon init` next writes the file.
- A warning for files that still hold the key: the two keys retired before print none.
