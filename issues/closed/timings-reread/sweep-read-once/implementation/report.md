# Implementation report: sweep-read-once (slot A, implement)

## Change

- `src/reconcile.ts` only (commit `94fd58a97251e8016ad5c8c271bb93280ee76706`): in `reconcileHost`'s scratch sweep, `readTimings(repo.root)` moved from once per unfinished non-direct leaf to once per repo. `timings` is scoped to the `for (const repo of repos)` iteration and assigned with `timings ??= readTimings(repo.root)` only when the first leaf past the `finished`/`direct` checks needs it, so a repo with no candidate reaching the sweep or no eligible leaf is never read. The cached value is the repo's whole `TimingEvent[]` (empty array preserved by `??=`); the per-leaf `visit_start` filter, `.map(ts).sort()[0]` and `Date.parse` are unchanged. No test file changed, no kept test joined the suite (fixed bug, recorded-run proof, per plan gap decisions). No doc changed: kept paths, reasons and statuses are unchanged, and `learnings/LESSONS.md` keeps its line because `src/next.ts` still re-reads per reset-marked leaf (separate leaf, per design).

## Refreshes

- Refresh 1 (before coding): fetched `origin` (no error). Prior base/head `31464a4cde66c650f6875cf2a5132162ea22e41f` (no leaf commits yet) rebased onto `origin/main`; new base/head `5b2480a92a7835a08306cefc137beee7d6fa5972`. `git diff 31464a4c..origin/main` touches neither `src/reconcile.ts`, `src/timing.ts`, `tests/store-sweep-safety.test.ts`, `tests/helpers.ts` nor `tests/hc-fixture.ts`, so the plan's base red run on `31464a4c` stands for this base. `AKROGON_BASE` after refresh: `5b2480a92a7835a08306cefc137beee7d6fa5972`.
- Refresh 2 (after commit, before verify): fetched `origin` (no error), `origin/main` unchanged at `5b2480a92a7835a08306cefc137beee7d6fa5972`, branch already up to date at head `94fd58a97251e8016ad5c8c271bb93280ee76706`. No commits before or after this refresh changed.
- Setup before dependency-using proofs: `flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c 'bun install --frozen-lockfile --backend=copyfile'` (no changes). No paid or live run, no grant use, no missing `Missing:` input.

## Base red (from plan.md, quoted there)

On base `31464a4cde66c650f6875cf2a5132162ea22e41f`: `RECORDED c1 warnings=2 ... keptReason=live seat of unfinished leaf akrogon-qbgC52/beta-one started before the folder ctime passCode=0`; `RECORDED c3 warningsRepo1=2 warningsRepo2=1 ... gammaReason=live seat of unfinished leaf akrogon-1GOJ2v/gamma-four started before the folder ctime betaReason=live seat of unfinished leaf akrogon-3gSFOH/beta-four started before the folder ctime passCode=0`. Log: `implementation/check-criteria-red-1797285763890-1828059.log` (check exit 1).

## Done-criterion proofs (recorded run, committed head `94fd58a9` on base `5b2480a9`)

Command: `akrogon run-check --name criteria-committed -- bun test /home/ivan/Work/infra/akrogon/issues/open/timings-reread/sweep-read-once/recorded-sweep-read-once.test.ts` → `check criteria-committed: 0 implementation/check-criteria-committed-1797285934096-1846281.log`, 4 pass, 0 fail.

- Criterion 1: `RECORDED c1 warnings=1 removedExists=false keptExists=true keptReason=live seat of unfinished leaf akrogon-P6fvgv/beta-one started before the folder ctime passCode=0`. Same kept/removed paths and beta-one reason as the base quote, one read instead of two.
- Criterion 2: `RECORDED c2a warnings=0 passCode=0` (eligible leaves, no candidate) and `RECORDED c2b warnings=0 candidateExists=true passCode=0` (candidate, only finished/direct leaves). Both zero on base and head, as planned.
- Criterion 3: `RECORDED c3 warningsRepo1=1 warningsRepo2=1 removedExists=false keptByGammaExists=true keptByBetaExists=true gammaReason=live seat of unfinished leaf akrogon-HlD9Po/gamma-four started before the folder ctime betaReason=live seat of unfinished leaf akrogon-nGaWZu/beta-four started before the folder ctime passCode=0`. Same paths and named-leaf reasons as the base quote (second repo's gamma-four, first repo's second leaf beta-four), one read per repo.
- Kept suite case: `akrogon run-check --name store-sweep -- bun test ./tests/store-sweep-safety.test.ts` on the fixed code → `check store-sweep: 0 implementation/check-store-sweep-1797285925563-1844702.log`, 8 pass, including `an unfinished leaf with a live seat keeps a scratch folder newer than its start while an older one is swept`. The same file also passes under `akrogon verify` below.
- An earlier run of the recorded file on the same code before committing (`criteria-green`, exit 0, `implementation/check-criteria-green-1797285889825-1839799.log`) quoted the same warnings and paths.

## Deliberate breaks (criterion 2 and 3 never-red assertions, per plan gap decisions)

Each break ran the recorded file once through `akrogon run-check` and was reverted before committing; the committed diff contains no break marker (`grep BREAK src/reconcile.ts` empty).

- Break A, eager per-pass read (temporary `for (const repo of repos) readTimings(repo.root);` before the scratch block): red as required — `RECORDED c2a warnings=1`, `RECORDED c2b warnings=1`, both expected 0; c1/c3 also red at warnings 2 (`check break-eager: 1 implementation/check-break-eager-1797285898058-1841025.log`, 0 pass, 4 fail). Restored.
- Break B1, slug filter dropped (earliest `visit_start` of any leaf): stayed green (`check break-wrong-leaf: 0 implementation/check-break-wrong-leaf-1797285902495-1842193.log`) because the first guarding row still named the right leaf, so it proves nothing and was replaced.
- Break B2, wrong-leaf start (temporary `event.slug !== leaf.state.slug`): red as required — c3 `removedExists=true` (expected false), `betaReason=live seat of unfinished leaf akrogon-JIoHNu/alpha-four started before the folder ctime` (expected beta-four), `gammaReason=no start recorded for unfinished leaf akrogon-7PKPAh/gamma-four`; c1 red with alpha-one named instead of beta-one (`check break-wrong-leaf2: 1 implementation/check-break-wrong-leaf2-1797285913122-1843384.log`, 2 pass, 2 fail). Restored.

## Verify

`akrogon verify` in the leaf worktree on committed head `94fd58a97251e8016ad5c8c271bb93280ee76706`: `verify leaf 94fd58a97251e8016ad5c8c271bb93280ee76706: green` (setup, format, typecheck, test all exit 0; logs `implementation/check-{setup,format,typecheck,test}-1797285*.log`). Wall time 2m45s. No `merge_checks` run (none configured; land run owns them). No red check, so no retry, known-red or filing step applied.

## Limitations

- Per design, the repo's one read governs every leaf of that repo for the pass, including an empty result after a read error; equivalence with the base is claimed only for the same file contents, not for a file that changes or fails between reads.
- `src/next.ts` `dispatchSlot` still calls `readTimings` once per reset-marked leaf; untouched here, filed separately, and the lesson line stays.
- No criterion is unverified.
