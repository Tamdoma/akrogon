# Merged: signposts-research

Returns: `slots/signposts-research-i1.md` [i1], `slots/signposts-research-r1.md` [r1]. A wrote no note.

## Carried

- P1. Check the answer key first: replay only faults a reader reproduced by running the product, and look at the original heads. [i1 M1, M6] [r1 F6, A2]
- P2. For each miss, find out whether B never tried the case, tried it and waived it, watched the wrong thing, or repaired half of it. A miss B already showed is not cured by more searching. [r1 F1, F2, A1]
- P3. Replay arms change one thing at a time: text, brief length, effort. [i1 M4] [r1 A2]
- P4. The repair change lands with the review change, never after it: more findings mean more repairs that nobody reads. [i1 M3]
- P5. One shared meaning of "proven" beats an addition in each stage. [i1 P2]
- P6. Fix leaves state the rule and not only the reported case. They are 188 of 248 leaves. [i1 M7]
- P7. A blocking probe result is reproduced from a state a user can reach, with its output quoted. [i1 L4] [r1 F5: a hand edit, a second job or an outside reader is a reachable state too]
- P8. Old faults beside the change need one stated owner. [i1 M8, L7]
- P9. Score by harm on the head that would land, count false blocks and minutes too. [i1 section 4] [r1 A3, P3]
- P10. No paid or live operation just to make a probe realistic, no full suite, no kept test per probe. [i1 L3, L5] [r1 L2]
- P11. Lifecycle text does not grow. A new sentence replaces an old one. [i1 L2, P6]
- P12. A small replay can reject a bad idea and cannot prove a near-zero escape rate. [r1 A4] [i1 section 4 item 5]

## Evidence

- Repairing against the fixer's own tests overfits: 21.8 % and 33.0 % of patches passing own tests fail hidden ones, 5.8 % with tests the fixer did not write. Ahmed et al. 2025, page. [i1 S3]
- Independent tests with a wrong expected result make repairs worse (61.2 % to 57.3 %). Tao et al., ExecCritic. [r1 S3]
- Asking a review agent to explore gains more per cost than more agents. CRBugBench 2026. [i1 S8] [r1 S6]
- 92 % of catastrophic failures came from wrong handling of non-fatal errors. Yuan et al. OSDI 2014, summary. [i1 S4]
- Nearly all failures need at most two changed factors. Kuhn et al. 2004, summary. [i1 S5]
- No controlled result was found for a fresh reader on the same repaired change at equal effort. [i1] [r1]

## Not carried

- A script that checks probe evidence exists for the reviewed head [i1 M5, L6]: extra moving part. The review record already holds the runs, and presence says nothing about whether they were the right ones.
- Keeping the post-merge review on one in five merges [i1 section 4 item 5]: against the seed decision, which ends that review. The same count can come from ordinary later bug reports.
- A second established repository sampled before rollout [r1 A4]: no such set of labelled faults exists, and building one costs more than reverting the text.
- A stated bound for repos with paid stages as its own rule [i1 M9]: `check.review` already launches no covered operation.
- Classifying 30 review files by kind of Fix [i1 M2]: replaced by reading the replay leaves' own reviews, which answers the same question on the leaves that matter.

## A's leaning

Change what counts as proven and what B does first, prove it by replay, and add a reader on repairs only if the replay shows repairs need one.
