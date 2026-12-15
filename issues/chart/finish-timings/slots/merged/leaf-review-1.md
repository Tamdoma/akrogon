# Merged: leaf-review-1

Returns: f1, s0, x7 (key slots/keys/leaf-review-1.b64). Files: finish-timings / finish-wake-rows, 2026-12-15.

- Criterion 1 claims the whole pass, but the scratch sweep can do its own full read. [f1 F1] fixed: brief 1 limited to `finish` and to a pass with no scratch folder, design note added.
- Criterion 2's first sentence is false for re-prompts. [f1 F2] fixed: brief 2.
- The replay mark names the new A address, which ends the replacement and starts another. [s0 F1, x7 1] fixed: design setup, brief 2 asks that the seat is kept, probe rerun with the planning address (forks/reader.md `## Charting proofs`).
- The `zod` path conflicts with the standing recorded-run line. [f1 F3, x7 2] fixed: design uses src/state.ts and JSON.parse, shown by the rerun probe.
- Helper list short, `isPlan` fits one slug. [f1 F4] fixed: design.
- Proof commands lack `--holder`. [f1 F5] fixed: readiness.yaml.
- Two standing signposts have no home, 1a and 5a no exclusion. [x7 3] fixed: design `### Session signposts`. The rejected options stay out: the part asking for them is wrong, because the picks bind and the rejected ones change nothing the builder does.
- File name and path guard, stderr, trailing newline. [x7 4] fixed: design.

No fix changed the tree or the scope.
