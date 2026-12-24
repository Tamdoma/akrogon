# Design: one-chart-reader

## Binding decisions, verbatim

### Signposts (issues/chart/chart-markers-revisit/forks/signposts.md), operator 2026-12-19


Operator, 2026-12-19, verbatim, after two `elid` reprints of the round:

> 1a | 2a | 3b - but consult with consultants about the fix first | 4a | 5a - I want it as close as how the fork element looks like with context

Account: 1a, 2a and 4a as printed. 3b with one condition: the three nearby bugs (Pending-steps prune protection, the fence-blind section reader, Held charts releasing their reports) join this chart, and their fixes go through the consultants (map, fork notes and rebuttals) before A picks them. 5a with one part added: an action-only owed step prints as close to a fork round's question block as possible (numbered heading as a question, plain context sentences, research line, recommendation, pitfalls avoided), with the reply words in place of options.

The session will prioritize: never deleting a live chart (1a), leaving other repos' records untouched (2a), fixing all six bugs in one chart after consultant review (3b), one shared check that sees pending needs (4a), and owed steps shown in fork-round shape (5a). It gives up: tidy-up of old dateless charts (1a), a strict record format (2a), a fast small chart (3b), and cheaper chart resumes (4a).

Traps the taken routes avoid: deleting a chart still in use (1a), 25 finished charts and 110 decisions showing as open (2a), nearby bugs forgotten (3b), a missed login or two checks drifting (4a), filler options (5a).

### Chart-record readers (forks/chart-readers.md), A under semi-autopilot


A's picks under semi-autopilot, 2026-12-19. Signposts deciding: 1a (keep when unsure), 2a (read records as they are), 3b (nearby bugs in this chart after consultant review).

- Q1 · O1. A `## Taken` section runs from its exact heading to the next unfenced level-1 or level-2 heading, except the full-form `## Operator decision (<name>, <date>)` heading, which stays inside it; the predicate for that heading is one export shared with door-open.ts's seed scan. A fork is taken when any of its `## Taken` sections holds a non-blank line that is not a heading of any level; fenced lines are content. A file counts once; list and JSON agree. Reason: classifies the whole corpus with one exception tied to the one documented heading-inside-Taken shape (signpost 2a). Rejected: O2 (open-ended next headings), O3 (signpost 2a).
- Q2 · O1. One exported function returns the last unfenced marker line's kind (a line starting at column one with `Handed off`, `Closed` or `Held`, followed by end of line or a non-word character, so a bullet like `- Closed 2026-01-01` is not a marker) and its date or null; `lastStage` and `chartEnd` are removed and every caller (status stage, report ownership, prune) uses it. The date is a calendar-valid `YYYY-MM-DD` directly after the word and whitespace, followed by end of line, horizontal whitespace or a colon; anything else gives no date. Prune: last Held, no date or a future date → nothing cut, captures included; dated end 60 days or older → whole folder; younger dated end → captures. Reason: signpost 1a, and "no date, no deletion" keeps prose lines from deleting anything once prune reads the loose grammar. Rejected: O2 (a prose line could trim evidence), O3 (drift).
- Q3 · O1. `section()` matches the exact trimmed title of an unfenced level-2 heading, reads to the next unfenced level-1 or level-2 heading, takes the first match as today, and ignores fenced bullets. Reason: decoys reach the due-check shell; nothing on disk needs a looser match. Rejected: O2.
- Q4 · O1. Prune keeps any chart with a live `## Pending steps` bullet (the existing none/nothing filter), folder and captures, through a predicate with its own name; plain status's `waiting steps:` line stays on `## Waiting steps`. Built in the same leaf as Q2. docs/reference/commands.md:66 and skills/prune-issues/SKILL.md:18 are made true: the status line names only charts with live `## Waiting steps` bullets, and a Pending bullet or a missing date alone adds no name there. Reason: signpost 1a; no reliable history signal; status stays readable. Rejected: O2 (50-78 history names per run), O3 (misses real steps).
- Q5 · O1. A held chart keeps owning its reports in `--reports`, labelled as held with its age; only Handed off and Closed release; leaf precedence unchanged. Reason: every other reader calls Held unfinished; the label shows the cause. Rejected: O2, O3.

Binding avoidance for the leaf: fixtures for a seed heading with no body, fenced fake Taken, `### `-only Taken, CRLF, empty-first-answered-second Taken; old close then suffixed hold, recent suffixed handoff, impossible date, future date, dateless close, exactly 60 days and one day less, `Closedown`, `2026-01-01oops`; decoy and fenced Waiting steps before and inside the real field and after a `# ` heading, with only a genuine harmless due command running; framework merge-speed's shape (60-day suffixed handoff plus legacy step) kept; apply only on disposable fixtures. Proof: before and after output of `status --charts`, `status --reports` and the prune preview (dry run) for every registered repo, read-only, each changed row explained by a rule above; never `--apply` on registered data.

Correction after leaf review, A, 2026-12-19, binding over the lines above (slots/merged/leaf-review-1.md):

- Q4: prune also keeps a chart whose `forks/signposts.md` `## Needs` holds a row whose latest status is `pending` or `late` (case-insensitive status word on the row's line; `none` and rows marked `supplied` do not keep it). Reason: loosening the end-line reader makes a suffixed, 60-day-old handoff whose only owed item is a pending needs row newly cuttable, which would lose the row with its original (signpost 1a).
- Q2: a future-dated Closed or Handed off line is ended for status and releases reports like any end; only prune waits on the date.
- Q5: the held owner line reads `held chart <repo>/<slug> <age>`, the age taken from CHART.md's modification time like other chart owners.
- Indented list lines under a field stay live bullets, as today.

### Leaf split (forks/split.md), A under semi-autopilot


A's pick under semi-autopilot, 2026-12-19: O1. Reason: two independently checkable outcomes; each report closes when its own work lands; the one real ordering need lives inside one leaf. Rejected: O2 (holds #218 and #219 on unrelated work), O3 (extra moving parts and a build order for one module).

### Exclusions

- forks/revisit-full-questions.md (seed decision from #220) and forks/revisit-report.md belong to leaf revisit-owed-in-full; this leaf changes no skill text except the one prune-issues sentence and no revisit or chart-check text.
- Signposts 4a and 5a belong to revisit-owed-in-full.
- Decorated `## Taken` titles (Tamdoma/akrogon#222), a second `## Provenance` heading (#223) and the door writing placeholders under `## Taken` (#224) are out of scope; their current behaviour stays.

/home/ivan/.akrogon/releases/e4a87d1efc3fc89763cbde21d5485540f4d1f4c8/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: the readers are mechanical rules with one right answer, so every criterion is proven by a recorded run or a kept small test at the real boundary (the `akrogon status` and `akrogon prune` commands and door-open.ts's due step on temporary repos built with the existing test helpers). Existing tests that assert the old behaviour (tests/prune.test.ts cases cutting a Pending-only chart) are false expectations and are changed, with the reason. tests/status.test.ts's suffix cases (trailing text after the date reads as ended) stay true. Criterion 7 is a recorded run over the real registered repos, read-only, from a directory outside every registered checkout so status does not narrow to one repo, before and after back to back so other sessions' edits do not mix in; private repos appear in the report as counts only: `akrogon prune` without `--apply` never writes, and `--apply` runs only on disposable fixtures. No paid or live run. LESSONS 2026-11-25 (split lines on every JS line terminator, test `\r`) and 2026-09-13 (AKROGON_HOME scratch with copied data) apply.

## Leaf architecture

- Owned surfaces: src/waiting.ts (or one new sibling module in src/ holding the chart-record readers), src/status.ts (`chartRow`, `reportHolders`, `ownerText` and the held label), src/prune.ts (`chartCuts` and its end and protection reads), skills/chart-issues/scripts/door-open.ts (imports the shared section reader and the shared full-form seed-heading predicate in place of its inline pattern in `seedScan`), tests/status.test.ts, tests/prune.test.ts, tests/door-open.test.ts, docs/reference/commands.md, skills/prune-issues/SKILL.md.
- Interfaces: one fence-aware line scanner (backtick and tilde fences of three or more, a closer at least as long as its opener, every JS line terminator); `section(markdown, title)` keeps its signature and returns live bullets of the first exact-title level-2 field; one end-line function returning `{ kind: 'handed off' | 'closed' | 'held', date: number | null } | null` (or the codebase's equivalent typed union); one taken predicate per fork file; one exported full-form seed-heading predicate; one prune protection predicate with its own name covering live `## Waiting steps` and `## Pending steps` bullets and `pending` or `late` rows in `forks/signposts.md` `## Needs`, while `hasWaitingSteps`/`waitingCharts` keep Waiting only.
- Consumers relying on changed state: `chartRow` (TAKEN and STAGE columns, JSON at the `--json` path), `reportHolders` and `ownerText` (`--reports` owner lines, read by the door's Open skip rule and handoff.md's `## Left open`), `chartCuts` and the prune plan (preview and apply), door-open.ts `dueChecks` (runs captured `Due check:` commands in a shell) and `seedScan`.
- Exclusions: no change to how charts are written, to the `waiting steps:` line's rule, to seed authentication, to records on disk, or to `--reports` for reports that are not mirrored open.
- Open for the plan: whether the readers live in src/waiting.ts or a new sibling module; how door-open.ts's existing fence scan in `seedScan` folds into the shared scanner without changing which seed headings it reports.
