# Brief: judge-by-substance

## What

Two rules in the seat instructions change, and one wrong result of them is undone.

- In `check.repair` slot B checks every finding of `review-C.md`, Fix or Nit, and decides by the Fix rules whether it is repaired.
- The full keep reason of an added test is written and judged in one place: `plan.md`, or `review-B.md` for a test B adds. The `Test-Change:` trailer keeps its short source and reason.
- The three harden steps that B removed in 16167945 are back in the suite, the strip step corrected.

## Why

On leaf harden-phase slot C listed a real fault as a Nit, and the rule "C's Nits are never repaired" let it land (Tamdoma/akrogon#230, the fault is now Tamdoma/akrogon#229). On the same leaf B removed three tests whose keep reasons were complete in `plan.md`, because the commit trailers left out one part (Tamdoma/akrogon#231). Since then nothing in the suite covers how a leaf enters `harden`, how slot D's commits are stripped, or how a lost D is dropped.

## Done-criteria

1. Someone who follows `check.repair` with a `review-C.md` at hand checks each finding on the code and judges it by the Fix rules of check-issue `## check.review`, documentation and criterion findings included. On the recorded harden-phase review that means: N2, a passing error that drops a working slot D, is taken as a Fix. A finding that does not hold on the code is declined in one line with its reason. N4, a sentence placed badly in repair.md, stays unrepaired. The reviewing seat decides this by reading the changed text against that review and records its reading in `review-B.md`.
2. Someone who follows `attack-issue` does not call a finding a Nit because it was confirmed by reading and not by a probe. The reviewing seat reads this too.
3. No instruction or guide page asks for the full keep reason in the `Test-Change:` trailer, and each place that states the keep rule names the same one home for it. The trailer's own form, `<exact path> <source and reason>`, is unchanged.
4. Someone who follows the review and repair rules decides these three cases so. A test with a complete reason in `plan.md` and a short trailer stays. A test file whose trailer is missing gets the trailer and stays. A test for which B names a kept test that catches the same failure is removed. The reviewing seat reads this against F10 of the harden-phase `review-B.md` and records its reading.
5. The guide and reference pages that say what B does with slot C's review, or where the keep reason goes, agree with the changed instructions.
6. The repo's `test` check goes red when a change does one of these: lets the last leaf of a finished issue land without its `harden` visit, no longer launches the retry by itself after slot D's commits were stripped, takes B's repair commit off after a later red landing, or leaves D's commits or files behind when a lost D is dropped. On the unchanged code it is green.
