# Map C: seat-shell-tests

## Territory

`bun test` preloads `tests/isolation.ts` (bunfig.toml:3) in every worker. It rewrites HOME at tests/isolation.ts:68 and unsets the display names at :81-85 but passes PATH and BASH_ENV through. Seats wire agy by prepending the entry dir to PATH (src/seat.ts:328) and pi/codex through `BASH_ENV` (src/seat.ts:321). Both leak into the scope script because it spawns with `{ env: { ...process.env, ...env } }` (tests/tool-entry.test.ts:124-125); systemd-run then propagates them, so the unwired reference `r` and the PATH case `c` inherit host wiring. `realBash` filters only its own `<home>/tool-entry` (src/tool-cgroup.ts:99-116), so a test-rendered wrapper chains through the host wrapper when the host entry dir sits on PATH. Checked runs are already clean: `constructedEnv` filters the entry dir from PATH (src/run-check.ts:95-98) and never copies BASH_ENV (src/run-check.ts:59-71). The preload is the one remaining open channel.

## F1: where the strip lives

- O1 (recommended): capture the caller's `process.env.HOME` plus `AKROGON_HOME` at preload start, before the overwrite at tests/isolation.ts:68; filter host entry dirs out of PATH with `isToolEntryDir` (src/tool-cgroup.ts:90-95) and unset BASH_ENV, using the existing libc helpers (tests/isolation.ts:60-65). This one strip kills both observations: bash-env can only name the host file when it leaks, and every chained wrapper reaches the host only through the leaked PATH entry. Risk: strip order must precede the HOME rewrite; an entry dir belonging to a foreign non-seat home survives (outside the bug class). Invites nothing new: the preload already owns exactly this "same result whoever launches it" norm (tests/isolation.ts:76-80).
- O2: per-test filtering inside scopeScript. Rejected under 1a/2a: copies of the same logic in each test, and every future bash-spawning test must remember it.
- O3: filter foreign entry dirs inside `realBash` alone. Fixes the false-claim half only; `r` and `c` still resolve bash to the host wrapper on direct runs. Real defense-in-depth value is low because in production `refreshToolEntry` only ever runs with the host home (src/seat.ts:312).

## F2: what proves it

The suite passes today even while wrappers chain (no test inspects the rendered shebang). Cheapest sufficient addition: one assertion in tests/tool-entry-tracing.test.ts:7-14 that the shebang of the rendered wrapper (`#!/...` first line, template at src/tool-cgroup.ts:71-79) is not a path inside any tool-entry dir. Cost: one line plus the realpath trick already available in the same file.

## Q1: which HOME does the capture use when it differs from the OS account home?

`homePath()` resolves `AKROGON_HOME ?? resolve(homedir(), '.akrogon')` (src/config.ts:247-249). The captured env HOME is what seats actually resolve at start, so prefer it; running the suite under a foreign HOME is outside #165 either way.

## Q2: does any test outside the tool-entry files depend on inherited PATH keeping the wrapper?

Many tests build child envs by prepending to `process.env.PATH` (tests/batch.test.ts:342, tests/green-merge.test.ts:481). Their prepends land after the strip, so they are unaffected, but a sweep for fixtures that intentionally invoke a bare `bash` relying on interception is part of the green-suite proof rather than a separate audit.

## P1: capture-after-overwrite regression

Writing the filter after the HOME rewrite at tests/isolation.ts:68 captures the suite scratch home and strips nothing. Removed by loading-order discipline: read `process.env.HOME`/`AKROGON_HOME` into consts as the preload's first statements, and re-run the two #165 repro commands as proof.

## P2: green suite hides the false-claim half

Nothing fails when realBash chains, so a worker can land F1 with the wrapper half unfixed. Removed by the F2 assertion, which fails on main today under a wired shell.

## P3: drift lesson update

learnings/LESSONS.md:61 still reads "PATH leaks into verify and run-check". When the leaf lands, that line's remaining truth is the direct-run half; the leaf must rewrite or retire it and append the case to learnings/history/2026-11-27-agy-tool-entry-path-verify.md. Removed by making the lesson edit part of the leaf scope.

## Done criteria and proof

1. The two #165 repro commands (`PATH=...` and `BASH_ENV=...` prefixed `bun test tests/tool-entry.test.ts -t "exactly once"`) pass from the akrogon checkout. Proof: paste both outputs; deterministic per intake.
2. Full suite exit code and pass/fail test names identical across three launcher shapes: clean shell, agy PATH shape, pi BASH_ENV shape. Proof: retained output tails; cost is two extra local suite runs, no paid runs.
3. The F2 shebang assertion exists and fails on pre-fix main under a wired shell. Proof: run it once against the unfixed tree.
4. LESSONS.md:61 updated. Proof: diff line.

## Fog

- Whether systemd-run propagates arbitrary caller env beyond `--setenv` (tests/tool-entry.test.ts:117-125) is inferred from the #165 repro, not verified. It decides whether BASH_ENV reaches scopeScript at all; both repro commands resolve it empirically before implementation.
- No sweep of suites outside tests/ that spawn bash under a seat scope exists (intake names this uninspected). 3a bounds the fix to direct runs and rendered wrappers; a wider sweep is out of scope unless the green-suite proof exposes one.
