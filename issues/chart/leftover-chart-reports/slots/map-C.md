# Territory map: leftover-chart-reports (slot C)

## Forks

- **F1. Ownership buckets & scan scope:** What counts as owned, resolved, withheld, or next-door-open?
  - `A (rec)` Scan `open`/`closed`/`parked` leaves across all `global.repos` (`src/status.ts` `scanRepo`, `src/park.ts` `repoInventory`) + current repo's `issues/chart/*/CHART.md` (`src/status.ts` `lastStage`) & `INTAKE.md` `## Provenance`, with precedence: `owned-leaf` (any open/parked leaf `sources`) > `withheld` (waiting on an open/parked leaf) > `owned-chart` (chart with no `Handed off`/`Closed`/`Held` last marker) > `resolved` (≥1 closed leaf `sources`, 0 open/parked leaves) > `unowned` (ended charts only or never charted -> next door open).
  - `B` Scan current repo `open`/`closed` only. *Breaks later:* parked leaves (`src/park.ts`) or cross-repo owners get misclassified as `unowned` and re-imported or double-owned.
- **F2. Command home & interface:** New read-only verb vs `status` flag vs `pull` output?
  - `A (rec)` Dedicated verb (e.g. `akrogon reports [--chart <slug>]` in `src/akrogon.ts`, `src/usage.ts`): prints one deterministic `<id> <state> <owner>` line per open seed (`issues/seeds/*.md`) or per intake ID of `--chart <slug>`, offline-safe and machine-checkable at both open and handoff.
  - `B` `akrogon status --reports` or fold into `status --charts` (`src/status.ts`). *Breaks later:* mixes human tables / `status --json` board schema with handoff gating.
  - `C` Print from `akrogon pull` (`src/pull.ts`). *Breaks later:* couples handoff verification to live GitHub calls (`pullRepo`).
- **F3. Recording deliberate rule-outs & duplicates vs deferred/cut work:** How does an ended chart distinguish `#855`/`#893`/`#896` (ruled out) and `#723` (already fixed) from `#848`/`#858` (cut on missing need) and `#789`/`#791` (partial)?
  - `A (rec)` Close ruled-out and duplicate/already-fixed reports on GitHub before `Handed off` (operator-confirmed on judgment calls per Lock 3a; auto-closed only on `resolved`), and leave cut/partial/deferred reports open as explicit `next door open` items. GitHub closed state is the truth; no prose parsing of `## Off route`.
  - `B` Parse `CHART.md` `## Off route` prose to infer close vs defer. *Breaks later:* framework `## Off route` mixes ruled-out (`emdash-launch-fleet` `#896`), already-fixed (`test-run-fixes` `#723`), and cut-on-need (`walk-stop-truth` `#848`/`#858`) in identical bullets; prose heuristics either close unfinished work or re-import ruled-out issues forever.
- **F4. `akrogon close` comment for non-leaf closes (`src/pull.ts` `closeCommand`):** Keep `--by` only (always prefixes `delivered by `) or add `--reason <text>`?
  - `A (rec)` Add `--reason <text>` (mutually exclusive with `--by`, posts `<text>` verbatim, still closes via `gh issue close`, never deletes) for ruled-out/duplicate closes; keep `--by` for delivered closes.
  - `B` `--by` only. *Breaks later:* posts misleading `"delivered by ruled out..."` comments on closed issues.
- **F5. Replacement for the skip rule (`SKILL.md` `## Open`, `assets/shapes.md` `## Chart records` & `## Leaf files`):**
  - `A (rec)` Remove the blanket chart-intake skip; skip only `owned-leaf`, `owned-chart`, and waiting `withheld` from the command printout. Re-importing an `unowned` ID from an ended chart is normal, not a conflict.
  - `B` Keep ended-chart skip and add a separate sweep step. *Breaks later:* leaves root cause intact and forces two conflicting rules in every future door.
- **F6. Withheld identities (`#650`, `#809–#811`):** Track mechanically or let them re-surface every open?
  - `A (rec)` Structured line in `CHART.md` `## Pending steps` naming `<owner/repo#n>` and prerequisite `<leaf-slug>`: command prints `withheld <leaf>` while open/parked (skip) and `withheld-ready <leaf>` once in `issues/closed/` (surface at open to run main step & close; drafted-never-handed leaves like `truthful-gates` `#809–#811` have no open leaf and surface immediately).
  - `B` No structured tag; withheld IDs surface as `unowned` every open. *Breaks later:* noisy re-import while prerequisite leaf is still running, or silent drop if door ignores it.
- **F7. Door actions at open, handoff, and under autopilot (`SKILL.md` `## Open`/`## Handoff`, `assets/autopilot.md`):**
  - `A (rec)` At open (every mode including autopilot): run command after `pull`, auto-close every `resolved` ID with `akrogon close <id> --by <leaf>` and list each close (Lock 3a); surface `withheld-ready` and `unowned` (under autopilot outside handed list, list in open summary/`recorded only`; never auto-close judgment calls). Before `Handed off`: run command `--chart <slug>` and refuse `Handed off` while any open intake ID lacks a recorded next owner (`owned-leaf`, closed, `withheld`, or named `next door open` in the review).
  - `B` Keep `assets/autopilot.md` open-time closes recorded-only. *Breaks later:* violates Locks 2a/3a and leaves resolved issues open across autopilot runs.

## Pitfalls and removals

- **Provenance suffix & prose false matches:** Older framework intakes write `- GitHub: Tamdoma/tamdoma-framework#677 (mirrored seed ...)` (`installed-site-recovery`, `walk-stop-truth`), while `extraction-lane` mentions `#650` only in body prose. *Removed by:* reading only `## Provenance` lines matching `^- GitHub:\s+(<sourcePattern>)(?:\s|$)`.
- **Multi-chart overlap (`#650`, `#787`):** Both sit in a `Handed off` chart AND an open chart (`report-owner-sweep`, no marker). *Removed by:* F1 precedence (`owned-chart` beats ended charts).
- **Half-delivered / epic-split premature close:** An ID in a closed leaf's `sources` can still belong to an open/parked leaf (`src/phase.ts` `ownerScope`/`closeSources`). *Removed by:* requiring zero open/parked leaves across all registered repos before classifying `resolved`.
- **Stale local seed after `akrogon close`:** `src/pull.ts` `closeCommand` closes on GitHub without removing `issues/seeds/<n>-*.md`, so a same-pass handoff check still sees the closed seed on disk. *Removed by:* unlinking the matching `issues/seeds/<n>-*.md` file in `closeCommand` (when it belongs to the current repo's `originSource`) so local mirrors stay truthful immediately.
- **Unreadable sibling repo breaking current-repo open:** Scanning `global.repos` can hit a broken/uninitialized sibling repo (`src/status.ts` `scanRepo`). *Removed by:* warning on unreadable sibling repos and still reporting current repo ownership cleanly.
- **Direct-route breach via live GitHub test (`SKILL.md` `## Direct route`):** Any done-criterion calling real GitHub disqualifies Direct. *Removed by:* proving command classification and `close` flags with fixture repos and fake `gh` in `bun test`.

## Practitioner questions

- When the operator asks "is everything handed off?" (`INTAKE.md` `## Agent findings`), should `SKILL.md` require running the ownership command and quoting its bucket counts instead of checking only the session's charts?
- Reports whose fix landed outside leaf `sources` (`#650`, `#723`, `#795`, `#852` in framework) classify `unowned` because no closed leaf carries them — confirm that surfacing them for operator judgment (never auto-closing from prose) is the intended boundary under Lock 3a.
- Legacy `issues/open/<slug>.md` paths never enter `sources` (`assets/shapes.md` `## Chart records`); confirm the new command tracks GitHub `sourcePattern` identities only and leaves legacy paths on the existing chart-provenance check.
- Keep `akrogon status --json` unchanged (Lock 1a), or should the status board later expose `unowned` counts in a separate chart?

## Dead text to remove or rewrite

- `skills/chart-issues/SKILL.md` `## Open`: import rule skipping identities in `"any chart intake"`; open-time close paragraph offering `akrogon close` for skipped identities (replace with command-driven skip + auto-close `resolved` + surface `withheld-ready`/`unowned`).
- `skills/chart-issues/assets/shapes.md` `## Chart records`: `"A handed-off chart remains part of duplicate detection"` (keep only `"a later contract change becomes new intake"`); intake comparison against `"GitHub provenance entries in all chart intakes, including handed-off charts"`.
- `skills/chart-issues/assets/shapes.md` `## Leaf files` (intake-outcome & completion-owner paragraphs): `"already in any open or closed leaf sources or another chart intake is shown to the operator as a conflict and is never silently reassigned"` (split by F1 state); update withheld exception to reference structured `## Pending steps`.
- `skills/chart-issues/assets/shapes.md` `## Preflight and validation`: add command-verified intake-owner check before `Handed off`.
- `skills/chart-issues/assets/autopilot.md` (drain / recorded-only paragraph): `"open-time close offers for skipped identities ... are recorded only"` (auto-close proven `resolved` even under autopilot; keep judgment closes and non-handed `unowned` seeds recorded-only).
