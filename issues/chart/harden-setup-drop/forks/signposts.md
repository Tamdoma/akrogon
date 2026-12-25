# Signposts: stalled-next-pass

Verbatim copy. The original is issues/chart/stalled-next-pass/forks/signposts.md. It covers the session's three charts: stalled-next-pass, harden-setup-drop, repair-by-substance.

## Question

Q1. What ranks first when two goals pull apart?
Research: `operator`, ~/.claude/CLAUDE.md core principles and issues/chart/faults-before-merge/INTAKE.md operator message, read 2026-12-24: quality, simplicity, clarity, elegance, speed, in that order. It fixed the order and left only what quality means for these reports.
- a. No lost work and no wrong decision, then the fewest moving parts, then time to the next prompt. Cost: a faster but riskier shortcut loses.
- b. Speed first, since #228 is a speed report. Cost: skipping work a pass owes, such as closing a finished issue.

Q2. How is each fault removed?
Research: `better-than-training`, src/next.ts `sweep`, `dispatchDependents`, `dispatchLeaf` and a scratch run of the real command, read 2026-12-24: one pass walks every path through merged leaves, so the time doubles per layer. It showed the cause can be removed, where a cache would only hide it.
- a. Remove the repeated or wrong step itself. A cache, new state, new check or new step only when removal cannot reach the fault. Cost: slower drafting.
- b. Guard or cache around it. Cost: stale reads, because a pass changes states while it runs.

Q3. What do the skill texts gain?
Research: `better-than-training`, `requireTestChangeCitations` in src/phase.ts and the keep rule in four instruction files, read 2026-12-24: the command checks paths only, and the full keep reason is asked for twice. It added the option of removing a duplicate instead of adding a rule.
- a. One rule in the place where the seat acts. Text does not grow, no new review step, no check of wording. Cost: relies on the seat reading it.
- b. A new step or gate, such as a second look by B before every merge. Cost: every leaf pays for it.

Q4. In what order do the charts run?
Research: `better-than-training`, `akrogon config`, run 2026-12-24: no slot D recipe on this machine, so #229 cannot happen yet, while #228 slows every pass in every registered repo. It moved #228 to the front.
- a. stalled-next-pass, harden-setup-drop, repair-by-substance. Cost: the review rules land last.
- b. repair-by-substance first, so its rules cover the other two leaves. Cost: seats read skills from the installed release, so handoff order gives no such cover by itself, and the stall stays longer.

## Findings

Merged research: [signposts-research](../slots/merged/signposts-research.md).

- Standing dissent, seat B: the order repair-by-substance, harden-setup-drop, stalled-next-pass.

## Taken

A's picks, not operator words (Full autopilot, 2026-12-24):

- Q1: a. The operator's order. Avoids the trap of a faster pass that skips owed work. Rejected b.
- Q2: a. Avoids the trap of a cache that hides the repeat and serves old state. Rejected b.
- Q3: a. Avoids the trap of one more rule on top of a contradiction. Rejected b.
- Q4: a. The harm that happens today goes first. Rejected b.

## Needs

- none
