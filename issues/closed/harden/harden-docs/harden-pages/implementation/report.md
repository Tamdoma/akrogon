# Implementation report: harden-pages

- **Base (`AKROGON_BASE` / `origin/main`)**: `cf1a567cf2d559de870903f860c4842e9437a4df`
- **Committed head**: `23fa39468a3e1b13b5fde08db5a8d07141489a53`
- **Refreshes**: fetched and checked `origin/main` at pass start and before final `akrogon verify`; `origin/main` stayed at `cf1a567cf2d559de870903f860c4842e9437a4df` (no rebase needed).

## Changed files and reasons

All edits stay inside owned surfaces (`README.md` and `docs/`). No files in `src/`, `tests/`, or `skills/` were modified.

### Top-level and guide pages

- `README.md`, `docs/README.md`: added optional slot D (`harden` once per issue before its last leaf lands when `slots.d` is configured) to the overview and chapters 9–10 summaries.
- `docs/guide/01-install.md`: documented optional `slots.d` (keeping the first starter YAML block single-CLI and placeholder-free without `d:` per gap decision), added a separate clearly labelled sample `slots.d` recipe for `~/.akrogon/config.yaml`, stated the off-by-default and remove-where-it-stands rule, and listed `c` and `d` in the multi-CLI note.
- `docs/guide/02-set-up-a-repo.md`: added `d` to `issues/config.yaml`'s `slots` overrides with a clearly labelled sample recipe and the no-nearer-switch-off rule, and updated `repo-settings.svg` alt text.
- `docs/guide/03-your-three-tabs.md`: added slot D stacked at the bottom of the right column below B and C during `harden` when `slots.d` is configured, and updated `task-tabs.svg` alt text.
- `docs/guide/06-charting-mode.md`: added optional slot D alongside slot C in the Lifecycle hand-off note and `autopilot-hands-off.svg` alt text.
- `docs/guide/07-build-route.md`: added optional slot D to the Lifecycle table row, `## Lifecycle` text, and `routes-at-a-glance.svg` / `lifecycle-route.svg` alt texts, noting Direct leaves never run slot C or slot D.
- `docs/guide/08-hand-off.md`: added slot D to Effective seats, custom `ISSUE.md`/`EPIC.md` `slots:` keys (`a`, `b`, `c`, `d`), Lifecycle hand-off summary, and `hand-off-review.svg` alt text.
- `docs/guide/09-lifecycle.md`: updated `max_active` (leaves in `harden` never wait on machine or repo `max_active`), tab/file setup (`harden-ranges.md`, `harden-D.md`, D stacked under B and C), the phases table (added `harden` row and `merge -> harden`, noted `harden` has no `failed` move), and `akrogon status` (`D dropped` note, `harden.recipe` display); added two `### ` subsections (no new `## ` heading, per gap decision) covering whole-issue hardening (runs automatically once per issue before its last leaf lands, single-leaf and per-child-issue in epics, serious faults only, 10 to 20 minute measurement on five finished issues, 45-minute limit, safe drop back to `merge` as reviewed) and exact sample `slots.d` config lines across `ISSUE.md`, `EPIC.md`, `issues/config.yaml`, and `~/.akrogon/config.yaml` with the off-when-unset / remove-where-it-stands rule.
- `docs/guide/10-merging.md`: updated intro, `merge_stamp` (`harden -> merge` keeps `merge_stamp` and does not count as a repair return), merge turn step 3 (`harden` entry conditions, `harden-ranges.md`, `harden` attempt outcome, other leaves keep landing), and merge exits (`### Stripping slot D's commits on a refused landing`: `red`/`gate`/`conflict` strip once and retry in `merge`, `dirty` and push errors never strip, non-D commits never strip, `harden-D.md` after `dirty` exit).
- `docs/guide/11-while-you-are-away.md`: added `harden`, `D=`, and `harden_drop` to `observe.ts` description and noted the watcher steers a working D like any seat and never drops D by observation.
- `docs/guide/12-when-work-stops.md`: noted slot D never moves a leaf to `failed` (drops back to `merge`), excluded `harden` from `failed` recovery targets, and added a concise cross-reference to `docs/reference/state-and-phases.md` for `akrogon stop`/`start` in `harden`.

### Reference pages

- `docs/reference/state-and-phases.md`: updated phase overview, phases table (`merge -> harden`, `harden` row, `failed` legal targets), `akrogon phase` syntax (`--slot <A|B|C|D>`), D's report guards, `merge_stamp` exclusion, per-seat field definitions, `errored`, `harden` field and `hardenSchema` nested record (`entry`, `recipe`, `started`, `reported`, `dropped`, `stripped`), and added `## Slot D: drops, time limit and stop/start` (entry conditions, 45-minute `RuntimeMaxSec` / `AKROGON_HARDEN_LIMIT_MS`, drop order, every drop reason string from `src/next.ts`/`src/phase.ts`, strip rules, and the single home for `akrogon stop`/`start` on a `harden` leaf per gap decision).
- `docs/reference/commands.md`: updated `Effect` cells (keeping every tested `Invocation` cell unchanged) for `seat` (refuses D always and every slot in `harden`), `phase` (refuses seat move into `harden`, no `failed` move from `harden`, D's `harden -> merge` guards), `land` (strip-once on `red`/`gate`/`conflict`), `stop`/`start` (concise cross-reference to `state-and-phases.md`), and `scoreboard` (`harden` attempts excluded).
- `docs/reference/config.md`: added optional `slots.d` across machine `config.yaml` (with clearly labelled `<harness>/<model>/<effort>` sample), repo `issues/config.yaml`, `ISSUE.md`/`EPIC.md` front matter, nearest-wins lookup, `akrogon config` display (`harden.recipe` in `harden`), and the no-nearer-switch-off rule.
- `docs/reference/files.md`: added `harden-ranges.md` and `harden-D.md` to Leaf folder records, noted `harden-D.md` after `dirty` exit in `review-B.md`, added `harden_drop` and rollback note to `log.jsonl`, added `harden` outcome to `merge-attempts.jsonl`, and noted `D dropped` / `seat_drop` prompt gap in Timing report.
- `docs/reference/skills.md`: added slot D to command-started seats and consultant contrast, added `## harden-issue`, and updated `## merge-issue`.
- `docs/reference/words.md`: added `slot D` -> `seat D`, `Harden` term, and updated `Lifecycle` and `Slot A and slot B`.
- `docs/reference/checks.md`: noted automatic `cleared-<run>.md` on D drops after `harden.started` and that `harden -> merge` requires no extra leaf `akrogon verify` receipt.
- `docs/reference/limits.md`: documented the `harden` exception to `max_active`.
- `docs/reference/roll-back-a-release.md`: documented that rolling back to a pre-harden release stops a whole repository from working once one `harden` run is in `issues/log.jsonl` or `issues/merge-attempts.jsonl` (not only the leaf in `harden`), plus `slots.d` and `harden`/`D` state-field rejections.

### Pictures (rendered with `rsvg-convert` into `$TMPDIR` and visually inspected)

All 12 edited SVGs were rendered via `rsvg-convert docs/pictures/<name>.svg -o "$TMPDIR/harden-pngs/<name>.png"` and inspected visually via `read` (and temporary PNGs removed afterward):

- `docs/pictures/lifecycle-phases.svg`: added optional `harden` (`slot D (optional)`) connected to/from `merge`, updated `failed` caption to `any active phase except harden can stop here`; re-rendered and re-inspected after shifting `all repaired` and wrapping `once per issue; drops to merge` to eliminate label/arrow proximity.
- `docs/pictures/merge-landing.svg`: updated step 3 (`Applies and routes`: `last leaf (slots.d): harden` / `otherwise: starts land unit`), subtitle, and conflict strip note; re-rendered and re-inspected.
- `docs/pictures/merge-exit.svg`: updated subtitle, `<desc>`, and bottom note for strip-once on `red`/`gate`/`conflict` over D's commits (and `dirty` never stripping).
- `docs/pictures/merge-turn.svg`: added note that returning from `harden` keeps `merge_stamp` and is not a repair return.
- `docs/pictures/task-tabs.svg`: stacked `opt. C, D` under `slot B` on the right of `slot A` inside the task tab and updated `<desc>`.
- `docs/pictures/repo-settings.svg`: updated `slots` side note and `<desc>` from `a, b and c` to `a, b, c and d`.
- `docs/pictures/lifecycle-route.svg`, `docs/pictures/routes-at-a-glance.svg`, `docs/pictures/hand-off-review.svg`, `docs/pictures/leaf-start.svg`, `docs/pictures/watching-progress.svg`, `docs/pictures/autopilot-hands-off.svg`: updated labels and `<desc>` for slot D alongside slot C.

## Code on main read beside the pages

- `src/routing.ts`, `src/state.ts`, `src/config.ts`, `src/phase.ts`, `src/next.ts`, `src/seat.ts`, `src/land.ts`, `src/stop.ts`, `src/log.ts`, `src/attempts.ts`, `src/status.ts`, `src/scoreboard.ts`, `src/timing.ts`, `src/timing-report.ts`, `src/batch.ts`, `src/scope.ts`, `src/hc.ts`, `src/record-allowlist.ts`
- `skills/harden-issue/SKILL.md`, `skills/merge-issue/SKILL.md`, `skills/watch-issues/SKILL.md`, `skills/watch-issues/scripts/observe.ts`, `skills/chart-issues/assets/handoff.md`
- `/home/ivan/Work/infra/akrogon/issues/open/harden/harden-step/harden-phase/{brief.md,design.md,implementation/report.md}`

## Proof results

- **Targeted doc & config tests** (on committed head `23fa39468a3e1b13b5fde08db5a8d07141489a53`):
  - Command: `akrogon run-check --name doc-tests-final -- bun test ./tests/docs-links.test.ts ./tests/docs-pictures.test.ts ./tests/docs-em-dash.test.ts ./tests/command-reference.test.ts ./tests/config.test.ts`
  - Result: `85 pass, 0 fail, 2215 expect() calls`
  - Artifact: `check doc-tests-final: 0 /home/ivan/Work/infra/akrogon/issues/open/harden/harden-docs/harden-pages/implementation/check-doc-tests-final-1798132005647-2311874.log`
- **Final `akrogon verify`** (on committed head `23fa39468a3e1b13b5fde08db5a8d07141489a53`, wall time `169s`):
  - `verify setup: 0 .../check-setup-1798132015098-2324507.log`
  - `verify format: 0 .../check-format-1798132019437-2324507.log`
  - `verify typecheck: 0 .../check-typecheck-1798132023179-2324507.log`
  - `verify test: 0 .../check-test-1798132183148-2324507.log`
  - `verify leaf 23fa39468a3e1b13b5fde08db5a8d07141489a53: green`
- **Done-criteria coverage**:
  - Criterion 1: covered in `docs/guide/09-lifecycle.md` (`### Whole-issue hardening (slot D)`) and `docs/guide/10-merging.md`, checked against `src/next.ts`, `src/phase.ts`, `src/land.ts`, `skills/harden-issue/SKILL.md`, and `harden-phase/brief.md` (10–20 minute measurement on five finished issues).
  - Criterion 2: covered in `docs/guide/01-install.md`, `docs/guide/02-set-up-a-repo.md`, `docs/guide/08-hand-off.md`, and `docs/guide/09-lifecycle.md` (`### Turning harden on, changing its recipe, and turning it off`), validated by `tests/docs-links.test.ts` and read beside `src/config.ts`.
  - Criterion 3: all 33 edited files across `README.md`, `docs/README.md`, `docs/guide/`, `docs/reference/`, and `docs/pictures/` checked against `src/` and `skills/`; all 12 edited SVGs rendered with `rsvg-convert` and visually inspected; validated by `doc-tests-final` and `akrogon verify`.
  - Criterion 4: covered in `docs/reference/state-and-phases.md`, `docs/reference/commands.md`, `docs/reference/config.md`, `docs/reference/files.md`, `docs/reference/skills.md`, `docs/reference/words.md`, `docs/reference/checks.md`, `docs/reference/limits.md`, and `docs/reference/roll-back-a-release.md`, verified line-by-line against `src/` and validated by `tests/command-reference.test.ts`, `tests/docs-links.test.ts`, and `tests/config.test.ts`.
  - Criterion 5: verified by grep over the full diff (`README.md` and `docs/`) and by the read-only docs-check helper; no page names a model as the model of slot D, and all sample `slots.d` recipes use `<model>`/`<effort>` placeholders explicitly labelled as samples.

## Docs check

Ran one read-only helper on `google-ai-ultra/gemini-4-neon` over `cf1a567cf2d559de870903f860c4842e9437a4df..HEAD`. It confirmed zero model prescriptions for slot D, checked all 50 untouched SVGs for stale sibling claims, and verified core claims against `src/` and `skills/`. Its one flagged item (`docs/guide/09-lifecycle.md:107` 10–20 minute figure) is the required measurement from `harden-phase/brief.md` (outside the sparse worktree) requested by Criterion 1 and `design.md`. No wrong text was found in `skills/` during inspection.

## Known limitations and unverified criteria

- Prose clarity and line-by-line equivalence for criteria 1–5 are verified by reading against code on main and await slot B's independent review in `check.review`.
- No `merge_checks` were run by seat A; the command's land run remains their only runner.
