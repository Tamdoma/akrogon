# Intake: pair-repair

## Scope

Whether slot B, after a `fix` verdict, should repair a Fix that needs both a code change and the proof that accepts it (the "code-plus-proof pair") itself and retest it, instead of routing it to slot A through `check.fix`; kept only if it saves time, works, and the repair is not judged by a self-biased model. Destination: akrogon skills (check-issue `## check.repair`, implement-issue `## check.fix`) and any command guard that counts the handoff.

## Provenance

- Operator: chart-issues door message, 2026-12-06 (~22:45 UTC), with screenshot `slots/operator-screenshot-11.png`

## Source: operator 2026-12-06 door message

[Image #11] <- I was wondering if we could also optimize this part. This is something in the framework in the heavy-out leaf that just happened. Would it be worth asking slot b itself to fix its stuff and retest it instead of returning back to slot a? Ask the consultants and all of you need to do proper research based on the last 3 months about this. Cutting one return could actually save more time, but only if it works and if the new models aren't self biased.

Screenshot text (operator's B terminal in framework heavy-out):

> why not fix it yourself?
>
> The check-issue skill routes a "code-plus-proof pair" and recorded classification choices to A. I'll treat your instruction as overriding that routing and finish the remaining fixes here.

## Agent findings

- 2026-12-06 (A): check-issue `## check.repair` (installed ~/.claude/skills/check-issue/SKILL.md): B repairs every Fix except a locked brief or design change, a new or widened live action, and a recorded model choice; "when a Fix needs both a code change and the proof that accepts it, and no unchanged proof covers the repaired behavior, the pair goes under `Handed to A` and B reviews A's repair"; "B's code repair is accepted only by a proof B did not write or change in this leaf passing on the repaired head." That last clause is the existing guard against self-grading.
- 2026-12-06 (A): framework heavy-out `review-B.md` (issues/open/lean-tests/test-trim/heavy-out): re-check found F4, F7, F8; F7 routed to A as a code-plus-proof pair; section "User routing override" records the operator's "why not fix it yourself?" and B finishing F7 itself. Leaf in `check.repair`, B busy since 22:39:46Z. A live case of the proposed change.
- 2026-12-06 (A): the akrogon-speed chart's review-to-fix leaf (merged, commits 68cbce54..96d7175c) already sends a review whose every Fix is handed to A straight to `check.fix`, skipping one B turn. This chart concerns the remaining case: B keeps the pair itself.
- 2026-12-06 (A): open: no leaf in `failed` on akrogon; `akrogon flaky` lists only 2026-10 tests, none related.

## Source: operator 2026-12-07, after the signposts round was reprinted (verbatim)

> Is there a better review architecture that is still faster and cheaper with real quality. Ask the consultants about this. Im not married to this same system as long as the new one isnt more xomplicated.

## Source: operator 2026-12-07, answering round 1 (verbatim)

> 1a 2a, do this on autopilot
