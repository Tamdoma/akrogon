# Merged map: mental-model-page

Batch `map`, three notes (n3, o1, r1), relabelled. Other repos' files are named by role only (operator instruction in force). Their paths are in INTAKE.md `## Location` and `## Observation`.

## Outcome

- Inside a chart door, on the operator's request, the skill rechecks the chart's plan with the door's consultants, then writes one dated HTML file in that chart's folder that pictures the planned system from zero, under the eight seed rules and the signposts answers. [n3, o1, r1]
- Home: a new folder under `skills/` with `SKILL.md` and its assets. `src/install.ts` links every `skills/` directory, `src/release.ts` archives every file type, `tests/install.test.ts` lists `skills/` dynamically, so no installer or test edit. [n3, o1, r1]
- Done also needs the operator's memory file and its index line deleted once the skill is on main. [o1, n3, r1]

## Facts that shape options

- Page size: about 122 KB, of which about 79 KB is a base64 PNG logo, 10 KB CSS, 20 KB script, about 13 KB HTML; 6 sections, about 11 diagrams drawn by script with no library. [o1, r1]
- Logo: the brand's light-ground "SVG" logotype is 214 KB because it wraps raster images. A pure-path vector logotype of about 6 KB, 8 paths, exists in the brand's site source. The mark's paths are already public in akrogon's `docs/pictures/mode-and-route.svg`, sized for a picture corner with a "created by" line. [o1, n3, r1]
- `exchange.ts` accepts any batch name matching `^[a-z0-9][a-z0-9-]*$` and refuses to run without `HC_TERMINAL_ID`. [o1, r1]
- `tests/docs-links.test.ts` refuses a relative link from a skill file to a path outside its own folder. No skill cites another skill's assets today. [r1]
- The only "am I in a chart" rule today: revisit-issues matches the chart whose latest A seat in `seats.yaml` equals `$HC_TERMINAL_ID`. [r1]
- No rule text or machinery exists for consultants running QA helpers through hc. [r1]
- No browser, HTML-render or `node --check` test and no browser dependency in the repo. A chromium binary exists on this machine. [r1]
- An `.html` file in a chart folder is not on the records allowlist, so it stays local; prune can remove the whole chart folder after 60 days. Local is not archived. [n3, o1, r1]
- Hand-kept lists a new skill joins: `skills/AREA.md`, `docs/reference/skills.md`, `docs/README.md`, `docs/reference/limits.md`, `README.md`, `docs/guide/12-when-work-stops.md`, `docs/pictures/journey.svg`. [n3, o1, r1]
- Contrast: brand sage #90A985 on parchment #F4F1E6 measures 2.26:1, below WCAG AA for small text. [n3]
- The reference page: three infinite CSS loops, two SMIL animations, a bounce, no pause control; its reduced-motion rule covers CSS animation only; no vendor URL; 2 off-palette colours and 3 gradients. [n3, r1]

## Forks

### K1. How the skill reaches the recheck

- O1: separate skill; names chart-issues' `## Blind peer exchange` by section and finds `exchange.ts` through the sibling skill link the installer creates; one test that the named section and script exist. Cost: coupling to chart-issues' path. [o1, r1, n3]
- O2: page instructions become a chart-issues asset. Cost: breaks the seed lock "the skill exists", hides it from skill lists, grows a 43 KB skill every door loads. [r1]
- O3: separate skill; the recheck is a door move chart-issues owns, the new skill requires a dated merged recheck file. Cost: stale recheck passing as current unless dated. [r1]
- O4: the skill writes its own recheck loop. Cost: a second untested exchange, the trap 3a avoids. [o1]
- A's leaning: O1.

### K2. When the recheck is short of seats

- O1: no consultants, A's own 2 or 3 hc helpers carry it, and the page says only A rechecked. [o1]
- O2: stop before drawing when there are no consultants, a participant is missing or a seat cannot run 2 or 3 independent hc helpers. A zero-return exchange proves nothing. [n3]
- Each return lists its helpers and what each read, so a missing helper step shows at merge. [r1]
- Two helpers each by default limits spend. [n3]
- A's leaning: O2 for a consultant lost mid-recheck; open on a single-slot door.

### K3. What the page may claim

- Every price is read at the vendor with date, URL, tier, currency, billing period and quantity. [n3]
- Unread prices show as unverified, stay out of verified totals, and partial sums are labelled. [n3]
- Plans with no prices: rule 1's "every price" needs a stated behaviour, for example every externally checkable fact. [r1]
- The page carries one snapshot date from the recheck, and interactive inputs default from it, never from today. [r1]
- A's leaning: carry all four.

### K4. How much of the page is fixed (token spend)

- O1: fixed CSS and logo only; the agent writes all HTML and diagram script each time. Cost: about 30 KB output per page, diagrams redrawn and overlaps recur. [r1]
- O2: a template holding CSS, logo, font links with system fallback, pause and reduced-motion wiring, date slot and checked-facts table; the agent writes sections and diagram script into it. [o1, n3, r1]
- O3: O2 plus data-driven diagram renderers. Cost: a small framework; pages bend to existing diagrams, against rule 8. [r1]
- Assembly sub-question: a build script that inlines the agent's fragment (agent never reads CSS or logo bytes) [o1], or plain file copy and edit, which keeps the skill free of code and outside the `tsconfig` and format scope that covers only chart-issues scripts [r1].
- Diagram-kind guidance sits in an asset read only at build time. [r1]
- A's leaning: O2; assembly open.

### K5. Logo and CSS sources

- Logo O1: reuse the mark already public in akrogon's pictures. Cost: a corner-sized mark with a "created by" line, maybe not the approved lockup. [r1]
- Logo O2: the 6 KB vector logotype from the brand's site source. [o1, n3, r1]
- CSS: the brand design file and the live site layout disagree in 6 places; the leaf names which source each value follows; lean the approved page, since 2a names it. [r1]
- Keep palette colours only, drop gradients and off-palette colours. [o1, r1]
- Small text in ink, not sage, for contrast. [n3]
- A's leaning: logo O2, CSS from the approved page's look minus off-palette colours, small labels in ink.

### K6. Motion

- CSS animation only, no SMIL, so one reduced-motion rule and one pause class stop all motion. [r1, n3]
- One shared pause control and reduced-motion stop in the template. [o1, r1]
- Motion only where it traces a direction or transition; controls only where changing an input teaches something; no mandatory calculators or decorative loops. [n3, r1]
- A's leaning: carry all three.

### K7. Snapshot file

- One file per run, timestamped name, visible as-of date, exact path returned, ignore status verified before writing. [n3]
- `page-<date>.html` or one fixed name, local, removed with the chart. [o1]
- A's leaning: timestamped name.

### K8. Proof

- Mechanical in `bun test`, no browser: the skill folder and frontmatter; links resolve; the named chart-issues section and script exist; the template or sample has one file, no external URL but the Google Fonts hosts, no base64 raster, inline SVG logo, reduced-motion rule, pause control, no SMIL, font stacks ending in system families; the sample's script parses; every checked-facts row has a URL and date or the unverified mark. [o1, r1, n3]
- Judging agent: a screenshot online and with the network blocked (fallback fonts change widths, SVG text does not wrap), narrow and wide; rules 3, 5, 6, 7, 8 on the sample; every animation shows direction; a fresh reader explains the system back from the page. [n3, r1]
- A recorded neutral run through the real skill with evidence of review before rendering. [n3]
- Mechanical overlap detection is weak (engine differences in text boxes), so overlap stays with the judging agent. [r1]
- A's leaning: string and parse checks in `bun test`, browser look as a skill step and a leaf proof.

### K9. Memory file removal

- O1: a waiting step owned by the door, due check on origin/main for the skill's SKILL.md, done check pointing at INTAKE.md for the file and index line. [o1]
- O2: a leaf step with shown evidence, outside the repo. [r1]
- Remove once, after the released skill is discoverable; verify both absences and that other index entries remain. [n3]
- A's leaning: O1 with n3's checks.

### K10. Start and name

- Operator-invoked only; stops outside a chart, reusing revisit-issues' seat match wording. A-offered pages would spend 6 to 9 helper sessions unasked. [r1, o1]
- Name pattern verb-noun; the folder name is the slash command. [r1]
- A's leaning: operator-invoked only.

## Pitfalls with their removal

- `elid` is the operator's private alias; the skill spells out the simplification pass. [o1, r1]
- Content-specific selectors from the reference page; keep generic components only. [o1, r1]
- Fallback fonts overflow SVG labels offline; one offline screenshot in the page check. [r1]
- The recheck dominates cost (6 to 9 helper sessions); token saving applies to the build step, correctness ranks first by rule 1. [r1]
- The skill reaches doors only at the next release link; removal waits for main. [o1, n3]
- Opening the page tells Google the viewer's IP; decided by 4b, a template change later if reversed. [r1]

## Lock readings

- 2a and 1b against N1. N1's question asked about "an example or test input" and its reason was vendors and prices. Reading: brand tokens, style rules and generic component shapes may enter; no text, number, data, name or selector tied to that plan. [o1, r1] Against: N1 excludes every part; rebuild the look from independent brand sources. [n3] r1 asks the operator's yes for the reading.
- "Everything inline" with 4b: one file, fonts excepted. [r1]
- 2a with 6: keep the look, drop motion that shows no direction. [r1]
- 2a with rule 1: a URL per checked fact. [r1]
- "Minimize token spend" with rule 1: the recheck is not cut. [r1]

## Outside this chart

- The chart's own intake and signposts records, eligible for commit to the public repo, name another registered repo's files. Already carried as unanswered for the operator from the previous chart; not this chart's outcome. [n3, r1]
- The reference page's reduced-motion rule misses its SMIL animations. A dated private snapshot; not corrected. [n3, r1]
- No test ties `skills/` to the skills reference. Not observed failing. [r1]
- Brand logo files named `.svg` that wrap rasters; a legacy guidelines file contradicts the design file. Not in a registered repo. [r1]

## Not carried

- K1 O2 [r1]: breaks the seed lock "the skill exists in akrogon".
- K1 O4 [o1]: a second untested exchange, the trap signposts 3a avoids.
- K4 O1 [r1]: concrete cost, about 30 KB output per page and repeated overlap fixes.
- K4 O3 [r1]: extra moving parts, and rule 8 lets purpose, not available renderers, decide sections.
- K5 logo O1 [r1]: not the approved lockup; O2 is 6 KB with no raster.
- journey picture omits `prune-issues` [r1]: the picture lists the `prune` command, which covers it; not a defect.
- Intake path one level off [r1]: the seed's text, not akrogon's; it changes nothing built.

## Rebuttal (batch `map-rebuttal`, 2026-12-19, labels d2 and t4)

- Lock reading 2a and 1b against N1: d2 defends N1 as excluding every part (signposts `## Needs` supplied line); t4 defends that neither reading is settled by the records, since a rebuild from brand rules can only be shown to match 2a by comparing with the reference page. Outcome: the reading is withdrawn; the conflict goes to the operator as fork `brand-source` before K4, K5 and K8 are taken.
- K2 O1 (A alone rechecks): d2 and t4 defend stopping, on rule 1 "with the consultants" and signposts 3a. Outcome: carried; a door with no participating consultant stops before drawing and says why. K2 O1 moves to not carried on the ground "against rule 1 and 3a". Helper cost is 2(n+1) to 3(n+1) for n consultants (d2), not a fixed 6 to 9.
- K3 URL per fact: d2. Outcome: carried; vendor URL and date apply to prices; other facts are marked as decided input, estimate or calculation; an empty price table is omitted; the snapshot date fixes provenance, controls default to the plan's checked values.
- K5 small text in ink: t4, with computed ratios on parchment (sage-700 4.57, ink-soft 4.79, ink 16.95 pass; sage-500 2.26, sage-600 2.74, ink-muted 2.43 fail). Outcome: carried as text under 18px in sage-700, ink-soft or ink; the failing colours only for fills, lines and large text.
- K7 ignore check: t4, on `.gitignore` and `tests/record-allowlist.test.ts`. Outcome: dropped; existing parts already keep the page local.
- K8 "no external URL": t4 and d2. Outcome: replaced by "no external resource load except the Google Fonts hosts"; anchors to sources are allowed. String checks can pass with a dead control (d2); the fixture with placeholder URLs proves structure only, and a recorded run needs a neutral plan with real public facts (t4). Outcome: carried into fork `proof`.
- K9 due check on origin/main: d2 and t4, on release and rollback. Outcome: carried; the due check reads the installed skill on this machine.
- K10 seat match: d2, on revisit-issues "Which chart". Outcome: carried; the skill requires the door's active chart and its consultant roster, and stops when ambiguous.
- K1 O1 sibling link: d2, on the door's pinned skill folder. Outcome: carried into fork `recheck` as an open detail.
