# Brief: short-maps

## What

akrogon's three AREA.md files and docs/reference-index.md become maps again. Each entry says in one short line where to look for something. Statements about how things behave live only on their reference page or in the code.

## Why

src/AREA.md grew from 1 KB to 33 KB while staying at 40 lines, so a planner loads a second copy of the reference docs to find a file, and most changes to `src/` can make it false. It still leaves out `src/run-check.ts` and `src/status.ts`, two of the files that change most.

## Done-criteria

1. src/AREA.md, tests/AREA.md and skills/AREA.md hold only short pointers to real entry points, in their four sections. None describes how something behaves. Non-obvious patterns name only what sends a reader to the wrong place.
2. No knowledge is lost. The report names, for each removed or shortened line, the page or code that holds its facts. It lists separately each fact that was moved, with its new place, and each one dropped as false, with the reason.
3. docs/reference-index.md links the same areas, with one short line each, no counts and no behavior.
4. Starting from the index, a reader reaches the right file for these five tasks by following the maps: what `akrogon status` prints, when a check run has to wait, the time limits of a land, how consultants are asked, and the rules for guide pictures.
5. Each command in the maps names an existing verb, script or test file in a form it accepts. A command that changes anything outside the worktree, such as `install` or `close`, is checked by reading docs/reference/commands.md, never by running it.

Slot B judges 1 and 3, follows the five tasks of 4 itself, samples the list of 2 against the named places, and records its judgment and reason in its review.
