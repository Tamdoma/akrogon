# Implementation report: plan-whole-run

## Base and head

- Base: `origin/main` at `3e8c96fb` (refresh before first unit: branch already up to date; refresh after the implementation commit: no move, `git rebase origin/main` reported up to date)
- Committed head: `ac9619631ac3f4fdcf944b7aa8bdeb334384fc9f` `docs(plan-whole-run): route brief-named whole-suite runs through akrogon verify`

## Changed files and reasons

All changes in commit `ac961963` (implement: inline, no workers):

- `skills/plan-issue/SKILL.md` — the paragraph starting "A plan proves the brief's done-criteria" (the clause pair "adds no `merge_checks` or whole-suite requirement the brief does not name; a whole run the brief names stays" replaced together). New text: a plan adds no `merge_checks` requirement at all and no whole-suite requirement the brief does not name; a brief-named whole-suite run runs only through `akrogon verify` with the returned receipt (which may reuse a matching green receipt) as its proof; a criterion asking for repeated or concurrent whole runs cannot be met in the seat since a repeat on an unchanged tree may return the same receipt; a `merge_checks` run, a merge-suite timing or a before/after full-suite pair is never run in the seat; a land-run reading (before: the last green land on a matching base; after: the leaf's own land) is read by the door after land, never by the seat; a brief-named criterion that cannot be met this way stops the pass with `akrogon phase <slug> failed --reason "<criterion> cannot be met in the seat: <what the criterion requires>" --slot A` naming it, so the door rewrites it. The `check.fix` exception after a red merge ending is unchanged.
- `skills/chart-issues/assets/shapes.md` — the audit sentence "The audit allows a repo-wide `checks` command only when the chart names the property no smaller test proves" replaced (the permission condition kept per gap decision D1). New text: a repo-wide `checks` criterion is allowed only under that same condition and is proven by the leaf's own `akrogon verify` receipt; a criterion needing repeated or concurrent whole runs, or a merge-suite timing, is written as a door step after land as a land-run reading (same definition inline) or a charting measurement, never as a leaf done-criterion and never as a seat run.
- `skills/AREA.md` — the plan-issue summary line in `## Non-obvious patterns` updated to agree: no `merge_checks` requirement at all, no whole-suite requirement the brief does not name, a brief-named whole-suite run proven only by the leaf's `akrogon verify` receipt, a `merge_checks` run, merge-suite timing or before/after full-suite pair never in the seat, a land-run reading the door's after land. File stays at 37 lines with exactly Commands, Key files, Non-obvious patterns and See also sections.

No implementation-only constraint was missing from `plan.md`; no `## Implementation notes` section was appended. No model-choice reading was taken during implement: every criterion's reading is already the design's and plan's own (criteria 1, 2 and 3's agreement part are explicit model-choice readings by the reviewing seat).

## Proof per done-criterion

### Criterion 1 — plan-issue/SKILL.md restates the whole-run rule

Proof form: model-choice reading by the reviewing seat (no test permitted, "No wording assertion"). The edited paragraph to read is in `skills/plan-issue/SKILL.md` at commit `ac961963` (leaf branch). Expected reading per the criterion: both quoted brief criteria (framework verify-area-lanes criterion 3, a before/after full-suite timing pair with quota recording; akrogon suite-waits criterion 1, three sequential full-suite medians before and after) now take the failed stop — neither can be met in the seat. The text change itself is on the leaf branch and readable there; the reading and its record are the reviewing seat's.

### Criterion 2 — shapes.md audit paragraph states receipt proof and the door-step rewrite

Proof form: model-choice reading by the reviewing seat, same reasoning. The edited audit paragraph is in `skills/chart-issues/assets/shapes.md` at commit `ac961963`. Expected reading: a door following it writes neither quoted criterion as a leaf done-criterion — a merge-suite timing or repeated whole runs become a door step after land (land-run reading) or a charting measurement.

### Criterion 3 — skills/AREA.md agrees; every link in the three edited files resolves

Agreement part: model-choice reading by the reviewing seat; the line is `skills/AREA.md` `## Non-obvious patterns` at commit `ac961963`.

Links part: kept small test `tests/docs-links.test.ts` (`README, docs and skill links resolve to files and anchors`), proof command `bun test ./tests/docs-links.test.ts` preceded by the printed `setup` (flock-locked `bun install --frozen-lockfile --backend=copyfile`).

Deliberate-break proof (required for the kept test under `## Gap decisions`): the link `[lesson rule](lesson-rule.md)` in `skills/plan-issue/SKILL.md` was temporarily pointed at `lesson-rule-missing.md` on committed head `ac961963` and the proof command run once through `akrogon run-check`:

```
akrogon run-check --name criteria-break -- sh -c 'flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c '"'"'bun install --frozen-lockfile --backend=copyfile'"'"' && bun test ./tests/docs-links.test.ts'
```
- commit `ac961963` plus the uncommitted break; result: exit 1 — 2 fail, 15 pass: `(fail) README, docs and skill links resolve to files and anchors` naming `skills/plan-issue/SKILL.md` among the broken-link files, and `(fail) lesson write sites link the shared lesson rule` (the same break moves the link off the lesson rule). The break catches exactly the failure class the kept test must catch. Kept output: `check criteria-break: 1 /home/ivan/Work/infra/akrogon/issues/open/plan-whole-run/plan-whole-run/implementation/check-criteria-break-1796650335174-1375137.log`
- The break was reverted immediately after the run (tree clean, file identical to the commit).

Green run on committed head `ac961963`, same command with `--name criteria-green`:
```
check criteria-green: 0 /home/ivan/Work/infra/akrogon/issues/open/plan-whole-run/plan-whole-run/implementation/check-criteria-green-1796650351658-1376332.log
```
exit 0 — 17 pass, 0 fail, 88 expect() calls.

The same test file is covered green inside `checks.test` by the leaf's `akrogon verify` below.

## akrogon verify

`akrogon verify` in the leaf worktree on committed head `ac961963` (base `3e8c96fb`), wall time ~2 minutes 16 seconds:

```
verify setup: 0 .../implementation/check-setup-1796650376702-1377586.log
verify format: 0 .../implementation/check-format-1796650379980-1377586.log
verify typecheck: 0 .../implementation/check-typecheck-1796650382948-1377586.log
verify test: 0 .../implementation/check-test-1796650512406-1377586.log
verify leaf ac9619631ac3f4fdcf944b7aa8bdeb334384fc9f: green
```

Full paths are under `/home/ivan/Work/infra/akrogon/issues/open/plan-whole-run/plan-whole-run/implementation/`. No check was red or blocked; no retry or known-red judgment was needed. No `merge_checks` are configured for this leaf beyond the empty `{}` and none were run.

## Wall times

- `akrogon verify` (setup + format + typecheck + test): ~136 s (verify start to test receipt).
- `criteria-break` and `criteria-green` proof commands: seconds each.

## Commands run

1. `git fetch origin` + `git rebase origin/main` — refresh, already up to date, no conflict, twice (before implementation, after the implementation commit).
2. `akrogon run-check --name criteria-break` — deliberate break red, exit 1, log above.
3. `akrogon run-check --name criteria-green` — green, exit 0, log above.
4. `akrogon verify` — green, receipts above.

No paid sessions, no grants, no env inputs (`env_names` empty, `akrogon status` shows no `Missing:` lines). No doc beyond the three owned files restates the planner rule (grep over `docs/`, `README.md`, `skills/` for "whole run the brief names" and "whole-suite requirement the brief does not name" finds only the edited files).

## Known limitations and unverified criteria

- Criteria 1, 2 and the agreement part of 3 carry no leaf-seat proof by design: they are model-choice readings the reviewing seat performs and records in `review-B.md`. Nothing in this report stands in for those readings.
- The installed copies seats and doors read change only at the next release link; this leaf changes the door's own skill files (carried from the design).
- The reading covers only what the text states, not how future planner seats and doors will in fact apply the rule.
