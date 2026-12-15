# Report: no-github-login, implement (A)

Base: `6a0adadb51586c622efaa8e855f0ed77b4c4bde3`
Committed head: `24f5c2b667c10490ce9425cff6cec1c650e42d64`

## Changed files

- `tests/e2e/tier.ts`: `coreEnv` is exported, takes only `Pick<TierSession, 'name' | 'runtime'>`, and adds `GH_TOKEN: 'akrogon-e2e-no-github'`; `HOME`, `DBUS_SESSION_BUS_ADDRESS`, `XDG_RUNTIME_DIR` and the rest keep their values. Reason: the fixed invalid word outranks the keyring login for `gh` and git's `gh` helper for every core the tiers start (brief What/Why).
- `tests/e2e/watch-tier.ts`: local `coreEnv` spreads the exported `coreEnv` (imported as `tierCoreEnv`) with `{ name: session, runtime: coreRuntime }`, `corePath` and `home`, and keeps only `STANDIN_DIR` and `AKROGON_RUN_SLICE` (seven repeated entries removed). Reason: one shared rule; the watch core gains `AKROGON_HOME` from the shared env (brief What).

No docs changed: per plan `## Docs affected`, no doc names `coreEnv`, `GH_TOKEN` or the tier core env.

## Refresh

`git fetch origin && git rebase origin/main`: up to date, branch did not move (base `6a0adadb`, head `24f5c2b6`). `akrogon config` still prints `AKROGON_BASE: 6a0adadb51586c622efaa8e855f0ed77b4c4bde3`.

## Proof results

Driver file (outside the worktree, per plan G1): `/home/ivan/Work/infra/akrogon/issues/open/tier-no-github/no-github-login/recorded-run.test.ts`.

- Base red (from plan, unchanged worktree at `6a0adadb`), command `akrogon run-check --name criteria-red -- env AKROGON_E2E_ROOT=/var/tmp/akr-1000/5d20/14101eca/nogh-plan-root AKROGON_E2E_OUT=/var/tmp/akr-1000/5d20/14101eca/nogh-plan-out bun test --timeout=120000 <driver>`: exit 1, 1 pass, 2 fail, 4 expect calls, 4.57 s. Log: `implementation/check-criteria-red-1797326200480-3815284.log`. Quoted: `gh-api-user exit=0 status=`, `git-credential different and non-empty`, `akrogon-home=unset` (watch), `(fail) ... criterion 1`, `(fail) ... criterion 2`, `(pass) ... criterion 3`.
- Criteria 1, 2, 3 green on head `24f5c2b6`, command `akrogon run-check --name criteria-final -- env AKROGON_E2E_ROOT=/var/tmp/akr-1000/5d20/14101eca/nogh-final-root AKROGON_E2E_OUT=/var/tmp/akr-1000/5d20/14101eca/nogh-final-out bun test --timeout=120000 <driver>`: exit 0, 3 pass, 0 fail, 9 expect calls, 4.41 s. Log: `implementation/check-criteria-final-1797326562160-3844765.log`. Quoted: `gh-api-user exit=1 status=HTTP 401`, `git-credential same as fixed word` (both tiers), `akrogon-home=/var/tmp/akr-1000/5d20/14101eca/nogh-final-root/akr-e2e-nogh-home`, `agy-models exit=0`, `systemd-run exit=0`, `startTier leftovers=[]`, `startWatchTier leftovers=[]`.
- Criterion 3 deliberate break on head `24f5c2b6` (removed `HOME: homedir(),` from the shared `coreEnv`; name criterion3-break-final): exit 1, 0 pass, 3 fail, log `implementation/check-criterion3-break-final-1797326565603-3845539.log`. Quoted: `agy-models exit=1`, `(fail) startTier terminal > criterion 3`. Break reverted with `git checkout -- tests/e2e/tier.ts`; worktree clean. (An earlier break dropping `DBUS_SESSION_BUS_ADDRESS` stayed green on head `285b0b83`, log `implementation/check-criterion3-break-1797326316824-3831610.log`: clients fall back to `$XDG_RUNTIME_DIR/bus`, so the HOME break is the one used.)
- Criterion 4 green on head `24f5c2b6` after the break was restored, command `akrogon run-check --name watch-standin-shell-final-head -- env AKROGON_E2E=watch-live AKROGON_E2E_KIND=standin AKROGON_E2E_SHAPE=shell WATCH_TICK_SECONDS=10 AKROGON_E2E_ROOT=/var/tmp/akr-1000/5d20/14101eca/nogh-final-watch-root AKROGON_E2E_OUT=<leaf>/implementation/watch-standin-shell bun test --timeout=30000 ./tests/e2e/watch-live.e2e.ts --test-name-pattern standin`: exit 0, 1 pass, 0 fail, 46 expect calls, 90.04 s (wall time, minutes size). Log: `implementation/check-watch-standin-shell-final-head-1797326659703-3846350.log`. Read-back: `/run/user/1000/akr-e2e-watch` and `~/.local/state/herdr-core/akr-e2e-watch` absent; `/run/user/1000/akr-e2e-watch.lock` kept by design.
- Criterion 4 deliberate break on head `24f5c2b6` (passed `runtime` instead of `coreRuntime` to the shared core env in the watch tier; name watch-standin-shell-break-final): exit 1, 0 pass, 1 fail, 71 ms, log `implementation/check-watch-standin-shell-break-final-1797326567653-3846171.log`. Quoted: `EEXIST: file already exists, symlink ... at startWatchTier`, `(fail) watch standin cell`. Break reverted with `git checkout -- tests/e2e/watch-tier.ts`; worktree clean; the leftover session state/runtime from that failed setup was removed by the following green cell's `holdSession` recovery and read back absent.

## Checks (`akrogon verify`)

Head `24f5c2b6`, `akrogon verify` run from the leaf worktree, wall time 2 m 45 s (minutes size): `verify leaf 24f5c2b667c10490ce9425cff6cec1c650e42d64: green`.
- setup: 0, `implementation/check-setup-1797326661214-3849758.log`
- format: 0, `implementation/check-format-1797326664542-3849758.log`
- typecheck: 0, `implementation/check-typecheck-1797326667529-3849758.log`
- test: 0, `implementation/check-test-1797326826150-3849758.log`

An earlier `verify` on pre-amend head `285b0b83` went red on format (Prettier wanted the `coreEnv` signature on one line, `implementation/check-format-1797326529292-3843561.log`); Prettier was run on the two changed files and the commit amended to `24f5c2b6`, then all proofs and `akrogon verify` were rerun on the new head.

## Deliberate-break restore evidence

After every break, `git status --short` was empty and head stayed `24f5c2b667c10490ce9425cff6cec1c650e42d64`; the green driver and watch-cell runs above were made on that clean head.

## Known limitations and unverified criteria

- No paid tier runs were made (per design: free proofs only). The paid cells get the fixed `GH_TOKEN` through the same two functions.
- Per design exclusions, the land service, verify service and akrogon calls nested in run-check still drop `GH_TOKEN` and can reach the login (`src/land.ts`, `src/verify.ts`, `src/shell.ts` `credentialEnv`); ssh to GitHub, Discord, connectors and Chrome stay reachable from a tier. This leaf does not block them and does not claim they are blocked.
- The `Live tier review (2026-12-13)` lesson stays in `learnings/LESSONS.md` per design.
