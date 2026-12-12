# Implementation report: waiting-steps

Base: 2950ae32fd557e541d7e1a40227c02e6fe599ac2 (AKROGON_BASE, unchanged at both refreshes; no rebase move, fetch showed origin/main at the same tip)
Head: 443b02e83487f91f00df9e48d1b4f3ff3d9c1ebd

## Changed files

- `src/waiting.ts` (new): the one shared read. `section` moved here from `src/status.ts` unchanged; `hasWaitingSteps` applies it to `## Waiting steps`; `waitingCharts` walks the root `issues/chart/CHART.md` (named `chart`) plus every `issues/chart/<slug>/CHART.md`, root first then slugs sorted, independent of `chartFolders`.
- `src/status.ts`: imports `section` and `waitingCharts`; plain status prints `  waiting steps: <name>, <name>` under the repo header after the `--charts` branch, so `--charts` and `--json` are untouched.
- `src/prune.ts`: `chartCuts` skips a chart holding a waiting step before the whole-cut and `direct/` capture trim outcomes; the root `CHART.md` stays outside the walk as before.
- `src/AREA.md`: plain-status waiting line and the prune exemption recorded in Commands/Key files.
- `skills/chart-issues/assets/shapes.md`: template `## Pending steps` replaced by `## Waiting steps` and `## Done steps`; Off route is exclusions only; owed-work test, waiting-step and done-step shapes, and the leave rule in `## Chart records`; Autopilot block gains `- dropped:` and `main step:` excludes Waiting-step completions, `pending step:` line deleted; Preflight routes blocked `issues/` edits to Waiting steps.
- `skills/chart-issues/SKILL.md`: `## Open` runs each waiting step's due check for the door's own registered repo's charts (ended or open) at every Open, due first, then not-yet-due, then failed/unrunnable with owner and missing evidence, a read never authority, autopilot outside-handled-list and operator-owned rules; no-owner import reads Waiting steps and a legacy Pending steps section; `## Take` cut rule; `## Handoff` routing and review listing.
- `skills/chart-issues/assets/autopilot.md`: pass-end line names each drop.
- `skills/prune-issues/SKILL.md`: prune exemption and the status line.
- `docs/guide/04-a-charting-session.md`, `docs/guide/08-hand-off.md`, `docs/guide/09-lifecycle.md`: Waiting steps, Off route as exclusions only, the status line; 08 routes waiting edits at hand-off; 09 states the line and prune exemption.
- `docs/reference/commands.md`: status and prune rows state the line and exemption.

Test commits from planning are untouched: 1858a28f (status case) and 7deea1f5 (prune case), each with its `Test-Change:` trailer. No test file changed in this pass. No deliberate break was needed: the planning red run already showed both kept cases red on the base for the missing behavior (`check-criteria-red-1797095962941-753566.log`, cited in plan.md).

## Proof results

Criterion 1 (kept case, `tests/status.test.ts`):
`akrogon run-check --name waiting-targeted -- sh -c '... bun test ./tests/status.test.ts ./tests/prune.test.ts -t "waiting steps"'` on the tree committed as 443b02e8: 2 pass, 0 fail. `check waiting-targeted: 0 /home/ivan/Work/infra/akrogon/issues/open/deferred-triggers/waiting-steps/implementation/check-waiting-targeted-1797096056028-763787.log`

Criterion 2 (recorded run): `akrogon run-check --name criteria2-after -- bun /home/ivan/Work/infra/akrogon/issues/open/deferred-triggers/waiting-steps/criteria2-record.ts check` printed `criteria2: same` at 443b02e8, rerun before review. `check criteria2-after: 0 /home/ivan/Work/infra/akrogon/issues/open/deferred-triggers/waiting-steps/implementation/check-criteria2-after-1797096151545-997545.log` (also green at `check-criteria2-after-1797096059137-765417.log` before the final commit, same code).

Criterion 3 (kept case, `tests/prune.test.ts`): same targeted run as criterion 1, head 443b02e8, green (above).

Criterion 4 (prose reading by the reviewing seat plus the literal recorded run): `akrogon run-check --name criteria4-literal -- sh -c 'grep ... shapes.md'` printed `literal: absent (no Pending heading, no pending step line)` at 443b02e8. `check criteria4-literal: 0 /home/ivan/Work/infra/akrogon/issues/open/deferred-triggers/waiting-steps/implementation/check-criteria4-literal-1797096138498-954240.log`

Format of changed source: `check waiting-format: 0 /home/ivan/Work/infra/akrogon/issues/open/deferred-triggers/waiting-steps/implementation/check-waiting-format-1797096135496-941292.log`

Verify on committed head 443b02e8 (`akrogon verify`, wall time minutes; the test leg ran about 4 minutes): `verify leaf 443b02e83487f91f00df9e48d1b4f3ff3d9c1ebd: green`, with `check-setup-1797096154233-1005256.log`, `check-format-1797096160655-1005256.log`, `check-typecheck-1797096166217-1005256.log` and `check-test-1797096408404-1005256.log` all exit 0 in the implementation folder. The verify test leg includes the two kept criterion cases plus their rerun-each pass over the changed test files.

## Known limitations

- Criterion 4's prose clauses are for the reviewing seat to read against design.md's binding items 1 to 4 and the 2026-12-12 correction; only the literal template part is machine-checked above.
- Stated limit from design.md: the skill text reaches doors only at the next release link, and until the release carrying this leaf is active, `akrogon prune` does not protect waiting steps.
