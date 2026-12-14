# Fork: patch the lean door's quality losses

## Question

runs-r2 p1-p6 (Full autopilot): lean cheaper in all 6 ($61.24 against $74.77), blind-review losses lean 6, base 4. Which losses a lean change caused, and the smallest patch for each, without giving back the savings. Merged findings: slots/merged/quality-1.md.

## Findings

slots/merged/quality-1.md.

## Taken

Operator, 2026-12-14, verbatim: "Also, put some focus on the quality loss and where it has occured, we need to patch it. I like the cheaper process, but the quality shouldn't suffer."

Taken (door, within that instruction): one leaf with three text patches (research line back in the decision record; Open-first and every intake charted with an end marker; dropped lines named in the not-carried list); the bench counter fix in direct/bench/breakdown.py; after it merges, rerun p2 and p3 as pairs on the patched release to check the losses are gone. Seats as autopilot-lean.

## Charting proofs

Budget: n 0, m 0. Free observations, 2026-12-14, operator's local user, main at cf0aff80.

- Research line form: `sed -n 12p skills/chart-issues/assets/round.md` printed `Research: <tier · source with URL or path and the date read · one-sentence finding · what it changed in this question>`. Limits: the form only, not where a record places it.
- End markers: `sed -n 29p skills/chart-issues/assets/handoff.md` names `Closed` after a direct-route landing, `Held` after abandon and `Handed off` after lifecycle handoff; no rule names the marker for a chart with nothing to build (leaf review 3), so the leaf states it. Limits: text read only.
- Link and section-reference check: `bun test tests/docs-links.test.ts` passed, 18 tests, 0 fail. Limits: link and heading resolution, not rule meaning.

Correction 2026-12-14 (door, within the operator's "we need to patch it"): after p9's trace (slots/merged/quality-2.md), one more leaf, fix-readback: A reads back each edited passage from disk before marking a leaf-review finding fixed. The p9 loss it answers occurred in lean; base ran the same unchecked edit.
- fix-readback, 2026-12-14, main at d7f4151c: `sed -n 13p` and `sed -n 17p skills/chart-issues/assets/handoff.md` show the fix sentence ("A fixes every finding the task shows right, in the same files, then reruns its own audit, collision, preflight and presence checks on the changed files and sends nothing back to the consultants") and the outcome line (fixed, held or wrong in `slots/merged/leaf-review-<n>.md`); `sed -n 51p docs/guide/08-hand-off.md` mirrors the sequence; `bun test tests/docs-links.test.ts tests/docs-em-dash.test.ts tests/chart-shapes.test.ts` passed, 25 tests, 0 fail. Limits: text and checker state only, not the new rule's meaning.

Correction 2026-12-14, operator verbatim: "ok, do it. and then it's provably better, right? Speed is about the same?" Taken: one more leaf, noop-close. A note whose whole premise A proves false at Open from an inspected code line or commit closes there with its chart and that proof, with no consultant exchange. Ground: runs-r2 p3q, where the patched lean door spent $6.03 with B and C on a note whose line commit 20455420 had removed, against base $1.03 closing alone in p3, with 0 review losses either way.
- noop-close, 2026-12-14, main at 78065750: `sed -n 27p skills/chart-issues/SKILL.md` shows the Open-first rule ending "keep their own rules"; `grep -rn "Agent findings\|chat answer\|door-open" docs/guide` finds no guide copy; `bun test tests/docs-links.test.ts tests/docs-em-dash.test.ts tests/chart-shapes.test.ts` passed, 0 fail. Limits: text and checker state only, not the new rule's meaning.
- noop-close (after leaf review 5), 2026-12-14, main at 78065750: `sed -n 7p` and `sed -n 33p skills/chart-issues/assets/autopilot.md` and `sed -n 71p docs/guide/06-charting-mode.md` show the first-reply paragraph, the signposts record line and the guide's first-reply sentence as quoted in noop-close/design.md; `git show --stat 6a29a6db` restores the full-suite line removed by 20455420. Limits: text state only.
