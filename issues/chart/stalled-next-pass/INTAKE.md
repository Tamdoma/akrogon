# Intake: stalled-next-pass

## Scope

A seat gets its next prompt promptly after a phase change: one `akrogon next` pass stops repeating the same reads while it holds the global lock.

## Provenance

- GitHub: Tamdoma/akrogon#228
- Operator: 2026-12-24 message 1 in the door

## Source: Tamdoma/akrogon#228

# next-step prompts stall for minutes: a next pass is slow while holding the global lock (suspected: merged-but-open leaves re-dispatch dependents, each check re-walks issues/closed)

Source: Tamdoma/akrogon#228
URL: https://github.com/Tamdoma/akrogon/issues/228

Origin repo: Tamdoma/frelm

Unverified intake.

## Observation

A leaf moved `check.review -> check.repair` at 2026-12-23T23:33:23Z and seat B sat idle without its next prompt for about 3 minutes. `akrogon next --wake`, started at that transition, held `~/.akrogon/.lock` the whole time at about 94% CPU. A second `next` waited on the lock. The prompt was then delivered.

One `akrogon next --wake` run afterwards under `bun --cpu-prof-md` took 391 s:

- about 183 s (47%): one blocked stretch under `withLock` (2 samples, read as waiting for the global lock behind other passes)
- about 113 s (29%): `blockDetail` -> `turn.ts:35` `closedLeaf` -> `state.ts` `leafFolders` -> recursive `readdirSync` of `issues/closed`
- about 62 s (16%): `repoInventory` (re-reading and parsing every leaf `state.yaml`), mostly from `discover` in `dispatchLeaf`, `dispatchDependents` and `sweep`
- about 10 s: `ownerKeeps` walking 264 worktrees

Repo sizes at the time: 78 leaf records under `issues/open`, 60 of them already merged, 646 `blocked-by` links of which 401 point outside `issues/open`; 191 closed leaves. A second registered repo has 994 closed leaves. One `closedLeaf` call on an idle machine with warm cache: about 1 ms (191 closed) and 9 ms (994 closed).

## Location

`akrogon next` / `next --wake`, installed release 1663625b: `src/next.ts` (`dispatchLeaf`, `sweep`, `dispatchDependents`), `src/turn.ts` (`blocked-by` check), `src/state.ts` (`closedLeaf`, `leafFolders`, `repoInventory`).

## Reproduction

In a repo with a large open epic holding many merged leaves and many closed issues, move any leaf to a phase that needs a new prompt and time `akrogon next`. Seen on every sample taken in this session; frequency over longer periods not measured.

## Expected behavior

A seat gets its next prompt promptly after a phase change. Reporter: a stall like this should not be possible.

## Urgency

Every `next` and `phase` in every registered repo waits on the same lock, so seats idle after each hand-off. The cost grows with closed issues and with the number of merged leaves still under an open epic. No workaround known besides waiting.

## Suspected cause

Supported by the profile and code, not proven by a fix:

1. `dispatchLeaf` returns `completed` for every merged leaf on every pass (`next.ts` ~1260), and `sweep` then calls `dispatchDependents` for it (~1464). A waiting leaf is therefore re-evaluated once for each of its merged dependencies, not once per pass.
2. Each evaluation re-reads all open leaf records, and for each dependency not under `issues/open` walks the whole `issues/closed` tree again (`closedLeaf`), with nothing cached across the pass.
3. All of this runs under the global lock, so passes queue behind each other.

View: agent (reporter asked for the cause). Read: `next.ts`, `turn.ts`, `state.ts`, `reconcile.ts` from the installed release, which matches the local akrogon HEAD; `origin/main` was not fetched or compared. Not inspected: a count of how many times `dispatchLeaf` runs per leaf in one pass, which would confirm or disprove point 1 directly.

Related reports: Tamdoma/akrogon#215 (closed; same pattern of a per-leaf re-read under the global lock, different file). Searched Tamdoma/akrogon, all states, "next global lock", "closedLeaf dispatch slow", "dependents closed leaves" (limit 8 each) and the filer's reports since 2026-12-22 (limit 30).

## Source: operator 2026-12-24 message 1

4 issues pulled. Full autopilot mode. Slot b consultant: pi gpt 6.3 astra high effort.

## Agent findings

- No counting seed decision: the seed scan at open printed none.
