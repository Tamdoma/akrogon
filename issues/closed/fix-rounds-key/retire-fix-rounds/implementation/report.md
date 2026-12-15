# Implementation report: retire-fix-rounds

Base: 2bfbb5947448dae1eaea255c0f6873528c9ed4b5 (origin/main at pass start and at end; refresh fetched and found HEAD already on that base, no rebase move)
Head: 04912a32cc6fdcfc2299286d6d8f24218e8e25eb ("Retire repo fix_rounds setting", no co-author)

## Changed files

- `src/config.ts`: removed `fix_rounds` from `repoSchema`; `parseRepoConfig` now also drops `fix_rounds` on read via `withoutKey`, like `rebuttal` and `implement`. Covers criteria 1, 2 and 3 through the one read path (`readRepo`, `initialize`, `effectiveConfig` defaults).
- `tests/config.test.ts`: the combined config case keeps `fix_rounds: 2` in its input file and now expects its absence in the repo and outside views; the false `fix_rounds: 0` refusal expectation is removed. (`Test-Change:` trailer on the commit.)
- `tests/retired-debate.test.ts`: legacy case keeps `fix_rounds: 2` in the input, now asserts the key absent while `grounding: 'none'` survives.
- `tests/phase.test.ts`: two cases lose their repo `fix_rounds: 1` config line and configured-count wording; the second now starts at leaf count 3 and expects 4 with no failure. Leaf counter behavior unchanged.
- `skills/init-akrogon/SKILL.md`: proposal template loses its `fix_rounds` line.
- `docs/guide/02-set-up-a-repo.md`: repo settings list loses `fix_rounds`.
- `docs/reference/config.md`: `fix_rounds` table row and example line removed.

Not touched: leaf `state.yaml` `fix_rounds` counter and its readers, per design.

## Proof per criterion

1. Recorded run, red on base per plan.md (both printed the key), green after. Command: `akrogon run-check --name criteria-green -- bun test /home/ivan/Work/infra/akrogon/issues/open/fix-rounds-key/retire-fix-rounds/recorded-criteria.test.ts` on the tree committed as 04912a32: `check criteria-green: 0` (implementation/check-criteria-green-1797335025355-3190741.log). Lines: `C1 repo: PASS code=0 fix_rounds=null`, `C1 outside: PASS code=0 fix_rounds=null`. Kept test support: `config combines defaults and repo values` passed in the targeted run below.
2. Same recorded run: `C2 load-zero: PASS code=0 remote="upstream" default_branch="trunk"`, `C2 unknown-refused: PASS code=1 names_batch_limit=true`. Kept tests: the unknown-key refusal (`batch_limit`) stays in the config case; the retired-debate legacy case passed targeted.
3. Same recorded run: `C3 init-existing: PASS code=0 fix_rounds=null`, `C3 init-from: PASS code=0 fix_rounds=null`.
4. Diff reading plus grep: `grep -n fix_rounds` over the three files returned no lines (grep exit 1), log implementation/check-docs-grep-1797335235625-3670821.log.
5. Kept phase tests: targeted run of `review fix routes to check.repair, B hands to A, rechecks only B, permits operator restart` and `check.fix request moves and increments at any round count` passed; the full suite (including status and log counter tests) passed under `akrogon verify`.

## Commands run

- `akrogon run-check --name criteria-green -- bun test <recorded-criteria.test.ts>`: exit 0, log above. First targeted attempt without `./` file paths was refused by the suite guard (exit 1, implementation/check-targeted-1797335028569-3191055.log) and rerun corrected.
- `akrogon run-check --name targeted -- sh -c 'bun test ./tests/config.test.ts -t "config combines defaults" && bun test ./tests/retired-debate.test.ts -t "legacy rebuttal" && bun test ./tests/phase.test.ts -t "hands to A, rechecks|at any round count"'`: exit 0, 5 tests passed (implementation/check-targeted-1797335031983-3191203.log).
- `akrogon run-check --name docs-grep`: exit 0, no `fix_rounds` lines in the three doc files.
- `akrogon verify` on 04912a32: green. format exit 0, typecheck exit 0, test exit 0 (implementation/check-test-1797335232188-3194426.log). Wall time about 3 minutes for the test check.

## Known limitations

None. Criterion 4 rests on the reviewing seat reading the diff, as the design assigns; the grep above is supporting evidence only.
