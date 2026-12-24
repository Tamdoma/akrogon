# Implementation report: one-chart-reader

Base: be3511e6fd155afb62a5b6b439a51d8d17ea660f (origin/main at both refreshes; branch already on it, no rebase move, no conflict)
Head: 02955b3d570ff0bcd469782dbec15291a51bf1af
Commits: e47514ab (planning tests, already on branch), db2c390b (readers), 02955b3d (docs corrections from the docs check)

## Changed files and reasons

- `src/waiting.ts`: one fence-aware line scanner (`scannedLines`/`unfencedLines`, backtick and tilde fences of three or more, closer at least as long as opener, every JS line terminator); `section()` matches the first exact trimmed title of an unfenced level-2 heading and ends at the next unfenced level-1 or level-2 heading, ignoring fenced bullets; one exported `lastEndMarker` (last unfenced column-one `Handed off`/`Closed`/`Held` marker, calendar-valid date directly after the word or no date); shared `isSeedDecisionHeading`; `forkTaken`; `hasPruneProtection` (live Waiting or Pending bullet, or a `pending`/`late` last whole-word status on a non-blank unfenced `## Needs` line in `forks/signposts.md`).
- `src/status.ts`: `chartRow` uses `forkTaken` and `lastEndMarker`; `reportHolders` labels a held chart `held chart <repo>/<slug> <age>` (age from CHART.md mtime) in the chart-owner bucket so a leaf holding the same source still wins, and only Closed or Handed off releases reports to `ended`; `lastStage`/`ChartStage` removed.
- `src/prune.ts`: `chartCuts` uses `hasPruneProtection` and `lastEndMarker`; last Held, no date, or a future date cuts nothing including captures; a valid date 60 days or older cuts whole, a younger valid dated end trims only `direct/` captures; `chartEnd` removed.
- `skills/chart-issues/scripts/door-open.ts`: `dueChecks` keeps reading Waiting plus Pending through the shared `section()`; `seedScan` keeps its heading classification and takes fence tracking from `unfencedLines` and the full-form test from `isSeedDecisionHeading`.
- `tests/status.test.ts`, `tests/prune.test.ts`, `tests/door-open.test.ts`: planning-commit criterion steps (C1 to C6), including the corrected Pending-steps prune expectation.
- `docs/reference/commands.md`, `skills/prune-issues/SKILL.md`, `src/AREA.md`: C8 sentences and the AREA pointer below.

Plain `akrogon status` `waiting steps:` line unchanged in rule (`hasWaitingSteps`/`waitingCharts`, Waiting only). No records on disk rewritten. No paid or live runs. `prune --apply` ran only on disposable test fixtures; corpus prune ran preview only.

## Refresh

Both refreshes (pass start at e47514ab, implement end at 02955b3d) fetched origin and found the branch already on origin/main be3511e6. No refresh moved the branch, no conflict arose, `AKROGON_BASE` stayed be3511e6fd155afb62a5b6b439a51d8d17ea660f.

## Criterion proofs

- C1 Taken: `one-chart-reader: --charts taken counts only answered Taken sections and json agrees` in tests/status.test.ts (step added by planning commit e47514ab). Green in the targeted run and in `akrogon verify` at 02955b3d.
- C2 one end-line function: stage steps in tests/status.test.ts and the prune matrix in tests/prune.test.ts, green as above. Symbol removal, recorded run at db2c390b working tree (reader code unchanged in 02955b3d): `grep -rn 'lastStage\|chartEnd' src skills/chart-issues/scripts/door-open.ts` printed nothing (grep exit 1). Log: `check symbol-grep: 0 /home/ivan/Work/infra/akrogon/issues/open/chart-record-readers/one-chart-reader/implementation/check-symbol-grep-1797676911948-1669385.log`
- C3 prune end and age matrix: `one-chart-reader: prune cuts by the last suffixed end marker and its valid date`, green as above.
- C4 Pending steps and Needs rows: corrected kept prune test `prune-records: waiting steps keep an ended chart whole and its direct captures` (Pending-only chart now kept, `- none` sibling cut, 60-day suffixed-handoff-plus-legacy-step shape kept), the new needs-row prune test, and the plain-status addition. The plain-status test never went red at planning because its rule does not change. Deliberate break proof: `waitingCharts` was temporarily changed to use `hasPruneProtection` (reading Pending bullets and Needs rows for the `waiting steps:` line), the kept test went red with `waiting steps: chart, needs-only, pending-only, waiting-ended, waiting-open` against expected `chart, waiting-ended, waiting-open`, then the break was reverted before committing. Log: `check plain-status-break: 1 /home/ivan/Work/infra/akrogon/issues/open/chart-record-readers/one-chart-reader/implementation/check-plain-status-break-1797676908568-1669049.log`
- C5 decoy and fenced headings: steps in tests/status.test.ts (Fog, `--reports` provenance), tests/prune.test.ts (protection) and tests/door-open.test.ts (only the genuine due command runs), green as above.
- C6 held chart owns reports: `one-chart-reader: --reports held chart owns its reports and a later end releases them`, green as above.

Targeted run before committing db2c390b (working tree identical to that commit for the exercised files): `akrogon run-check --name criteria-one -- bun test --timeout=120000 ./tests/status.test.ts ./tests/prune.test.ts ./tests/door-open.test.ts --test-name-pattern 'one-chart-reader|waiting steps keep an ended chart|plain status names charts'` gave 10 pass, 0 fail. Log: `check criteria-one: 0 /home/ivan/Work/infra/akrogon/issues/open/chart-record-readers/one-chart-reader/implementation/check-criteria-one-1797676851227-1660689.log`

Full kept files at the same tree: `akrogon run-check --name relevant-files -- bun test --timeout=120000 ./tests/status.test.ts ./tests/prune.test.ts ./tests/door-open.test.ts` gave 60 pass, 0 fail in 16.24s. Log: `check relevant-files: 0 /home/ivan/Work/infra/akrogon/issues/open/chart-record-readers/one-chart-reader/implementation/check-relevant-files-1797676904685-1663156.log`

Typecheck at the same tree: `akrogon run-check --name typecheck-one -- bun run typecheck` exit 0. Log: `check typecheck-one: 0 /home/ivan/Work/infra/akrogon/issues/open/chart-record-readers/one-chart-reader/implementation/check-typecheck-one-1797676864818-1662161.log`

Final verify on committed head 02955b3d: `akrogon verify` printed `verify leaf 02955b3d570ff0bcd469782dbec15291a51bf1af: green` (setup, format, typecheck and test legs all exit 0; test leg wall time about 4 minutes). Logs under this folder: `check-setup-1797677002111-1680352.log`, `check-format-1797677005440-1680352.log`, `check-typecheck-1797677008489-1680352.log`, `check-test-1797677243332-1680352.log`.

## C7 registered-corpus comparison

Recorded run at reader commit db2c390b (02955b3d changed only docs and src/AREA.md, no reader code): from a directory outside every registered checkout, back to back in before/after pairs, the installed `akrogon` (release be3511e6, the base) and `bun <worktree>/src/akrogon.ts` each ran `status --charts`, `status --reports` and `prune <repo>` preview for every repo in `akrogon config` (13 repos), through `akrogon run-check --name corpus-compare2`. All commands exited 0. Charts parsed: akrogon 37, framework 389 and the rest as in the log; reports parsed where mirrored open reports exist. Age column and non-chart prune lines excluded, per the criterion.

- Akrogon's changed charts: none. No stage, TAKEN, FOG, report-owner or prune fact changed in the akrogon repo.
- Other repos' changes, counts per repo and rule (no chart names or report identities from those repos):
  - framework: Q2/prune 2, Q4/prune 16
  - pi-extensions: Q4/prune 2
  - mdcny-ghl-data-pulls: none
  - boulevard-automation: Q4/prune 1
  - clinique-la-roya: Q2/prune 1
  - lens: none
  - Himne: Q2/prune 2, Q4/prune 1
  - lingua-relay: Q1/taken 1
  - blepsis: none
  - varhop: Q4/prune 2
  - herdr-setup: Q1/taken 1
  - patientnow-automation: none
- Total fact diffs 29, unexplained 0. Q1 is the Taken predicate (non-heading line, seed heading inside the section), Q2 the shared end marker and its valid date (Held, dateless, impossible or future dates, suffixed dates now recognised), Q4 prune protection (live Pending bullet or pending/late Needs row now keeps folder and captures).
- Taken predicate over every fork file on disk: 1681 fork files, 1659 taken, 111 whose `## Taken` opens with a full-form seed heading followed by a body, 0 of those not taken.

Log: `check corpus-compare2: 0 /home/ivan/Work/infra/akrogon/issues/open/chart-record-readers/one-chart-reader/implementation/check-corpus-compare2-1797676975446-1676564.log`

## C8 docs sentences

Recorded run at 02955b3d: `akrogon run-check --name docs-c8 -- sh -c 'sed -n "44p;66p" docs/reference/commands.md; echo ---PRUNE-SKILL---; sed -n "18p" skills/prune-issues/SKILL.md'` exit 0. Log: `check docs-c8: 0 /home/ivan/Work/infra/akrogon/issues/open/chart-record-readers/one-chart-reader/implementation/check-docs-c8-1797676995515-1679528.log`

Quoted sentences (base text against leaf text):

- Status row, `--reports` owner sentence: "else each chart with no end marker whose INTAKE.md `## Provenance` lists it (with its age) and each held chart that lists it, shown as `held chart <repo>/<slug> <age>` with the age from CHART.md's modification time, else `none` naming the ended charts and closed leaves that list it. A later Closed or Handed off line releases a held chart's reports; only Closed and Handed off release reports, and a leaf holding the same source still comes first."
- Status row, `waiting steps:` sentence: "it names only charts whose first `## Waiting steps` section holds a live bullet, so a live `## Pending steps` bullet or a `pending` or `late` signposts needs row alone puts no name on that line"
- Prune row: "A chart is left untouched (no whole cut and no `direct/` capture trim) when it holds a live `## Waiting steps` or live `## Pending steps` bullet, when `forks/signposts.md` `## Needs` holds a `pending` or `late` row, when its last end line is Held, or when its end date is missing, unclear or impossible, or in the future; only a Closed or Handed off last end line with a valid date 60 days old or older cuts the whole chart, and a younger valid dated end loses only its captures."
- Prune skill dry-run paragraph: "Plain `akrogon status` names only charts with live `## Waiting steps` bullets on the repo's `waiting steps:` line, so a chart prune leaves alone only for a Pending bullet, a needs row, a hold or a missing, unclear or future end date is not named there, while such a chart that also holds a live `## Waiting steps` bullet is named."

Docs check: one read-only helper on this seat's model (`docs-one-chart`) checked the base-to-head diff against tracked docs, skills and pictures before the last verify. It returned three false statements (the old TAKEN "non-empty" wording, an overbroad prune-skill sentence for held or dateless charts that also hold a Waiting bullet, and a `waiting steps:` completeness claim that ignored the first-section rule for duplicate headings) and one missing `src/AREA.md` entry for `src/waiting.ts`. All four were corrected in 02955b3d. Its other checked statements (guide, shapes, handoff, chart-issues due and seed text, pictures) still hold.

## Known limitations and unverified criteria

None open. C1 to C6 are proven by kept tests green in `akrogon verify` at 02955b3d, C2 symbol removal by the recorded grep, C7 by the corpus-compare2 run (29 diffs, all explained, 0 seed-body violations), and C8 by the quoted sentences. The corpus comparison excludes the age column and non-chart prune lines as the criterion states.
