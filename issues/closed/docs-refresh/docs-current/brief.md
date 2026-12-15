# Brief: docs-current

## What

Correct the statements listed in `design.md` `## Corrections` in `docs/` (pages, pictures, picture descriptions and alt text) and in `src/AREA.md`, `tests/AREA.md` and `skills/AREA.md`, and add the missing behaviour listed there once, on the page the list names. `README.md` was checked and needs no change.

## Why

Operators follow the guide and agents read the AREA files as grounding. Listed statements send them to a wrong place, promise something the command does not do, or leave out a step they have to act on.

## Done-criteria

1. Every item in `design.md` `## Corrections` is carried out at each place it names, and the resulting sentence, label, description or alt text agrees with the source the item cites, read at the leaf's head. Proof: `implementation/report.md` lists each item code with the file and the new text, and slot B opens each cited source and judges the meaning.
2. The changed text states current behaviour only. It never tells the reader that Akrogon or its documentation was changed, what it did before, or what was saved. Pages about the update and rollback commands still describe those commands. Proof: slot B reads the whole diff.
3. `src/AREA.md`, `tests/AREA.md` and `skills/AREA.md` each have at most 40 lines, keep exactly their four sections, and no line holds two bullets. Proof: a recorded run printing the line counts, the second-level headings and `grep -nE '\.- `' src/AREA.md tests/AREA.md skills/AREA.md`, which matches one line of `src/AREA.md` on the base and nothing on the head.
4. Every changed picture renders with its labels inside their boxes and no overlap. Proof: slot A and slot B each look at the rendered image of every changed SVG.
5. Links, anchors, the picture rules and the command table still hold. Proof: the twelve test files that read docs or AREA files, in a recorded run, and `akrogon verify` on the head.
6. The diff touches only files under `docs/` and the three AREA.md files. Proof: `git diff --stat` against the base in the report.
