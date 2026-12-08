# Bun cpSync drops directory mtime (2026-12-08)

## Case

Leaf `state-home-scratch/scratch-sweep` (Tamdoma/akrogon#199). Done-criterion 1 and design binding items 2 and 6(a) required staging the newer `scratch-*` folder with `cp -a` from a backdated source so its `mtime` precedes `visit_start` while its `ctime` follows it, guarding the live-seat `ctime` check against copy tools (`cp -a`, `rsync -a`, `tar -x`) that backdate `mtime`. Both the recorded proof (`/tmp/scratch-sweep-proof.test.ts`) and the kept test (`tests/store-sweep-safety.test.ts`) replaced `cp -a` with `cpSync(src, dst, { recursive: true })` after `utimesSync(src, new Date(0), new Date(0))` and never asserted the resulting timestamps.

## Evidence

- Live probe on Bun 1.4.5: `cpSync(src, dst, { recursive: true })` and `cpSync(src, dst2, { recursive: true, preserveTimestamps: true })` both produced `dst.mtime === dst.ctime === now` (`2026-12-07T22:58:42.459Z`), ignoring `src`'s `1970-01-01T00:00:00.000Z` mtime. Real `cp -a` produced `dst.mtime = 1970-01-01T00:00:00.000Z` and `dst.ctime = now`.
- Deliberate break (`src/reconcile.ts:1464` changed from `stat.ctimeMs` to `stat.mtimeMs`): the old `tests/store-sweep-safety.test.ts` still passed 8/8 (`check fix1-old-on-broken: 0 .../check-fix1-old-on-broken-1796684730010-646372.log`).
- After switching to `cp -a` and asserting `mtimeMs < startMs < ctimeMs` (commit `3094aa2e`), the same deliberate break failed both the Criterion 1 recorded proof and the kept test (`check fix1-break-red: 1 .../check-fix1-break-red-1796684767974-655189.log`), and reverting the break passed 9/9 (`check fix1-green: 0 .../check-fix1-green-1796684779241-659327.log`).

## Abstract learning

When a test stages a filesystem timestamp distinction such as `mtime < threshold < ctime`, do not assume `fs.cpSync` preserves directory `mtime` (in Bun 1.4.5 it does not, even with `preserveTimestamps: true`). Invoke the real copy tool (`cp -a`) and assert the staged timestamp ordering (`mtimeMs < threshold < ctimeMs`) before invoking the code under test, and prove one deliberate `ctime -> mtime` break turns the test red.
