# Intake: leftover-chart-reports

## Scope

Destination repo akrogon (skills/chart-issues). A GitHub report that a chart took in but did not fully deliver ends up open on GitHub and skipped by every later door. Fix the skill so no report is left without an owner, and so redundant reports close.

## Provenance

- Operator: door t1xr, 2026-12-01, four messages after the satellite-design-repair handoff

## Source: operator 2026-12-01

> ok, so delete the redundant issues then.

> Make it a part of the skill where it fits. All redundancies in the form of outdated issue numbers on GitHub, all of those issues have to be deleted.

> Okay, but why did you tell me that all of them were charted? Is this a problem inside of the skill, of the Chart Issues

> we need to chart it out now, and then use the manual route to fix. No autopilot mode, ask me. Then spawn slot D codex GPT 6.2 sol high as the reviewer during the implementation

## Agent findings

- Skip rule: `skills/chart-issues/SKILL.md:37` (Open, import) skips "exact GitHub identities already in open/closed leaf `sources` or any chart intake". `assets/shapes.md:140` compares against "GitHub provenance entries in all chart intakes, including handed-off charts". `assets/shapes.md:90` keeps a handed-off chart in duplicate detection. `assets/shapes.md:416`: an identity in another chart intake is shown as a conflict and never reassigned. No code in `src/` reads chart intake; the rule is skill text only.
- Handoff marker: `Handed off` needs every fork taken and Fog empty (`shapes.md:420`), but nothing checks that every intake identity ends delivered, owned by a leaf in `sources`, closed, or recorded with a next owner.
- Observed effect, framework repo, 2026-12-01: 19 open GitHub issues (Tamdoma/tamdoma-framework #650 #677 #682 #723 #787 #789 #791 #795 #809 #810 #811 #848 #852 #855 #856 #858 #893 #896 #936) sit in chart intakes, no leaf in any registered repo carries them in `sources`, and every door skips them. 14 of their charts are handed off, 2 have no marker. Kinds: half delivered (#677 #723 #789 #791 #852 #856), ruled out of the chart (#855 #893), leaf drafted but not handed (#787 #809 #810 #811), parked or cut on a missing need (#682 #848 #858), chart still open (#936), owner unclear (#795), waiting on an operator row (#650 N4, #896 N1).
- Close rule today: `SKILL.md:43` offers `akrogon close` at open for skipped identities; under autopilot it is recorded only (`assets/autopilot.md:15`).
- Interim edit, uncommitted in the akrogon working tree since 2026-12-01: A rewrote `SKILL.md:43` (door closes identities whose leaves all landed or whose chart records delivered, fixed or duplicate; names the rest "unowned intake") and `autopilot.md:15`. It does not remove the skip. This chart decides whether it stays.
- A's reporting error in the same door: "is everything handed off? Yes" answered for the 3 handed charts only and did not say the 19 existed.
