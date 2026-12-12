# Implementation report: one-leaf-review-check

Mode: `implement: inline` (serial-solo, no workers).
Base: `fdcacec197567f2f7ac7d42c5f61c80b044dcabe` (origin/main at pass start and at end refresh; no rebase move, branch was already on current main).
Head: `a163f0c684c12a991e3c1ae0378850783dbb4690`.

## Changed files

Commit `a163f0c6` "one-leaf-review-check: one consultant check per chart, no re-check after fixes", 5 files:

1. `skills/chart-issues/SKILL.md` `## Handoff`, paragraph beginning "When peers are named, leaf writing is a mandatory check": removed the after-fix peer re-check, the touched-task rule, the at-most-three-checks limit with its builder-settles clause, and the no-fourth-check sentence. Added: one consultant check per chart also when a refused handoff is approved again, A fixes findings the task shows right then reruns its own audit, collision, preflight and presence checks on the changed files and sends nothing back, unfixed findings (overruled with A's reason, or against a seed decision or operator answer under `## Take`'s finding rule) go under `## Held disagreements`, and a finding an existing refusal covers or that needs a new grant, approval or seat answer still refuses the handoff. Scratchpad write, fresh context, finding judgment, outcome lines in `slots/merged/leaf-review-<n>.md`, refusals and the copy step unchanged. The rewritten passage is shorter than the text it replaces.
2. `skills/chart-issues/assets/shapes.md` `## Leaf files`: removed "found at the last check on <date> and agreed by A and not fixed" from the `## Held disagreements` placeholder (other states unchanged) and removed "the builder settles a finding found at the last check within the leaf's decisions" from the "Each design is self-contained" paragraph.
3. `docs/guide/08-hand-off.md`: the "If consultants are active" paragraph and the hand-off review picture alt text now describe one consultant check, fixes made by the charting agent, no second check.
4. `docs/pictures/hand-off-review.svg`: `<desc>` text only, same one-check wording. Drawn content unchanged (diff is the one desc line).
5. `docs/guide/04-a-charting-session.md`: the sentence beginning "Consultants also check the exact task files" now states one check and fixes as the charting agent's own.

No other sentence in `skills/chart-issues/` asks for a second consultant check, a touched-task re-check, a three-check count or builder settling (grep for `three checks|second check|check again|checked again|last check|touched` returns only unrelated "untouched" hits on SKILL.md line 41 and shapes.md line 347). Kept as design.md directs: `## Open` "restart before each leaf-review check", questions.md per-peer/per-check brief, guide 04 "before each check".

## Commands run

- `git fetch origin` plus rev-parse: origin/main `fdcacec1` equals the branch base, no refresh move.
- Grep sweeps quoted above: no remaining second-check, touched-task, three-check or last-check text in `skills/chart-issues/`, guide 04, guide 08 or the svg desc.
- `akrogon verify` on committed head `a163f0c6`: green. Setup, format, typecheck and test all exit 0. Captures under `implementation/capture-{setup,format,typecheck,test}-*.log` beside this report. Wall time: the test stage waited for two sibling leaves' test runs, about 10 minutes total; the checks themselves are minutes.

## Done-criteria proof

All three criteria take the reviewing seat's reading against design.md's binding decision (plan.md, no recorded run, no kept test, no new test). They are proven at `check.review` by slot B reading the changed passages on head `a163f0c6`; no criterion proof was run at implement because none is runnable by A. No test file changed, so no `Test-Change:` trailer applies.

## Known limitations

None. Prose-only leaf; no build, live or paid run applies.
