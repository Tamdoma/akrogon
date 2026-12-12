# Implementation report: hidden-process-hold

Base: `0870dafa3fc30078865375287cc3941bf9260be8` (origin/main at fetch; no rebase needed, AKROGON_BASE unchanged).
Head: `ed0b9363179dfc8c8f5c5a04d3b3ec5fffa83dbb` (tree; two trailer-only empty commits after it, `d76cdfdf` and `3b63ea2e`, carry citations the phase gate's trailer parser needs in a final trailer block, tree unchanged).
Refresh: `git fetch origin` at pass start and before the final verify; origin/main stayed at the base both times, so the branch never moved and no rebase ran.

## Changed files

- `src/transcript.ts`: `gone`/`refused` exported (one definition for both modules); `heldLockInodes` reads `locks` through `procRoot()`; new `harnessKind(pid)` (comm or argv0 basename) and `codexPlacements(pid)` (null on any doubt: not codex, no held lock, unstatable lock-folder entry, no/several rollouts for a held thread, `session_meta` payload.timestamp before the pid start from uptime + stat field 22 at USER_HZ 100, newest `session_meta`/`turn_context` record without an absolute `payload.cwd`, held-lock set changed on reread). `fromProcess`, `proc()`, `procStart` unchanged.
- `src/reconcile.ts`: `procScan` replaces `procTargets` internals: symlinked pid dirs followed by stat, refused (EACCES/EPERM) cwd/fd reads on a live non-zombie same-uid pid recorded as unknown apart from gone and readable targets (readable links still count). One memoized hold per `reconcile` pass, computed only at guarded sites after positive keeps: `removeWorktree` always, `dropChecked` only under a store/old root. Placed folders join the pid's targets; unplaced holding pids keep with `process <pid> (<comm>) unreadable` (comma-joined) clearing `removed once these processes exit or are placed by their own codex thread`. `reconcileHost` untouched (positive matches only).
- `tests/helpers.ts`: `cli()` defaults `AKROGON_PROC_ROOT` to the fixture proc root when the caller env omits it (plan G3).
- Test corrections (each with a `Test-Change:` trailer): planned-test type errors (errno code parse in `spawnHidden`; `liveTier` narrowing in the placement e2e); fd-churn case scans a fixture root symlinking the child's real pid dir instead of `/proc`; placement e2e adds the required `consultant` slot; `tests/tool-entry.test.ts` seat calls and one `tests/prune.test.ts` prune call pin `/proc` for real cgroup/cwd reads (plan G3).

## Criterion proof

Commits below are the head each run executed on (working tree at that commit for product runs; test-only commits after do not change product code).

1. Kept cases in `tests/reconcile.test.ts` (codex stand-in kept `process <pid> (codex) unreadable`; non-harness twin removed). Base half: plan red run on base `0870dafa` recorded in plan.md (`check-criteria-red-1797100540164-3195521.log`, candidate removed). Run: `akrogon run-check --name hidden-tests -- bun test ./tests/reconcile.test.ts -t 'hidden|held-lock set changed'` on `30576729`+test edits: `check hidden-tests: 0 .../check-hidden-tests-1797100765387-3223185.log`, 8 pass. Twin never-red subcase: deliberate break (hold any refused pid regardless of name) run with criterion 1's two cases on the same head: twin red (`expect(existsSync(worktree)).toBe(false)` received true), codex case green; break reverted before commit. `check hidden-break: 1 .../check-hidden-break-1797100771066-3226696.log`.
2. Kept case `an unplaced hidden codex holds every store worktree pass and spares temp and host sweeps` in the same hidden-tests run (exit 0): worktree, verify copy, store junk and old-root junk kept unreadable in one pass; leaf temp outside the roots removed; aged verify-pass folder and retired lock removed in the same state.
3. Kept cases `a placed hidden codex counts inside its newest rollout folder only` and `...folders containing each of its thread folders` in the same run (exit 0).
4. Kept cases `each placement doubt leaves a hidden codex unplaced until it clears` (no rollout, resumed thread, relative/missing/changed-shape newest cwd, id mismatch, unstatable entry) and `a held-lock set changed after the rollout read leaves a hidden codex unplaced` (FIFO rendezvous) in the same run (exit 0). No-held-lock subcase is criterion 1's kept case.
5. Kept case `candidates held by a hidden codex are removed after it exits` in the same run (exit 0).
6. Existing lock-route cases in `tests/door-reset.test.ts`: `akrogon run-check --name lock-route -- bun test ./tests/door-reset.test.ts -t 'lock route'`: `check lock-route: 0 .../check-lock-route-1797100775447-3227605.log`, 9 pass. One lock-to-rollout match: `lockTranscript` and `codexPlacements` both filter `rolloutFiles` by `rolloutId(path) === thread` in `src/transcript.ts`; no second matcher in `src/reconcile.ts`.
7. Paid recorded run, grant in readiness.yaml (standing, logged-in codex account). Budget in the run-check command: `AKROGON_SESSIONS=1 AKROGON_SESSION_MINUTES=5`; reason: longest green `kinds-tier` check_end in the main checkout timings is 77.285s, twice is 155s, budget 5 minutes for the one planned session. Two earlier attempts failed before any harness launch (missing `consultant` slot ZodError, then hc socket path over 107 bytes under the long run TMPDIR; short E2E root under TMPDIR fixed the second) and spent no session. Green run on `f3f98a0c`: `check codex-placement: 0 .../check-codex-placement-1797100865283-3260814.log`, 1 pass in 6.39s, 17 expects. Evidence `implementation/codex-placement/codex-placement.txt`: seat cwd `.../akr-e2e-engine-placement`, `-C` dir its sibling; codex pid 3261355 comm `codex`, cwd and fd reads EACCES; rollout `session_meta` and newest `turn_context` payload.cwd both the `-C` dir; `placed: [<dir>]`; absence record `{"left":[],"dirExists":false}`.
8. Recorded run: `akrogon verify` receipt green on `ed0b9363` (`verify leaf ed0b9363...: green`, test check `check-test-1797101263600-3649649.log`, 1698 tests) taken while hardened codex pids 2853866 and 4049486 were alive on the host (comm `codex`, cwd refused). First verify on `f3f98a0c` was red with 4 failures from the G3 default (1694 pass, 4 fail, ~151s suite): seat-bootstrap cgroup reads and prune's process scan needed real-pid reads; those cases now pin `/proc` (commit `ed0b9363`, targeted rerun `check-pin-fixes: 0`, 14 pass) and the rerun verify is green.

## Commands and results

- `bun run typecheck`: exit 0 after the planned-test type corrections (initially TS2345/TS2769 in the two planned test files only).
- Prettier check/write on the five touched files: clean (one reformat pass in `src/transcript.ts`).
- `akrogon run-check --name hidden-tests` (8 new cases): exit 0, cited log above. Wall time ~2s.
- `akrogon run-check --name hidden-break` (deliberate break, reverted): exit 1 by design, cited log above.
- `akrogon run-check --name lock-route` (9 cases): exit 0, cited log above.
- `akrogon run-check --name reconcile-full`: exit 1, 51 pass / 1 fail (fd-churn under real `/proc` held by a host codex); fixed by the fixture-symlink seam, rerun `--name fd-churn`: exit 0 (`check-fd-churn-1797100795665-3247160.log`).
- `akrogon run-check --name codex-placement` (paid, criterion 7): attempts 1-2 exit 1 before launch (logs `check-codex-placement-1797100815268-3249724.log`, `...1797100844321-3256467.log`), attempt 3 exit 0, cited log above.
- `akrogon run-check --name pin-fixes` (tool-entry + prune suites): exit 0, 14 pass.
- `akrogon verify` on `f3f98a0c`: red, test check 1694 pass / 4 fail (~151s suite time), log `check-test-1797101031079-3266845.log`.
- `akrogon verify` on `ed0b9363`: green (format 0, typecheck 0, test 0; test logs `check-test-1797101263600-3649649.log`).

## Limitations

None unverified. `src/AREA.md` keeps its reconcile veto summary unchanged per plan Docs (no doc affected); the new veto is recorded here and in code comments. Residues are those named in design.md Held disagreements.
