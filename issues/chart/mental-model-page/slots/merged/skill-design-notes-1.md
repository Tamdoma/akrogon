# Merged notes: skill-design, batch skill-design-notes-1

Three notes (o1, o7, s0), relabelled. Other repos' files are named by role only.

## Q1. Reaching the recheck and finding the chart

- O1: use the chart-issues folder the door resolved at Open for both the exchange procedure and `exchange.ts`. [o1, o7, s0]
- O2 rejected: the installed link resolves to a newer release than this door's pinned folder today, so the exchange can change under a running door. [o1, o7, s0]
- O3 rejected: chart-issues would hold page knowledge, two skills change, and a recheck file can be older than the plan. [o1, o7, s0]
- Drop the "live consultant in the seat record" pre-check: the record keeps replaced seats, so reading liveness copies the exchange's logic. Send the batch and decide on what returns. [o7]
- Chart choice: a chart named with the command, else the chart this door conversation is working on; no seat-file match; a session with no door Open has no pinned folder and no working chart and stops. [o7] The active chart supplies plan and roster; a terminal match can select ended work. [s0, o1]
- The page is drawn only when every prompted consultant returned and each return lists its 2 or 3 completed helpers and what each read; a missing list counts as not rechecked; a drop stops this run with the gap reported. [o7, s0, o1]
- Batch `page-recheck-<n>`, n from the existing files in `slots/`; a fresh batch per check, resumed on interruption; a changed plan is not drawn from an old result. [o7, s0]
- `--mode` comes from the door's latest mode record. [o7]
- Stop when the pinned folder is unavailable rather than mixing releases. [s0]
- A's leaning: O1 with all of the above.

## Q2. Putting the page together

- O1: `assets/head.html` and `assets/tail.html`, the agent writes one fragment, `cat` joins them. [o1, o7, s0]
- O2 rejected: the only job left beyond `cat` is the date; typecheck and format cover only chart-issues scripts, so a script here is unchecked or needs its own setup. [o1, o7, s0]
- O3 rejected: about 16 KB reread per page and edits inside the brand CSS. [o1, o7, s0]
- No date slot in the head: the as-of line is the fragment's first element, its date taken from the recheck, never the browser clock. [o7, s0]
- A short components list (classes and the motion convention) ships as an asset read at build time, not a second copy of CSS. [o1, o7, s0]
- The fragment sets geometry only; colours come from the head's tokens. [o7]
- Diagrams are static inline SVG or HTML; script only for controls that recalculate (estimate, not measured: about half the output per page). [o7]
- The tail script sets `document.title` from the first heading. [o7]
- The pause control sits before the first animation, its handler in the tail; pause and reduced motion cover diagrams redrawn by controls. [s0]
- The fragment is temporary; only the dated page is returned. [s0]
- A's leaning: O1 with all of the above.

## Q3. Proof

- Recorded runs through `akrogon run-check` prove behaviour: the real assembly on a neutral plan with real public facts; actual resource requests checked apart from outbound citations; a control changes a result; motion before and after pause, resume and reduced motion; narrow and wide, online and offline; one price traced from its source page to the displayed cost; a reader explains the system back and a judging agent reads rules 3 to 8. [o1, o7, s0]
- O1 trimmed: one kept small test over head, neutral fixture and tail, each case with a keep reason: no external load but the Google Fonts hosts; no SMIL and no base64 raster; the pause class is used by a CSS rule that pauses animation and a reduced-motion rule exists; the joined script parses; every listed component class exists in the head CSS; the named chart-issues section and script exist (possibly a step in `tests/docs-links.test.ts`). Drop "font stacks" and "one file". [o7]
- O2: no permanent suite check by default; markup detection proves neither the control nor the page. [s0]
- Kept tests are the planner's under the keep rule, not prescribed by the design. [o1]
- O3 rejected: a browser dependency for one skill. [o1, o7, s0]
- Reduced-motion and offline browser flags must be confirmed before the screenshots are relied on. [o7]
- The fixture is a made-up plan with placeholder URLs, structure only (N1). [o7, o1]
- A leaf has no consultants, so its run proves build and page only; who proves the recheck step: a door waiting step for the first real run, or a stated limit. [o7]
- A's leaning: recorded runs as listed; kept tests left to the planner with o7's keep reasons as input; the recheck step is a stated limit read by the reviewing seat against `## Blind peer exchange`.

## Q4. Memory file removal

- O1: a door-owned waiting step after the skill is installed. [o1, o7, s0]
- O2 rejected: a leaf writes outside its worktree before release and its committed design would name another repo's path. [o1, o7, s0]
- Due check reads the installed entry and its shipped assets, not a same-name file alone. [s0]
- Done check: the memory file is absent and no index line points to it (the index holds only that line today, per a helper). [o7] Compare the index with its prior contents minus the matching line; stop on a changed or doubled entry. [s0]
- Before deleting, reread the memory and report any rule the installed skill lacks to the operator in place of deleting. [o7]
- A's leaning: O1 with all of the above.

## Q5. Name

- O1 `mental-model-page`: the operator's own phrase and what comes out. [o1, o7, s0]
- O2 rejected: "chart" and "picture" already mean other things in akrogon. [o7, s0]
- The description states the active-chart and operator-request requirement so a generic diagram request does not start reviews. [s0]
- A's leaning: O1.

## Questions the fork does not ask

- The page draws taken decisions as decided and open forks marked open. [o7]
- Same-day reruns: the map's rebuttal carried one file per run; a timestamped name keeps both. [o7]

## Where positions differ

- Q3: a prescribed kept test [o7] against none by default [s0] against left to the planner [o1].
- Q3: the recheck step proven by a door waiting step or a stated limit [o7 asks; o1 leans stated limit].

## Not carried

- none

## Rebuttal (batch skill-design-rebuttal-1, 2026-12-19, labels h6 and m8)

- Q3 kept tests: h6 defends naming two failures no kept test reaches, R1 (chart-issues renames `## Blind peer exchange` or moves `scripts/exchange.ts`) and R2 (a listed component class missing from the head CSS); verified: `tests/docs-links.test.ts:172-173` lists only `skills/chart-issues/` files. m8 defends no prescribed assertions, a lasting test only for a named failure existing tests miss. Outcome: carried together; the design names R1 and R2 with keep reasons and leaves the form to the planner; the pause, SMIL, raster and parse checks are optional planner input.
- Q3 recheck as a stated limit: h6 defends a door-owned real run before the memory deletion; m8 defends the door verifying actual exchange and helper evidence at the first operator-requested run, no extra paid run. Outcome: carried as one waiting step: the deletion is due only after the operator's first real page run, whose merged recheck batch shows each return's helpers; no demonstration run is bought. The leaf's proof is stated as limited to the page.
- Q3 price trace: h6. Outcome: kept in the leaf's run, stated as not proving the recheck.
- Same-day reruns: h6. Outcome: the as-of line shows the same date and time as the file name, both from the recheck's completion.
- Q1 named chart: m8. Outcome: a named chart must be an open chart this door session works on; a mismatch or ambiguity stops before anyone is contacted.
- Q1 roster and A's helpers: m8. Outcome: an empty roster stops before send; before drawing, the prompted roster is reconciled with completed returns, and A's own 2 or 3 completed helpers are required too.
- Q4 parity: m8. Outcome: the memory is compared by obligations after the locks (1b, N1, brand-source); only missing still-applicable rules go to the operator in place of deleting.
