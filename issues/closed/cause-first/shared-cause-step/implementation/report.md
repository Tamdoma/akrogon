# Implementation report: shared-cause-step

Mode: inline (`implement: inline`), plan holds `## Gap decisions` with no implementation steps. Implemented directly in code per the gap decisions. No workers, no sub-briefs, no new tests (plan: red run none, all criteria proven by reviewer B's reading).

## Refresh

- Before first unit: `git fetch origin --prune`, branch already at `origin/main`.
- Prior base and head: `fdcacec197567f2f7ac7d42c5f61c80b044dcabe` / `fdcacec1`
- New base and head after commit and re-check: `fdcacec197567f2f7ac7d42c5f61c80b044dcabe` (AKROGON_BASE from `akrogon config`) / `244c656b4ddee4d85f30b239d8580569ba5eed3d`
- Second refresh after commit: `git rebase origin/main` reported "Current branch shared-cause-step is up to date." No move.

## Changed files

- `skills/chart-issues/SKILL.md` (`## Drain`): two new paragraphs directly after the map paragraph, using the 2026-12-12 correction text verbatim in substance, fitting only to the section. Nothing else in `## Drain` changed.
- `skills/chart-issues/assets/questions.md`: opening paragraph loses its last sentence (the territory-map sentence); the `## Blind peer exchange` paragraph beginning "For the opening map" gains "A map brief points at the map paragraphs of SKILL.md `## Drain` and does not restate them."
- `skills/chart-issues/assets/autopilot.md`: new-chart proposal paragraph's "stays recorded only" gains the different-mechanism exception filed per `## Drain`; the paragraph beginning "Under autopilot every handed chart" gains "unless charting confirms one as a different mechanism, which is filed ([Drain](../SKILL.md#drain))"; the pass-end sentence in the paragraph beginning "CHART.md records the mode record" now names each report A filed and each different mechanism left unfiled with its reason, beside each report A closed. The "nothing is created for the proposed chart ... before the operator's yes" clause is unchanged.
- `docs/guide/04-a-charting-session.md` (`### 3. Territory map`): one bullet in "The map shows:" list, in the guide's plain register.

No other files changed. No test files changed, so no `Test-Change:` trailer applies.

## Commands run

- `akrogon config`: `implement: inline`, checks format/test/typecheck, `AKROGON_BASE: fdcacec197567f2f7ac7d42c5f61c80b044dcabe`.
- `akrogon verify` on head `244c656b4ddee4d85f30b239d8580569ba5eed3d`: green. Setup 0, format 0, typecheck 0, test 0 (test wall time about 8 minutes; it waited for `akrogon/one-implement-mode test` first). Receipt logs under `implementation/check-*-17970843*.log` and `check-test-1797084846245-2916511.log` in this folder.
- `akrogon run-check --name grep-map -- grep -rn "territory map" skills/chart-issues/`: exit 0, only `skills/chart-issues/SKILL.md:51` (the `## Drain` map paragraph) remains. Log: `implementation/check-grep-map-1797084849212-3340103.log`.
- `akrogon run-check --name grep-nothing -- grep -n "nothing is created for the proposed chart" skills/chart-issues/assets/autopilot.md`: exit 0, clause present unchanged. Log: `implementation/check-grep-nothing-1797084849332-3340379.log`.
- `akrogon run-check --name grep-pointer -- grep -n "map brief points" skills/chart-issues/assets/questions.md`: exit 0 at line 68. Log: `implementation/check-grep-pointer-1797084849442-3340082.log`.

## Proof per criterion

All four criteria are model-choice readings; the proof is reviewer B's reading against design.md. A's reading below is a done-criterion-to-text check for handoff, not the criterion proof itself.

- Criterion 1: B reads the two new `## Drain` paragraphs on head `244c656b4ddee4d85f30b239d8580569ba5eed3d`. A checked each stated part from brief criterion 1 against the inserted text (trace for reported and later-found defects, callers/copies and corrected-result use, in-scope test, Destination at cause, copied-rule fork, unreached site, Fog/open fork, model decides with reason and no shared file/error code/grep deciding, map lists outcomes/exclusions not callers, filing in every mode via `/seed-issue` from the owning repo's registered root with final two lines on the Off route line, failed-before-posting rerun once before the end marker, second failure / may-have-posted / no registered root named at handoff review or in closing lines).
- Criterion 2: B reads questions.md. Aiding grep above shows the territory-map definition only at SKILL.md `## Drain` line 51, and the pointer sentence present.
- Criterion 3: B reads autopilot.md. A checked both "recorded only" exceptions, the unchanged nothing-created clause (grep above), and the pass-end sentence.
- Criterion 4: B reads guide section 3. A checked the one added bullet.

## Known limitations and unverified criteria

- Unverified by design until B reads: the model-choice readings for criteria 1-4. No product run, build, or paid call applies (plan proof forms).
- Whether a future door applies the step well on a real chart is unproven and out of this leaf's scope, per plan.md.
