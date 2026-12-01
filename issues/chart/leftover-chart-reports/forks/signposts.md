# Signposts: leftover-chart-reports

Original, door session opened 2026-12-01 by A (t1xr), No autopilot. Proposed answers come from issues/chart/seat-shell-tests/forks/signposts.md (2026-11-28).

## Question

1. What wins when picks trade off? 1a (recommended) less code and fewer moving parts, then cost per door open, then breadth. 1b breadth first. Steers every fork's recommendation.
2. Close or delete a redundant report? 2a (recommended) close with a comment naming what delivered it. 2b delete with `gh issue delete`. Steers the close command, the skill text and the needs sheet (B M1, C 1).
3. Who decides a report is redundant? 3a (recommended) the door closes on its own only when a checkable rule says so, lists each close, and asks the operator about anything that needs judgment. 3b the door only offers, the operator confirms each. Steers the open step and autopilot (C 1).
4. What must be true of each report when a chart hands off? 4a (recommended) each report has one recorded next owner: a leaf carrying it, a close, or the next door open, so none is left open and skipped. 4b keep today's chart prose. Steers the skip rule, the close rule and the Handed off marker together (B M2 J1, C 3).
5. Where does "who owns this report" get decided? 5a (recommended) a small akrogon check prints it from leaf sources and chart markers; the door reads the printout. 5b skill text only. Steers whether src/ and tests are in scope (B M3 M4, C 2).
6. What happens to the existing backlog (19 in framework, unknown elsewhere)? 6a (recommended) every registered repo; after the fix lands, the first door open in each repo applies the new rule, with no special migration. 6b this session also sorts the 19 by hand after landing. 6c framework only. Steers scope after landing (B J2 J3, C objection to 4a).
7. Outside changes during this chart? 7a (recommended) no GitHub closes or deletes until the fix lands, and A's uncommitted interim edit is reverted now. 7b keep the interim edit as the starting point and allow closes it allows. Steers what doors do before landing (B J4 J6, C objection to 5).

Consultant angles: slots/signposts-B.md, slots/signposts-C.md.

## Findings

Partial reply, operator 2026-12-01, verbatim: "1a | 2 - what finished reports? | 3a | 4a | 5a | 6a | 7a". Question 2 is an explanation request and stays open (questions.md). 7a applied 2026-12-01: A's interim edit to SKILL.md and assets/autopilot.md reverted with git checkout; skills/ is clean.

## Taken

Operator, 2026-12-01, verbatim: "1a | 2 - what finished reports? | 3a | 4a | 5a | 6a | 7a", then for question 2: "When you say closing, that means closing it on GitHub, right? In fact, all of the issues should be closed and never deleted. Challenge me."

1. 1a, 2. 2a (close on GitHub, never delete), 3. 3a, 4. 4a, 5. 5a, 6. 6a, 7. 7a.

Account: the session builds the smallest fix that gives every report in a chart one recorded next owner (a leaf, a close on GitHub with what delivered it, or the next door open), decided by a small akrogon command the door reads, with the door closing on its own only on a proven rule. Nothing is ever deleted. The backlog in every registered repo is picked up by the first door open after landing. Nothing closes on GitHub before landing. Given up: a by-hand sweep of the 19, deletion, and a text-only fix.
Correction 2026-12-01, operator verbatim: "No, I meant, the resolved issues should always close, and never be deleted on Github. If that's not the case now, we need to make it like that." Binding for 2: every resolved report closes on GitHub, always, and nothing deletes. A's check the same day: no akrogon code or skill text deletes an issue (grep of src and skills for `issue delete`). Closes run in two places only: `closeSources` when a leaf lands (`src/phase.ts`, its `sources` only) and `akrogon close` when the door runs it by hand. Resolved reports outside a landed leaf's `sources` stay open unless a door remembers: withheld identities (#650, fix landed in 93c15086d7, waits on N4), open-time closes under autopilot (recorded only), and chart-recorded "already fixed" reports.

Correction 2026-12-01, operator verbatim, answering whether the door closes judgment reports under autopilot: "Yes, consult with consultants. We need a pipeline that removes the human from the loop as much as possible. But at the same time, it needs to be elegant and clear without cramming on more unnecessary code. If anything, we should remove redundant code." Binding: the report lifecycle keeps a person out of every step an agent can take with a reversible action; redundant code and text go.

Correction 2026-12-01, operator verbatim: "go", approving slots/human-loop-final-shape.md. Binding: judgment closes (decided not to fix, already fixed, duplicate) are the door's in every mode with the reason as the close comment, A's under autopilot; this replaces 3a's "asks about anything needing judgment" for closes. Detail in forks/report-owner.md, last correction.

Record repair 2026-12-01 (A): an earlier append dropped the `## Needs` heading; restored below, rows unchanged.

## Needs

- N1 supplied (operator words 2026-12-01): slot D, codex gpt-6.2-sol high, a paid seat on the logged-in codex account, created at implementation as the direct-route reviewer.
- N2 not needed: 2a taken (close, never delete).
