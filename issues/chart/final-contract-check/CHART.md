# Chart: final-contract-check

## Destination

At the end of every chart with named consultants, the contracts that get handed off are the ones the consultants read, and whatever A settled over their objection is visible to the builder.

## Forks taken

- [Signposts](forks/signposts.md): operator 2026-12-11: look again up to a limit, slot A settles the rest with care, real files only, #198 kept because it is not nothing
- [Look limit](forks/look-limit.md): replaced by the #202 decision's D1, recheck every task a fix touches
- [Review instruction](forks/review-instruction.md): seed decision from Tamdoma/akrogon#202

## Open forks

none

## Fog

## Off route

- Charts with no consultants: unchanged, no one but the door reads the files (E asked; the operator's words are about consultants).

- A new or longer review prompt: not in scope of the #202 decision.
- A different question or role per slot: not in scope of the #202 decision.
- Debate between slots: not in scope of the #202 decision.
- Voting findings out: not in scope of the #202 decision.

Route: direct

## Pending steps

- 2026-12-21, door: the Tamdoma/akrogon#198 reading, `akrogon scoreboard --since 2026-12-08 --until 2026-12-21` in every registered repo, reported to the operator. Done when the operator has the report and #198 is closed. The report says which other changes landed inside the window (INTAKE.md F3) and covers the leaves merged on 2026-12-07 after the release (F12).

- After the next release link, door: the first chart run with consultants is read against the new `## Handoff` text (#202 Done when, second clause), with its consultant count and which slots were fresh. Done when the reading is recorded here and, if the run followed the text, Tamdoma/akrogon#202 is closed with `akrogon close`. #202 is withheld from the leaf's sources for this.

  Reading 2026-12-12 (door t57w, release 93d774e1): chart issues/chart/phase-log-eacces ran with 3 door-created consultants (B pi gpt-6.3-astra, C claude fable-5-2, D pi muse-wonder-full-1.0), each restarted fresh before each check. They checked the exact handed-off files in three checks, every brief carried only the implementer reading quoted whole with no cap, A checked each finding against the whole task, and findings at the last check went to `## Held disagreements`. The run followed the new `## Handoff` text, so Tamdoma/akrogon#202 is closed.

## Mode record

- mode 2026-12-11T16:57:41Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/7656772f-04ea-4e90-b365-d7b255779e83.jsonl: on semi-autopilot; handed final-contract-check (Tamdoma/akrogon#198, Tamdoma/akrogon#200); consultants B t5z6, C t5z7, D t5z8, E t5z9 (operator-supplied, kept as they are)

- mode 2026-12-12T01:14:40Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/7656772f-04ea-4e90-b365-d7b255779e83.jsonl: on full autopilot; handed final-contract-check (Tamdoma/akrogon#200, Tamdoma/akrogon#202); direct route by the operator's words; consultants B t5z6, C t5z7, D t5z8, E t5z9 kept as they are

## Autopilot

- handed off: final-contract-looks
- wait cleared 2026-12-12: the consumer agent's report is Tamdoma/akrogon#202
- switch-on: INTAKE.md `## Source: operator 2026-12-12 message 1`
- route: direct, by the operator's words ("manual route (you do it yourself)"), against the rule that refuses direct under autopilot; the lifecycle leaf was never started, so its state.yaml is removed and the same slug is created direct
- usage: chart final-contract-check - operator wait 17.2 min, operator turns 3; A=64815, C=6055, D=37731, E=53672, B=unmeasured output
- friction: one consultant (D) sent its report several times per exchange, each one ending the wait early
- friction: the last contract change, made for price, was not sent to the consultants
- signposts: operator 2026-12-11, forks/signposts.md in this chart
- route: lifecycle
- split and handoff review: A, one issue, one leaf, lifecycle, no grants, inputs or seats block
- look-limit: A, by signposts 1 and 2; dissent D (hold a leaf with a real defect left), C (narrower later looks)
- pick that brings back an avoided trap: look-limit, a fix after the last look can reach the builder unread; marked in the design
- recorded only: #198 kept open for its 2026-12-21 reading; A read the operator's "if 198 is nothing, delete it" as not met
- switch-on: INTAKE.md `## Source: operator 2026-12-11 message 1`
- consultant: B agy gemini-4-neon high (t5z6), C pi openai/gpt-6.2-astra high (t5z7), D pi meta/muse-wonder-1.0 high (t5z8), E claude claude-fable-5-2 high (t5z9)

- usage 2026-12-12: chart final-contract-check - operator wait 17.4 min, operator turns 3; A=64815, C=6055, D=37731, E=53672, B=unmeasured output (outcome partial; no span was opened for 2026-12-12, so today's checks and build are not counted)
- leaf review: three checks of the exact files with B, C, D, E (supplied, not fresh); returns and A's settling in `slots/leaf-review-{1,2,3}-*`; ten last-check findings went into the design and were settled in the build
- closed: none; Tamdoma/akrogon#202 stays open for the pending step above

## Direct attempt

- leaf final-contract-looks, A t57w, reviewer B t5z6; B's verdict pass at check.review; landed 93d774e1 on main 2026-12-12; Tamdoma/akrogon#200 closed by the land

## Left open

- Tamdoma/akrogon#198  none: ended chart akrogon/final-contract-check
- Tamdoma/akrogon#200  none: closed leaf akrogon/final-contract-looks, ended chart akrogon/final-contract-check

Handed off 2026-12-11
Closed 2026-12-12
