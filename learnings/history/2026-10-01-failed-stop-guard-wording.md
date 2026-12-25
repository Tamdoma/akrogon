# Explanatory wording in behavior tests

Date: 2026-10-01.
Case: failed-stop-guard, review B N1.

Evidence: tests/phase.test.ts adds a full recovery explanation as seatRefusal and requires it in stderr, alongside exit-code, state/history and Herdr assertions. The reviewed head was 4e9c31f5d65bfd38155829dba8470e119de5ac87. All 39 phase tests passed. The locked criterion explicitly required the sentence, so this was deferred as a nit rather than a repair.

Learning: define behavioral criteria around refusal, relevant reason and unchanged effects. Requiring explanatory prose verbatim makes a wording-only edit fail otherwise correct behavior tests. Reserve literal text assertions for commands, numbers and references consumed literally.

2026-12-01: rewritten against skills/check-issue/SKILL.md at release 6305f37da31b9527aed7220ba75420f5d424b98c, approved by Ivan Juras: check-issue.review:53 covers the test side; the criterion side is a charting rule no plan-issue or check-issue step states

2026-12-12: rewritten against /home/ivan/.akrogon/releases/7959d93afcc4827774a0f64c76de12c897bef8d0/skills/check-issue/SKILL.md § check.review at release 7959d93afcc4827774a0f64c76de12c897bef8d0, approved by Ivan Juras: the installed step covers the lesson only in part; the line's step citations were stale

2026-12-17: rewritten against /home/ivan/.akrogon/releases/e4a87d1efc3fc89763cbde21d5485540f4d1f4c8/skills/check-issue/SKILL.md § check.review at release e4a87d1efc3fc89763cbde21d5485540f4d1f4c8, approved by Ivan Juras: the wording-test rule moved from :59 to :57; the criterion side is still not stated by the step

2026-12-24, setup-failure-drop, review B N1. At 6a2a3b575e1631b45a853a43747cfe040c697f93, tests/harden-setup-drop.test.ts:155 requires the phrase `Refusing .env write` in stderr. The case passed in verification and all five repeats. Criterion 2 needs the error to identify the refused write. A wording change could break the test with the same refusal and preserved work. Check the reported paths and the effect on D without fixing the wording of the message.
