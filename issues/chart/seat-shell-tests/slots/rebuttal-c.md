# Rebuttal C: seat-shell-tests

## D1: M2(A) and M2(C) are the same mechanism, not a fork.

Bun's `os.homedir()` reads the libc environment per call, which `process.env` writes never reach (that is why the preload uses libc setenv, tests/isolation.ts:60-62; probe: setting `process.env.HOME` in a running bun leaves `homedir()` unchanged). So `homePath()` read before the libc overwrite at tests/isolation.ts:68 already yields the caller's env HOME plus AKROGON_HOME — exactly what M2(C) proposes, no separate capture needed. The only live choice in M2 is whether `homedir()/.akrogon` gets added as B's second filter. That covers a `AKROGON_HOME=<scratch>` direct run, which the intake does not report and M2(B) already scopes as such.

## D2: M1(A,B) misreads 3a.

3a is the class #165 names: "direct test runs and the test wrappers realBash renders" (forks/signposts.md, Question 3a). Nothing in the intake implicates CLAUDE_CODE_SHELL, CLAUDE_CODE_TOOL_MEMORY_LIMIT, AKROGON_SEAT_PID, AKROGON_SEAT_CGROUP or AKROGON_TOOL_CGROUP, and after PATH and BASH_ENV are stripped those names are inert: the placement code only executes when a bash sources bash-env or runs the wrapper (src/tool-cgroup.ts:27-51), which leaked markers alone can never cause. The one env-sensitive consumer, `ownToolCgroup`'s AKROGON_TOOL_CGROUP fallback (src/tool-cgroup.ts:148-154), keys on the kernel cgroup first, which no env strip can change — the merged fog already says so. Five extra unsets are the per-case guarding 2a rejects; if a future seat kind's variable is shown to alter suite results, the strip list extends then, with evidence.

## D3: minor

M4 is coherent with the verified section only as an imperative ("passes" = must pass); as written it states tracing.test.ts:18 passes `env: process.env`, which the verified section says it does not. Worth one word ("must pass") so a reader does not implement the strip and declare tracing covered.
