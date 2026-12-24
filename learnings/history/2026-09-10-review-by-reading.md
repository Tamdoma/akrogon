# Review by reading missed reproducible defects

Case: bootstrap/command check.review, 2026-09-10, first hand-driven leaf.

Evidence: review-A.md verdict nits with five nits, none a defect. review-B.md verdict fix with three defects (merge recovery racing a live merge pass, a queued working event consuming an attempt, herdr agent names colliding across repos), each reproduced in a temp repo with printed output. Same leaf, same diff, same time.

Learning: a review that only reads the diff and the passing suite does not find behavior defects in dispatch and recovery code. Reproducing one path the suite does not cover did. Watch the next two leaves before making this a rule in check-issue.

2026-12-01: rewritten against skills/check-issue/SKILL.md at release 6305f37da31b9527aed7220ba75420f5d424b98c, approved by Ivan Juras: check-issue.review:26 asks for a concrete scenario but not an uncovered path, and :51 makes a handcrafted reproduction alone a Nit

2026-12-12: rewritten against /home/ivan/.akrogon/releases/7959d93afcc4827774a0f64c76de12c897bef8d0/skills/check-issue/SKILL.md § check.review at release 7959d93afcc4827774a0f64c76de12c897bef8d0, approved by Ivan Juras: the installed step covers the lesson only in part; the line's step citations were stale

2026-12-17: rewritten against /home/ivan/.akrogon/releases/e4a87d1efc3fc89763cbde21d5485540f4d1f4c8/skills/check-issue/SKILL.md § check.review at release e4a87d1efc3fc89763cbde21d5485540f4d1f4c8, approved by Ivan Juras: the handcrafted-reproduction rule moved from :55 to :53; the step still does not ask for a run of an uncovered path
