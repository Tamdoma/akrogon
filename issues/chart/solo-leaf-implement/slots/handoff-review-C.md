# Handoff Leaf Review — Slot C

Blocking defects only:

1. **Missing/corrupted verbatim binding decisions** (`added-test-gate/design.md:5-14`, `test-brake-e2e/design.md:5-14`, `test-step/design.md:19-28`): `### Test stacking (#187)` is blank, and `### Test step fit` contains a truncated `Carries` fragment (`` ` (locked, verbatim from #187). ``) instead of `## Taken`, violating `shapes.md:295-298,311`. **Fix:** Copy `forks/test-stacking.md:14-23` and `forks/test-step-fit.md:28-34` verbatim into all three `design.md` files.

2. **Criterion impossible under `requireNoIssueFiles`** (`test-step/brief.md:13`): *"Committing the tests and plan.md and moving the phase is one shell command."* `plan.md` lives in the registered checkout's `issues/open/...` folder, not the worktree; `src/phase.ts:426,583-592` refuses any `issues/` file committed on the leaf branch. **Fix:** Change to "Committing the planned tests (when any) and moving the phase is one shell command" (`plan.md` stays uncommitted in `leaf=`).

3. **Unowned cross-leaf trailer sentence** (`test-step/brief.md:5` vs `added-test-gate/brief.md:5,16`, `design.md:34`): `test-step` excludes all `Test-Change` trailer sentences, while `added-test-gate` lists only `check-issue`, `implement-issue`, and `brief-template` — leaving `skills/plan-issue/SKILL.md:55`'s trailer rule unowned (`standing-design.md:19`). **Fix:** Add `skills/plan-issue/SKILL.md` (`:55`) to `added-test-gate/brief.md:5,16` and `design.md:34`, or narrow `test-step/brief.md:5` to exclude only the three files `added-test-gate` owns.

4. **Missing `proofs` entry on live-run leaf** (`test-brake-e2e/readiness.yaml:20`): `proofs: []` while `brief.md:13` runs real paid seats on `tests/e2e/tier.ts`, violating `shapes.md:425,427`. **Fix:** Copy the `kinds.e2e.ts` charting proof from `implement-seat-restart/readiness.yaml:20-30`.

5. **Brief/design contradiction & missing slow-run rule** (`test-brake-e2e/brief.md:13` vs `design.md:37`): `brief.md:13` requires `plan.synthesis, implement and review` on real seats, while `design.md:37` leaves *"whether review needs a real B or the case stops after implement"* open. `brief.md` also omits `Repair scope and final proof:` (`shapes.md:429`). **Fix:** Align `brief.md:13` and `design.md:37` (and add `implement-seat-restart`/`b-only-review` to `blocked-by` if inline reset/B-only review are exercised) and add `Repair scope and final proof:`.

6. **Incomplete `sources` across completion owner** (`{added-test-gate,b-only-review,implement-seat-restart,test-step}/state.yaml.draft:6`): only `test-brake-e2e` carries `Tamdoma/akrogon#187`, violating `shapes.md:419` (every leaf under the owner carries its `sources`). **Fix:** Add `Tamdoma/akrogon#187` to `sources` on all five leaves.

7. **Contradicted code path & ephemeral `/tmp` input** (`test-step/design.md:66,72`): `:72` cites `src/turn.ts` for building `leaf=` prompts, whereas `src/turn.ts` has no prompt builder (`src/next.ts:780`, `promptFor` builds it); `:66` points to ephemeral `/tmp/.../new_skills.py` and `/home/ivan/Work/trials/tally-new/...` as starting files. **Fix:** Cite `src/next.ts` (`promptFor`) at `:72` and base `:66` on `skills/` at `AKROGON_BASE`.
