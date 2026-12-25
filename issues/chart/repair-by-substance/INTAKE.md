# Intake: repair-by-substance

## Scope

In check.repair slot B decides by what a thing is, not by its label or its commit line: a finding of C that meets the Fix definition is repaired whatever C called it, and an added test whose keep reason is complete in plan.md is not deleted because the commit trailer states it incompletely. Two reports, one destination.

## Provenance

- GitHub: Tamdoma/akrogon#230
- GitHub: Tamdoma/akrogon#231
- Operator: 2026-12-24 message 1 in the door

## Source: Tamdoma/akrogon#230

# A fault C labels a Nit can never be repaired, even when it meets the Fix definition

Source: Tamdoma/akrogon#230
URL: https://github.com/Tamdoma/akrogon/issues/230

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

On leaf harden-phase, slot C listed as a Nit (N2) a path where one passing hc or git error drops a healthy slot D and resets its work, noting "Read, not probed". By the definition both reviewers use, lost work from one thing going wrong in daily work is a Fix. Slot B's repair record says "No separate work on C's Nits", and the path is in the merged code.

## Location

`skills/check-issue/repair.md` line 9: "C's Nits are read only here, when repair opens, and are never repaired." Fix definition: `skills/check-issue/SKILL.md` and `skills/attack-issue/SKILL.md`.

## Reproduction

Seen once, on leaf harden-phase. Frequency across leaves not measured.

## Expected behavior

A finding that meets the Fix definition is repaired whatever label C gave it.

## Urgency

Medium. A real fault can merge after a reviewer has already found it. Workaround: someone reads C's Nits after merge.

## Suspected cause

Suspected: C's label is final for Nits. B reads them but no rule has B judge them against the Fix definition. Contributing: C labelled a finding it had not probed as a Nit, although `attack-issue` accepts confirmation by reading.
View: agent.
Files read: the three skill files above, leaf `harden-phase` `review-C.md` and `review-B.md`.
Not inspected: how often C's Nits meet the Fix definition on other leaves. A sample of past `review-C.md` Nits would show it.
Related reports: Tamdoma/akrogon#227 (closed: real faults pass review; same area, different mechanism). Searched Tamdoma/akrogon, all states, own reports since 2026-12-22 (limit 30) and "Nit never repaired" (limit 8).

## Source: Tamdoma/akrogon#231

# check.repair deleted three guard tests because their commit trailers left out part of the keep reason that plan.md gave

Source: Tamdoma/akrogon#231
URL: https://github.com/Tamdoma/akrogon/issues/231

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

On leaf harden-phase, planning added three steps (K1, K2, K3) to `tests/merge-red-exit.test.ts` to guard harden entry, strip and drop, each with a keep reason in `plan.md`. Slot B's review (F10) says all three `plan.md` reasons name the later harm and a neighboring test or searched boundary, while none of the three lines in commit `d7e1824c` names that boundary, and only the last is a parsed Git trailer. In `check.repair`, B reran the three, recorded them passing, and removed them (commit `16167945`). The merged `harden` behavior has no such tests in the suite.

## Location

`check.review` and `check.repair` of the lifecycle: `skills/check-issue/SKILL.md` (keep rule), `skills/check-issue/repair.md` (removal of a leaf's unsupported addition).

## Reproduction

Seen once, on leaf harden-phase.

## Expected behavior

A test whose keep reason is complete in `plan.md` is not deleted only because the commit message states it incompletely.

## Urgency

Medium. A later change can break harden entry, strip or drop with the suite still green. The recorded proofs stay in the leaf folder and no suite run executes them.

## Suspected cause

Suspected: the keep rule requires the reason both in `plan.md` and in the `Test-Change:` trailer, and B treated an incomplete trailer as an unsupported addition, so the wording of the commit message decided whether the test stayed.
View: agent.
Files read: leaf `harden-phase` `plan.md` and `review-B.md`, commit message of `d7e1824c`, the keep rule lines of the check-issue, plan-issue and implement-issue skills.
Not inspected: whether B would have removed the tests for another reason had the trailers been complete.
Related reports: Tamdoma/akrogon#197 (closed: introduced the need for a keep reason on added cases), Tamdoma/akrogon#187 (closed: proof order for tests). Searched Tamdoma/akrogon, all states, own reports since 2026-12-22 (limit 30) and "keep reason trailer" (limit 8).

## Source: operator 2026-12-24 message 1

4 issues pulled. Full autopilot mode. Slot b consultant: pi gpt 6.3 astra high effort.

## Agent findings

- No counting seed decision: the seed scan at open printed none.
