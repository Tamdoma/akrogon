# Human-loop pass: report lifecycle (slot C)

## 1. Remaining human steps in a report's life

- **Autopilot closes for not-fixing / already-fixed / duplicate** (`SKILL.md` `## Handoff`, `assets/autopilot.md` drain paragraph, draft `brief.md` `## What`): **Remove.** Under autopilot, A already owns fork picks and `## Off route` (`assets/autopilot.md`); have A run `akrogon close <id> --by "<reason>"` at handoff and list each close + reason in `## Autopilot` and the pass-end line. Safe and reversible: GitHub close never deletes and can be reopened in one click.
- **Needs-sheet rows for operator-decided closes** (`SKILL.md` `## Open` needs-sheet paragraph, `assets/shapes.md` `## Chart records` `## Needs`): **Remove.** No-autopilot closes already ride on the handoff review; autopilot closes become A's above. Removes the dead wait that stranded `#896`.
- **Withheld reports after their prerequisite leaf lands** (`assets/shapes.md` `## Leaf files` completion-owner paragraph & `## Autopilot` `pending step:`): **Remove for automatable main steps; keep for human-only steps.** Once the prerequisite leaf lands, the next door open sees the report as no-owner naming that chart, runs the main step if it needs no human secret/approval (excluding autopilot's own switch/limits per `assets/autopilot.md`), and closes it. Keep the human wait only when the step itself needs a human action or external grant.
- **Destination seed matches at handoff** (`SKILL.md` `## Handoff` destination-check paragraph, `assets/autopilot.md` drain paragraph): **Keep boundary.** Full matches are already A's under autopilot; partial matches stay open (`recorded only`) without blocking handoff.
- **Reopened reports after a closed leaf** (draft `brief.md` `## What`): **Keep.** A reporter explicitly reopened after a prior fix; auto-closing would swallow a regression. It enters normal charting instead of auto-closing.
- **Two open charts claiming one report** (`assets/shapes.md` `## Leaf files` intake-outcome paragraph, `assets/autopilot.md` drain paragraph): **Keep** for two active open charts (prevents two live doors colliding); ended charts never conflict.
- **No-autopilot signposts, forks & handoff review** (`SKILL.md` `## Open`/`## Take`/`## Handoff`, `assets/questions.md`): **Keep** — the operator explicitly chose unattended vs attended mode.
- *Out of scope (one line):* opening a door session, running the watcher, supplying external keys/grants/human prerequisites, and resolving conflicting operator seed decisions.

## 2. Redundant skill text and code to delete

- `skills/chart-issues/SKILL.md` `## Open`: delete `"or any chart intake"` (and `"closed"` from `"open/closed leaf sources"`) in the import paragraph; delete the entire open-time close-offer paragraph and its redundant full-match exemption; delete the duplicate withheld-exception sentence (already in `assets/shapes.md` `## Leaf files`); delete `"and closes that need an operator decision (delivered-identity closes the door runs under Open are not rows)"` from the needs-sheet paragraph.
- `skills/chart-issues/assets/shapes.md`: in `## Chart records`, delete `"A handed-off chart remains part of duplicate detection and "` (markers paragraph), delete the restated open/closed/handed-off intake comparison rule (point to `akrogon status --reports` once instead of duplicating it across files), and delete `close offer, ` from `## Autopilot` `- recorded only:`; in `## Leaf files` (intake-outcome paragraph), delete `"closed leaf sources or another chart intake"` conflict prose (narrow to open/parked leaf or another open chart).
- `skills/chart-issues/assets/autopilot.md` (drain paragraph): delete `"open-time close offers for skipped identities,"` from the recorded-only sentence.
- `src/pull.ts` (`closeCommand`): delete the hardcoded `"delivered by "` prefix so `--by <text>` posts verbatim (`closeSources` in `src/pull.ts` keeps `"delivered by ${leaf.state.slug}"`).
- `assets/questions.md`: no edit needed (already allows A's recorded picks under autopilot while keeping approvals operator-only).

## 3. Unnecessary code or text in the draft leaf

- **Drop `--chart <slug>` from `akrogon status --reports`** (`brief.md` `## What` & Done-criterion 2, `design.md` `## Leaf architecture`): `--chart <slug>` adds a CLI flag (`src/usage.ts`, `src/akrogon.ts`), chart lookup/error path, fake "treat as ended" code path, synthetic `"closed"` state, and a whole test matrix solely to inspect a chart *before* appending `Handed off` even though Q6a has no refusal. Appending `Handed off` after leaf writes and handoff closes, then running plain `akrogon status --reports`, shows every still-open report immediately (and any forgotten one prints `no owner (last: <chart>)` in the same pass).
- **Drop `"and copies its record into the new intake"`** (`brief.md` `## What`): reading the last chart's `## Pending steps` / `wait:` lines before importing is enough; copying old chart records into a new `INTAKE.md` adds redundant ceremony.
- **Avoid reusing full `scanRepo` in `src/status.ts`** (`design.md` `## Leaf architecture`): `scanRepo` reads logs, timings, verify runs, readiness, and seat indexes; `--reports` needs only `repoInventory(repo, ['open', 'closed', 'parked'])`, `chartFolders`, `lastStage`, and `INTAKE.md` `## Provenance`.
- **Keep the 3-line `state_reason: reopened` check** (`src/pull.ts`, `src/status.ts`): minimal code, zero extra network calls, and essential to stop autonomous open-time closes from re-closing reopened regressions.

## 4. Smallest change to the draft

1. Append a dated operator correction to `forks/report-owner.md` `## Taken` (and `signposts.md` 3a) authorizing A under autopilot to close not-fixing/already-fixed/duplicate reports at handoff with the reason in `--by` and `## Autopilot`, and copy it into `design.md` `## Binding decisions, verbatim`.
2. In `brief.md` & `design.md`: remove `--chart <slug>` and Done-criterion 2 (run plain `akrogon status --reports` right after appending `Handed off`); remove `(recorded only under autopilot)` from handoff closes; drop `"and copies its record into the new intake"`; explicitly list the section-2 deletions (including the needs-sheet close row and duplicate withheld sentence) under `brief.md` `## What`, Done-criterion 5, and `design.md` `## Leaf architecture`.
3. In `design.md` `## Leaf architecture` (`src/pull.ts` `closeSource`): note that seed removal checks the seed's `Source:` line (so a cross-repo close never unlinks a same-numbered seed from the current repo) and also unlinks when GitHub already reports `CLOSED`.
