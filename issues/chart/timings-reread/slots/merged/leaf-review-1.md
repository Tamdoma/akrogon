# Merged: leaf-review-1 (timings-reread / sweep-read-once, 2026-12-14, labels d3, f9, j5; key slots/keys/leaf-review-1.b64)

- Read-count observable wrong: a malformed JSON line also warns from wakeRow in a next pass (N+1, 1 instead of 0); module spy cannot see the child-process cli; unseeded timings file gives vacuous zeros [d3 F1, f9 3, j5 F2]: fixed. Design names a valid-JSON non-wake line (`{"kind":"probe"}`), seeded in every setup, repo paused; criteria count scratch-sweep readTimings calls.
- No proof reaches a second leaf's own start or a second repo's file; repo-scope hoist or caching a filtered start would pass [d3 F2, f9 4]: fixed. Criterion 3 and the design require a two-repo, two-leaf recorded run with decisions depending on both; Change bullet scopes the cache to one repo's whole TimingEvent[].
- Criterion 2's second setup lacked a scratch candidate [d3 F3, j5 F2]: fixed.
- Lesson retirement impossible while next.ts dispatchSlot finish keeps the pattern [d3 F4, f9 1]: fixed by O1. Criterion 4 and learnings/ ownership dropped, binding decision recorded; the site filed as Tamdoma/akrogon#215.
- Excluded list omitted verify.ts and misdescribed next.ts [f9 5, d3 F4]: fixed.
- Memo-beside-inventoryOf option outside owned surface [d3 F5]: fixed, option dropped.
- Criterion 3 named a test file and title [d3 F6]: fixed, moved to the design's proof paragraph.
- Throwaway .ts script importing test helpers exits 1 under run-check (tests/isolation.ts) [f9 2]: fixed. Design names a `*.test.ts` file run via `akrogon run-check -- bun test /abs/path`.
- Standing-design path cites a prune-eligible release [f9 6]: fixed, path now ~/.akrogon/current.
- Read-error equivalence: one read's result, empty on error, now governs every leaf of the repo [j5 F1]: fixed, stated in the design; equivalence claimed for the same input only.
