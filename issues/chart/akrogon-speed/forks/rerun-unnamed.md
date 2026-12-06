# Rerun of an unnamed failure inside a describe

## Question

1. Where is a failure named `<describe> > (unnamed)` fixed so the merge rerun stops crashing?
   - 1a (recommended) In akrogon's title normalization (src/flaky.ts `scanBunOutput` and the duration line reader): a title whose last segment is `(unnamed)` reads like a bare `(unnamed)`, `(unnamed) <script>` when a script chain is known. Every reader (rerun, flaky, known-red) sees one form.
   - 1b In the framework's rerun script, which would then look up the describe's file.

### Carries

- forks/scope.md `## Taken` (K3 is a leaf).

## Findings

- Research: better-than-training · src/flaky.ts lines that map `title === '(unnamed)'` (three readers), src/verify.ts `named` and the rerun gate (`failures.length > 3`, `(no test name)` excluded), framework .claude/hooks/scripts/rerun-named-failures.ts (accepts `(unnamed) <script>`, throws "no framework:verify bun test script holds a file naming" otherwise), read 2026-12-06 · the throw is akrogon's naming, not the framework's script · it set 1a.
- A, verify-runs.jsonl framework merge scope since 2026-12-01: 11 failures named `<describe> > (unnamed)` (e.g. "resume from a stopped run > (unnamed)") against 3 already in `(unnamed) <script>` form. C: 4 merge runs bounced unedited in Dec 1-6 for this.

## Taken

A's pick 1a (Semi-autopilot, 2026-12-06).

Binding decisions:
- A failing title whose last ` > ` segment is `(unnamed)` is named exactly as a bare `(unnamed)` title is today: `(unnamed) <last script of the chain>` when the line carries a chain, `(unnamed)` when it does not. One helper serves every reader in src/flaky.ts that normalizes `(unnamed)` today.
- No change to the rerun gate, the rerun cap or the framework script.

Reason: akrogon owns the failure-name contract the rerun script consumes (`(unnamed) <script>`), so fixing the name in one place fixes rerun, `akrogon flaky` and known-red for every repo. Rejected 1b: a second reader of bun's describe format in a consumer repo. No dissent.

## Charting proofs

Budget: free (no paid launch); probes run by A on this host, 2026-12-06, akrogon 0e4f8aa9, bun 1.4.5.

- P1 akrogon names the failure in the crashing form. Command: `bun -e "import {scanBunOutput} from './src/flaky.ts'; ..."` over framework issues/open/lean-tests/test-trim/deploy-trim-area/implementation/check-verify-1796546669050-297735.log (merge run 074f83ce, 2026-12-06). Observed: `names: ["end offer gone via the CLI > (unnamed)"]` while the log line carries the chain `test:emdash-conversion | (fail) end offer gone via the CLI > (unnamed)`. Cleanup: none (read only). Limits: one log; the other 10 recorded names of this form are read from verify-runs.jsonl, not re-scanned.
- P2 the framework rerun refuses that form. Command: `AKROGON_RERUN_NAMES=<file holding "end offer gone via the CLI > (unnamed)"> bun .claude/hooks/scripts/rerun-named-failures.ts` in the framework root. Observed: exit 1, `no framework:verify bun test script holds a file naming: end offer gone via the CLI > (unnamed)`, before any test ran. Cleanup: scratch names file only. Limits: proves the refusal, not a rerun.
- P3 the target form reruns. Recorded runs, framework verify-runs.jsonl: 91606ba7 (2026-12-05, first leg `(unnamed) test:emdash-conversion` among 3 names, final exit 0), 7e92929f (2026-11-25, `(unnamed) test:emdash-routes`, exit 0), 78bab54c (2026-11-24, exit 0). Limits: a green rerun depends on the test; the leaf proves only that the name reaches the rerun in the accepted form.

Correction 2026-12-06 (A's, after slots/final-check-D.md R4, -B.md, -C.md): the failure name stays as today; only the rerun names file changes.

Why: D showed the 1a rename merges distinct failures (`base scenario > (unnamed)` and `new scenario > (unnamed)` in the same script both become `(unnamed) test:a`), so `knownRedReceipt` in src/verify.ts, which accepts when every head name appears among the base names, could excuse a new head failure with an unrelated base one; B showed the rename would also drop these titles from `akrogon flaky` and old rows would carry a second name; C showed the rerun's own output is unchained, so `still` would stop matching. Keeping the identity and projecting only the rerun selector removes all three.

Binding decisions (replace the list above):
- `failures`, `timeouts`, `durations`, flaky and known-red keep today's names, `<describe> > (unnamed)` included.
- When the merge rerun writes its names file (src/verify.ts `commandRow`), a failure whose last ` > ` segment is `(unnamed)` and whose output line carried a script chain is written as `(unnamed) <last script of that chain>`, once per script; all other names are written as today. Open for the plan: how the scan hands the chain of each failing name to `commandRow` (src/flaky.ts `scanBunOutput` already holds it per title).
- The rerun comparison (`still`, `finalFailures`) keeps matching on the unchanged names.
- No change to the rerun gate, its cap or the framework script.

Correction 2026-12-06 (A's, after the leaf review slots/leaf-review-B.md, -C.md, -D.md):
- One title can fail under several scripts (`scanBunOutput` dedupes names with a Set): the scan hands each failing name the set of scripts it failed under, and the names file holds `(unnamed) <script>` for every such script, so a still-red script is never left out (D: a one-script map can rescue a still-red leaf).
- The names file holds each `(unnamed) <script>` line once, whether it came from a bare `(unnamed)` failure or a projected `<describe> > (unnamed)` one.
- On a rescue the first leg's names sit in the row's `rerun.failures` (src/verify.ts `commandRow`); only a red second leg keeps top-level `failures`.

Correction 2026-12-06 (A's, after the corrected-draft check slots/final-review-B.md, -C.md, -D.md, adopted as the check proposed it):
- Each criterion case stays within the unchanged rerun gate (at most 3 names): the mixed case splits into two runs. (B,C,D)
- A title that failed both on a chained line and on an unchained line gets its script selectors and its original title in the names file, so a green script alone cannot rescue the unchained failure. (D)
- The first leg's names are asserted in `rerun.failures`, which holds them whenever the rerun ran. (D)
