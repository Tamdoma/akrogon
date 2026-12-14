# Design: quality-patches

## Binding decisions, verbatim

From issues/chart/autopilot-lean/forks/quality.md:

## Taken

Operator, 2026-12-14, verbatim: "Also, put some focus on the quality loss and where it has occured, we need to patch it. I like the cheaper process, but the quality shouldn't suffer."

Taken (door, within that instruction): one leaf with three text patches (research line back in the decision record; Open-first and every intake charted with an end marker; dropped lines named in the not-carried list); the bench counter fix in direct/bench/breakdown.py; after it merges, rerun p2 and p3 as pairs on the patched release to check the losses are gone. Seats as autopilot-lean.

Locks this leaf works inside, verbatim from issues/chart/autopilot-lean/forks/signposts.md (taken 2026-12-12, picks 1a 2a 3a 4a 5a 6a):
- 3a: "Blind steps, relabelling and no prose caps stay locked."
- 4a: "The round's format follows its reader. When A answers, it writes a decision record: the question, each option with its reason and cost, the evidence lines, the pick, the rejected options and any consultant dissent. No drawings, no rewrite, no challenge check. When you answer (No autopilot, and the signposts under Semi-autopilot), the full round stays." This leaf adds the per-question research line to that record and keeps its exclusions.
- 6a, door's reading: "No autopilot keeps what the operator sees and decides."
- issues/chart/autopilot-lean/forks/no-autopilot-reach.md: "No trigger loading in any mode. No autopilot reads every rule it reads today at its phase."

Standing design: /home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md applies to this leaf.

Proof order: the reviewing seat's reading for rule text (no script judges meaning); the repo's test check for links and section references (tests/docs-links.test.ts covers skill Markdown; tests/docs-em-dash.test.ts covers the guide pages). No live run in the leaf. tests/e2e/door-reads.e2e.ts, a paid tier run outside the test check, asserts handoff.md, round.md and autopilot.md are not read before the first exchange; the leaf keeps that true by adding no link to them in `## Open` and is not required to run it. Whether the losses are gone is measured by the door rerunning bench pairs p2 and p3 on the release holding this leaf, outside the leaf.

## Leaf architecture

Owned: skills/chart-issues/SKILL.md (the start of `## Open`); skills/chart-issues/assets/autopilot.md (the decision-record sentence); skills/chart-issues/assets/shapes.md (the signposts paragraph, the signposts template and the fork template where they list the record); skills/chart-issues/assets/questions.md (the merged-file not-carried rule); docs/guide/05-signposts.md and docs/guide/06-charting-mode.md (the sentences listing the record).

Reused, preconditions checked (issues/chart/autopilot-lean/forks/quality.md `## Charting proofs`): assets/round.md's research line form; assets/handoff.md's markers (no marker rule exists there for a chart with nothing to build, so SKILL.md states `Closed` itself).

Exclusions: the bench counter fix in direct/bench/breakdown.py is the door's step on main, already made, outside any leaf; the p2 and p3 rerun is the door's; not carried from slots/merged/quality-1.md: a documentation scope rule, a rebuttal of the door's own signposts bound, a general scenario-check line at SKILL.md:18 and a no-line-cap rule for peer tasks (new policy beyond base, or no counted loss); the busy-note case in p4 (no lean cause); exchange and launch code.
