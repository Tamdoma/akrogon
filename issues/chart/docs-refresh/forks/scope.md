# What the refresh changes, how it is checked and who writes it

## Question

Decision record under Full autopilot (A answers). Evidence: `../../tier-no-github/slots/merged/map.md` (map returns d6, v5, w1, p6; rebuttals a5, l9, x6), each finding then opened at its source by A at 24f5c2b6 on 2026-12-15.

### 1 · Which findings go in?

Research: better-than-training · src/, skills/ and the pages at 24f5c2b6, read 2026-12-15 · most proposed corrections hold, some describe optional detail · it split the list into wrong statements, missing operator behaviour and leave-outs.
- 1a: every verified wrong statement, plus missing behaviour that changes what an operator does or where a maintainer looks, once on the owning page. Cost: about 60 small edits.
- 1b: wrong statements only. Cost: two operator skills, the wrong-note close and other steps stay undocumented.

### 2 · How is correctness checked?

Research: better-than-training · tests/docs-links, docs-pictures, docs-em-dash, command-reference and hold-retired tests (42 pass on the base) · they check structure, never meaning · it made the reviewer's source reading the proof.
- 2a: the list in the design is the checklist, B opens each source, the existing doc tests stay green, changed pictures are rendered and looked at. Cost: review time.
- 2b: new kept tests for skill headings and AREA length. Cost: a test for a one-time miss.

### 3 · Who writes the text?

Research: operator · INTAKE.md changed list · "Use AGY neon high to rewrite, and you can do this in manual route here" · it fixed the writer and the route.
- 3a: agy gemini-4-neon at high effort, started by the door as its own terminal, writes into the leaf worktree from the design's list. The door holds slot A, reads every changed line against its source, commits and reports. B reviews. Cost: one extra terminal.
- 3b: the door writes. Cost: against the operator's words.

### 4 · What do pages say where the code looks unfinished?

Research: better-than-training · src/config.ts `repoSchema`, src/next.ts setup step · the page and the code disagree in two places · it separated the page text from a product change.
- 4a: pages state what happens at the landing commit, and the product question is its own report. Cost: the page describes a setting with no effect.
- 4b: change the code here. Cost: a product change in a documentation task.

## Findings

- `fix_rounds` in repo config has no reader in src since 57e6523c. Filed as Tamdoma/akrogon#216.
- The setup lock file is resolved inside each worktree. It guards one worktree's install against another setup or check there. Nothing was observed to go wrong, and an older design names it "in the worktree", so only the page's claim is wrong and nothing is filed.
- Dropped from the map's lists, each with its ground:
  - v5 10, 11, 20, 23 (Closing line), 24; w1 D09, D10: selective summaries, not wrong, or stated on the owning page (a5, x6).
  - v5 17: the flags are in commands.md (a5, l9, x6).
  - w1 D02, D07, D17, D22, D23, D24, D28: internal detail or stated on the owning page.
  - d6 W16, W46, L1, L2, L5, L7: not wrong in a way a reader acts on (l9 3.4, x6 R9).
  - v5 8 for init-akrogon: no rule says only the operator may start it (a5).
  - v5 26 except deadline.ts and scoreboard.ts: in the named source files, and src/AREA.md is full (a5).
- Standing dissent: v5 asks for a kept test that every skill has a heading and AREA files stay within 40 lines. Not taken: 2a.

## Charting proofs

- Doc tests on the base: `akrogon run-check --name docs-tests-base --holder <chart>/direct -- bun test ./tests/docs-links.test.ts ./tests/docs-pictures.test.ts ./tests/docs-em-dash.test.ts ./tests/command-reference.test.ts ./tests/hold-retired.test.ts` at 24f5c2b6: 42 pass, 0 fail. Free.
- Picture rendering: `rsvg-convert -o <png> docs/pictures/lifecycle-phases.svg` exits 0 with an image. Free.
- Writer model: `agy models` lists `gemini-4-neon-high`, and the machine config's agy line is `agy --model {model}-{effort} --mode auto`. The same start verb ran agy as consultant D in this session. Limits: the high-effort writer itself is first started in the build.

## Taken

A's picks (Full autopilot), 2026-12-15:
1. 1a, signpost 5a. Rejected 1b: the operator asked for the documentation to be brought up to date, and an undocumented operator skill is a gap.
2. 2a, signpost 4a. Rejected 2b: the keep rule, since the tests would count headings and lines for a one-time miss.
3. 3a. The writer and the route are the operator's words, not A's pick. Rejected 3b.
4. 4a. Rejected 4b: signpost 5a limits this chart to documentation.

Traps avoided: text that narrates change (5a), a structural test read as proof of meaning (2a), the writer's plausible but false sentence (3a, every line read at its source by A and B).
