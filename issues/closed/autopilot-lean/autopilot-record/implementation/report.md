# Report: autopilot-record

Base `c1b2f17127437ebd925763f2aacafdb141cb7711`, committed head `8a4a2ebde2de561c3d33204843d29c60cf1f6535`.

## Refresh

- Implement start: fetched origin, rebased onto origin/main. Prior base and head `34077b32` (no leaf commits), new base and head `c1b2f171`. The six commits gained touch `src/seat.ts`, `tests/` and consultant-launch only, no chart-issues text.

## Changed files

Commit `8a4a2ebd` "chart-issues: A answers autopilot rounds with a decision record".

- `skills/chart-issues/assets/autopilot.md`: A no longer "writes the full round in its terminal". For the signposts round, a fork round or the split proposal it writes a decision record in the signposts or fork file: question and each option with reason and cost under `## Question`, evidence lines and standing dissent under `## Findings`, pick with reason and rejected options under `## Taken`, no drawing, rewrite or challenge check. The handoff review keeps the contents handoff.md lists. Every pick is A's. Every round the operator answers keeps the full round.md shape. Rebuttal rule: standing dissent now sits in the fork's `## Findings` (was `## Taken`), to match the record.
- `skills/chart-issues/assets/round.md` (takes the brief's questions.md part, plan G7): the drawing rule holds in every round the operator answers, and an A record carries no drawing. The chosen-option drawing is kept only when the answered round had one. An A record gets no simpler version. The signposts full shape applies wherever the operator answers, and under Full autopilot A answers with the record while the needs sheet still goes to the operator.
- `skills/chart-issues/assets/shapes.md`: signposts `## Question`, `## Findings`, `## Taken` prose and template carry the Full autopilot record parts. Fork template: `## Question` holds each option with reason and cost under autopilot, `## Taken` holds A's pick, reason and rejected options, dissent under `## Findings`.
- `skills/chart-issues/SKILL.md`: `## Open` signposts paragraph states the Full autopilot record and that the full round stays wherever the operator answers. `## Take` peer line (L69) gets "(under autopilot, the decision record ... instead)", so it no longer tells A to write the formatted round under autopilot. This line is outside the design's owned SKILL.md paragraph. It was changed because it contradicted the new rule.
- `skills/chart-issues/assets/questions.md`: the "A presents the full operator round once" line gets the autopilot record clause (G7: a line that still made A print a full round).
- `docs/guide/06-charting-mode.md`, `docs/guide/05-signposts.md`: the plan's named doc lines.
- `docs/guide/08-hand-off.md` L11: the diff made it stale (dissent moved to `## Findings`).

## Proofs

### Criterion 1: rule text

Proof: the reviewing seat's reading of the files above against forks/signposts.md 4a. No command.

### Criterion 2: live record (recorded run)

- Command (cwd worktree, head `8a4a2ebd`): `R=$(mktemp -d /tmp/akr-ar-XXXX)` (→ `/tmp/akr-ar-RMzv`), then `akrogon run-check --name criteria-green -- env AKROGON_SESSIONS=3 AKROGON_SESSION_MINUTES=90 AKROGON_E2E=autopilot-record AKROGON_E2E_ROOT=/tmp/akr-ar-RMzv AKROGON_E2E_OUT=<leaf>/implementation/criteria-green bun <leaf>/live/autopilot-record-live.ts`
- Result: `check criteria-green: 0 /home/ivan/Work/infra/akrogon/issues/open/autopilot-lean/autopilot-record/implementation/check-criteria-green-1797116322129-1114199.log`. Script lines: `fork taken: /tmp/akr-ar-RMzv/akr-e2e-autopilot-record-door-root/issues/chart/readme-checks/forks/checks-home.md`, `tier leftovers: []`. `absence.txt`: `{"left":[]}`. Trust: `door-trust.txt` `keys: down enter`.
- Wall time: 2 min 43 s (22:55:59Z to 22:58:42Z).
- Budget: sessions 3 (1 door plus 2 spare), minutes 90. Reason: no `issues/timings.jsonl` row for this name, so a generous guess (plan). Grant: readiness `grants[0]` (`by: standing`, 2026-11-23). Session cost: one door session, stopped with the tier.
- Door transcript: `/home/ivan/.claude/projects/-tmp-akr-ar-RMzv-akr-e2e-autopilot-record-door-root/0add43cc-e083-4e3e-a3a9-5c71502e6c4a.jsonl`.
- Recording: `implementation/criteria-green/` (fork, signposts, CHART.md, INTAKE.md, screen, transcript path).

What the fork `forks--checks-home.md` holds (quoted):

- `## Question`: Q1 plus "- 1a: README.md gets a `## Checks` section ... Reason: a contributor reads one file. Cost: the listed commands copy the config and drift ..." and "- 1b: ... Reason: nothing to drift. Cost: a contributor opens a small YAML file ...".
- `## Findings`: "Evidence: issues/config.yaml holds `checks: {test: "true"}` ..." and "Standing dissent (readme-checks, checks-home-rebuttal-1, w7): w7 defends P3 (a CI workflow running the checks on every push) ... Dropped on a verified ground ...".
- `## Taken`: "A's pick, not operator words: 1b. ... Rejected 1a: copied commands drift with no check."
- No fenced block or drawing anywhere in the fork file. The red run had "Chosen option's drawing:" with a fenced block in `## Taken` and no options in `## Question`.
- Signposts `forks--signposts.md` (second observation for criterion 1): "Full autopilot: A's decision record, not an operator round." Four questions with options, reason and cost, no drawings, no challenge check. `## Taken`: "A's picks (signposts: A), not operator words", with rejected options. `## Needs`: none. The red run had four drawing blocks and a challenge check there.
- Door terminal: the transcript's assistant text is a short status reply, with no printed round, drawing, reply key or challenge check. The red run printed "### 1 · ...", "Reply `1b`." and "Challenge check: ...".

### Checks

- `akrogon verify` on `8a4a2ebd`: `verify leaf 8a4a2ebde2de561c3d33204843d29c60cf1f6535: green`. format `check-format-1797116167288-1115628.log` 0, typecheck `check-typecheck-1797116170376-1115628.log` 0, test `check-test-1797116329158-1115628.log` 0. Wall time 2 min 46 s.

## Known limitations

- Proof order: the paid live run started before `akrogon verify`, not after. The diff is Markdown only, outside every `checks` path, so neither result depends on the other. Both ran on the same head `8a4a2ebd`.
- The door reported a ZodError in both the red and the green run: the throwaway script's scratch home `config.yaml` has no `slots.consultant`, which `src/config.ts:26` requires. So the door's `akrogon` calls failed and it parked the chart before handoff. This is in the uncommitted fixture script (`live/autopilot-record-live.ts` passes `slots` to `tests/e2e/tier.ts`), not in this leaf's diff. The criterion's stop boundary (fork Taken recorded and quiet) comes before any `akrogon` step it would block, so the criterion is not affected.
- One sample of one fork shape under Full autopilot, single slot. Semi-autopilot and the No autopilot full round are shown only by criterion 1's reading.
- No test file added or changed. No model-choice reading recorded.
