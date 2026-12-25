# Design: harden-pages

## Binding decisions, verbatim

From `issues/chart/epic-review/forks/epic-review.md`, operator, 2026-12-24:

- "make sure that when we implement this, the documentation for Akrogon is updated. Also, make sure that we will have the config option to change the model as the fixer."
- "make sure the documentation is done by pi harness neon high effort llm. Make that a note." That is this issue's own slot A recipe in `ISSUE.md`. It is not to be named in the pages.
- "q1 - yes, ok": the names are `harden`, `harden-issue` and slot D.
- "Keep in mind, I only want to fix the most important things that break, not everything ad infinitum."

Standing design: `/home/ivan/.akrogon/releases/c959c151d5dfc78fcaad6d030cc70c29b48b0744/skills/chart-issues/assets/standing-design.md`. For this leaf: the proof of a page is reading it beside the code on main, named by file in the report. The repo's checks already cover links, pictures, dashes and the command table. No new test.

## Leaf architecture

- **The code on main is the source**, then `issues/open/harden/harden-step/harden-phase/design.md` and `implementation/report.md` beside it, which lists the record's fields and the drop reasons. Where they differ, the code counts. Never describe a behaviour not found in the code. The 10 to 20 minutes are a measurement from that leaf's `brief.md`, to be written as one.
- **Owned**: `docs/` and `README.md`. No change in `src/`, `tests/` or `skills/`. A wrong text found in a skill goes in the report.
- **Shape**: say it where a reader meets the subject today, as slot C is said now, and add no new page. The main place is `docs/guide/09-lifecycle.md`, then `docs/guide/10-merging.md` for what happens at the merge.
- **Starting list, not complete**: `README.md`, `docs/README.md`, guide pages 01, 02, 03, 07, 08, 09, 10, 11 and 12, reference pages `commands.md`, `config.md`, `files.md`, `skills.md`, `state-and-phases.md`, `words.md`, `checks.md`, `limits.md` and `roll-back-a-release.md`, and the pictures `lifecycle-phases.svg`, `lifecycle-route.svg`, `routes-at-a-glance.svg`, `merge-turn.svg`, `merge-exit.svg`, `merge-landing.svg`, `task-tabs.svg` and `hand-off-review.svg` with the text beside them. Search for `slot C`, `slots.c`, `check.review` and `check.repair` to find the rest.
- **Pictures** are changed only where they would be wrong, in their present style, and are rendered with `rsvg-convert <file>.svg -o <file>.png` into `$TMPDIR` and looked at. If the seat cannot open an image, its report says so and names the changed pictures, and slot B looks at them.

Exclusions: the machine config, the behaviour itself, and any rewriting of pages that are already right.
