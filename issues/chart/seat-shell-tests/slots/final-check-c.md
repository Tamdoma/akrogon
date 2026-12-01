# Final check C: seat-shell-tests

no disagreement

Verified each correction against the live code:

- fix-shape.md:34 `isToolEntryDir(dirname(realpathSync(candidate)))` matches the literal interface (design.md:50), covers symlinked folder and symlinked bash-file cases of criterion 2 (brief.md:17), and realpath failures already fall into the existing try/catch at src/tool-cgroup.ts:106-110. My R1 is resolved; the implementer has one unambiguous instruction at design.md:42.
- fix-shape.md:35 dropping the tracing env change is correct: the wrapper is inert without AKROGON_SEAT_CGROUP (src/tool-cgroup.ts:31), and the tracing spawn explicitly passes `AKROGON_SEAT_CGROUP=` (tests/tool-entry-tracing.test.ts:29), so nothing observable leaks. Matches signpost 1a.
- fix-shape.md:36 unique unit name is required by criterion 1's nested child run; B reproduced the collision, so it is load-bearing, not scope creep.
- fix-shape.md:37 narrows criterion 1 to the exact-once test, consistent with the tracing drop.
