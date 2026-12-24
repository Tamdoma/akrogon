# Design: draw-issues-skill

## Binding decisions, verbatim

### Seed decision (issues/chart/mental-model-page/forks/mental-model-skill.md), taken at import

#### Operator decision (Ivan Juras, 2026-12-19)

Create a new akrogon skill for when the operator needs a visual page to update their mental model and see clearly what is happening. It builds one HTML page following the rules below, which the operator gave during the cold-email charting session on 2026-12-19.

##### Rules
1. **Recheck before drawing.** Before anything is bought or drawn, check every price and the whole plan with the consultants. Each consultant, and A, runs 2 or 3 QA subagents through hc. Every price is read on the vendor's own page, with the date and URL. Anything not read there is marked unverified. "No hallucinations or anything wrong."
2. **Show the whole plan as diagrams.** Who is targeted first, timelines, how many blueprints, how each one works. A "HTML dump to upgrade my mental model", with animated charts.
3. **No marketing talk.** "This is not a marketing landing page."
4. **Tamdoma branding.** Use the Tamdoma design system (tamdoma.ai): fonts, colors, components.
5. **More diagrams, systems thinking.** Look at it as a system, not as a landing page.
6. **Easy to understand.** Write the content first, then apply `elid` to simplify it more.
7. **First principles, built up from scratch.** Reason from first principles in the first content pass, so the operator can follow from zero and build up. "This is a full mental model update for the human operator."
8. **Purpose decides what stays.** "The purpose is to have a clear picture of how the more complex system will look like once it's built out." Sections that don't serve that are removed. Example: the operator's to-do list ("Your part, what you do, in order") was removed from the reference page because "it doesn't fulfill the purpose".

Done when: the skill exists in akrogon, and the operator's memory file [the operator's memory file; path withheld here under the operator's 2026-12-19 instruction, see INTAKE.md `## Location`] (and its `MEMORY.md` index line) is deleted, because the skill replaces it.

seed decision from Tamdoma/akrogon#221, taken at import on 2026-12-19, not asked, decided by ivanjuras

Copy note: the seed decision is copied whole except one path, replaced by the bracketed note under the operator's 2026-12-19 instruction that records written this session to the public akrogon repo name no other registered repo, chart, file or report identity. The memory-file clause is the door's waiting step, not this leaf's.

### Signposts (issues/chart/mental-model-page/forks/signposts.md), operator

Questions as asked:
- 1 · Where should the skill get the Tamdoma look from?
- 2 · When the brand rules and your eight rules disagree, which wins?
- 3 · Where can a page be made?
- 4 · Must the page open with no internet?
- 5 · How long should a page last?
- 6 · What should "animated charts" do?

Operator, 2026-12-19, verbatim (after one `elid` reprint of the round):

> 1b - this is hardcoded, make it a part of akrogon. In fact, you can just make an inline CSS file that contains all of this. The logo is svg, and you can inline it, too. Only one HTML file, no astro or anything. Simple one HTML dump page with useful content and everything inline. Try to minimize the token spend, too. | 2a -  I like how that one file looks like right now, that's perfect. | 3a | 4b - Resort to the best default system fonts if no internet | 5a | 6 - Leaning towards A, but the main intent is to make those animations and drawings helpful for the user to understand the mental model better, as simple as possible. | n1 no

Account: 1b with the operator's form: the brand is hardcoded into akrogon as inline CSS (colours, fonts, components) plus the logo as inline SVG, so a page is one HTML file with everything inline, no Astro or build step, and the skill is written to keep token spend low; accepted cost: the brand values become public and can drift from the website. 2a, with the reference page's current look named as the target ("that's perfect"). 3a: pages are made only inside a charting session using its consultants. 4b with a fallback: fonts load from Google when online and fall back to the best default system fonts offline. 5a: a dated snapshot in the chart folder. 6: free text, leaning 6a; the binding intent is that every animation and drawing exists to help the operator understand the mental model, as simple as possible. N1: no; the leaf builds its own neutral sample. Routes avoid: 1b a skill that breaks off this machine; 2a a marketing-style or split page; 3a a second untested recheck setup; 4b the bigger file; 5a an old page shown as current.

N1 (needs sheet), operator 2026-12-19: "n1 no". No part of the cold-email page enters the public repo as an example or test input; the leaf builds a neutral sample. Read with brand-source below.

### Brand source (issues/chart/mental-model-page/forks/brand-source.md), operator

Question: may the skill's CSS take the reference page's style rules and component shapes (O1), or must nothing from the reference page enter (O2)?

Operator, 2026-12-19, verbatim: "o1"

Account: O1. The skill's CSS takes the reference page's style rules and generic component shapes; no text, number, data, name or plan-tied selector from the cold-email plan enters the public repo. Reason: as the recommendation stated, 2a's "that's perfect" can only be met and checked against the approved look. Foreclosed: O2, rebuilding components from the brand design file alone. Route avoids: a look that differs from the approved page with no way to check it.

### Skill design (issues/chart/mental-model-page/forks/skill-design.md), A under semi-autopilot, Q5 corrected by the operator

A's picks under semi-autopilot, 2026-12-19, by the evidence and the operator's standing values (not operator words).

- Q1 O1. The skill uses the chart-issues folder the door resolved at Open for `## Blind peer exchange` and `exchange.ts`; batch `page-recheck-<n>`, n from the files in `slots/`, `--mode` from the door's latest mode entry. The chart is the one named with the command, which must be an open chart this door session works on, else the chart the door is working on; a session with no door Open, a mismatch or ambiguity stops before anyone is contacted. Roster: the consultants this door session uses; an empty roster stops before send. The page is drawn only when every prompted consultant returned, each return lists its 2 or 3 completed hc helpers and what each read, and A's own 2 or 3 helpers completed; a drop or a missing list stops the run with the gap reported. Reason: one release for procedure and runner (the installed link already resolves to a newer release than this door's), and no second copy of the exchange's or revisit-issues' rules. Rejected: O2 (exchange changes under a running door), O3 (two skills change, stale recheck file).
- Q2 O1. `assets/head.html` (font links with system fallback, brand CSS from the approved look per brand-source, inline 6 KB vector logo, pause control before any animation) and `assets/tail.html` (pause and reduced-motion handler, `document.title` from the first heading), a components list asset read at build time, and one `cat head fragment tail > page`. The fragment opens with the as-of line (date and time of the recheck's completion, matching the file name), sets geometry only with colours from the head's tokens, draws diagrams as static inline SVG or HTML, and uses script only for controls that recalculate. Reason: no code ships and no CSS or logo byte enters the agent's context (token answer 1b). Rejected: O2 (a script for what `cat` does, outside typecheck), O3 (about 16 KB reread per page).
- Q3: recorded runs through `akrogon run-check` prove the page: real assembly on a neutral plan with real public facts; actual resource loads apart from citations; a control changes a result; pause, resume and reduced motion; narrow and wide, online and offline; one price traced from its source page to the page, stated as not proving the recheck; a judging agent reads rules 3 to 8 and explains the system back. The design names two failures that need a lasting catch with keep reasons, form left to the planner: R1 the named chart-issues section or script disappears; R2 a listed component class is missing from the head CSS. Other asset checks are optional planner input. The leaf's proof is limited to the page; the recheck is proven by the operator's first real run (Q4). Rejected: O1 as written (prescribed assertions), O3 (browser dependency for one skill).
- Q4 O1. One door-owned waiting step, due when the skill is installed and the operator's first real page run left a merged `page-recheck-*` batch; the door checks each return lists its helpers, compares the memory's obligations after the locks with the installed skill, reports missing still-applicable rules to the operator in place of deleting, else removes the memory file and the index line that points to it, stopping on a changed or doubled entry. Reason: the file is outside any worktree, removal must follow install and a proven run, and no demonstration run is bought. Rejected: O2 (writes outside the worktree before release, names another repo's path in a committed design).
- Q5 O1 `mental-model-page`, the operator's phrase; the description states the open-chart and operator-request requirement. Rejected: O2 ("chart" and "picture" already mean other things here).
- Also carried: taken decisions are drawn as decided and open forks marked open.

Correction, operator 2026-12-19, verbatim, during leaf review: "what will the name of the skill be? Did we already decide?" / "We need an actual skill that matches how the skills in akrogon are called today." / (A proposed `draw-issues`, the `<verb>-issues` form of chart-issues, revisit-issues, learn-issues, mine-issues, prune-issues, watch-issues) / "this is good. Also, needs to be symlinked like they all are."

Q5 is now the operator's: `draw-issues`, slash command `/draw-issues`, linked by install into every harness skills root like every other skill. A's pick `mental-model-page` is replaced. No peer final-shape check: a name with no mechanism or behaviour change, approved by the operator's own words.

### Split (issues/chart/mental-model-page/forks/split.md), A under semi-autopilot

A's pick under semi-autopilot, 2026-12-19: O1. Reason: one destination, one checkable outcome. Rejected: O2 (no independent outcome). #221 is withheld from the leaf's `sources` because its done-when needs the memory removal, which follows the merge, install and first real run; the door closes it after the waiting step.

Slug note: the issue and leaf are `draw-issues` and `draw-issues-skill` after the operator's Q5 correction; the split is unchanged.

### Standing design

Installed path: /home/ivan/.akrogon/releases/4369e14710096e256c11154d389d7a8bd462ce3b/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf:
- Proof order: criteria 4, 5 and 6 are recorded runs through `akrogon run-check`: a driver script kept in `<leaf>/implementation/proof/` (outside the worktree, never committed to the branch) joins head, fragment and tail and drives the machine's chromium over its remote debugging protocol from bun's built-in WebSocket (proof in readiness.yaml: click, `document.getAnimations()`, control input, full-page `Page.captureScreenshot` with `captureBeyondViewport`, `Network.requestWillBeSent` hosts, `--force-prefers-reduced-motion`, `--host-resolver-rules="MAP * ~NOTFOUND"`). No browser dependency is added and no browser test is committed.
- Criterion 1's proof is the kept `tests/install.test.ts` (it enumerates `skills/` and asserts each harness root holds that list); a real `akrogon install` from the worktree proves nothing before release. Nothing is added for it.
- Criterion 7 is the one lasting catch the skill-design decision names (R1, R2). Keep reasons: R1, a later chart-issues edit renames `## Blind peer exchange` or moves `scripts/exchange.ts`, every later page recheck points at nothing, and `tests/docs-links.test.ts` "chart-issues section references name an existing heading" reads only `skills/chart-issues/` files, so nothing fails; R2, a later head CSS edit drops a class the components list names, every later page renders that component unstyled, and no kept test reads the assets. The planner picks the form; a step reading `skills/draw-issues/` itself, since the existing section-reference step does not.
- Pause, SMIL, raster and parse checks beyond criterion 7 are optional planner input under the keep rule, not required.
- Criteria 2, 3, 5 (look) and 6 (judgment) rest on readings: the building seat records its reading and reasons in `implementation/report.md`, the reviewing seat reads the skill text, screenshots and sample. No count, keyword or text match stands in for those readings.
- No secrets, auth, backend or paid calls are involved in the leaf. Reading the public vendor page for the sample is a free outside read.

## Leaf architecture

### Owned surfaces

`skills/draw-issues/SKILL.md`, `skills/draw-issues/assets/head.html`, `skills/draw-issues/assets/tail.html`, `skills/draw-issues/assets/components.md`, the one test step criterion 7 needs, and the doc entries under `Docs`. Exclusions: the memory file and #221's close (door waiting step in issues/chart/mental-model-page/CHART.md `## Waiting steps`); proving a real recheck run (the operator's first use, same step); any change to chart-issues, its batch-name list or `exchange.ts`; any data, text or selector from the cold-email plan. SKILL.md names chart-issues' section and script in backticks, never as links (`tests/docs-links.test.ts` refuses a link leaving the skill folder), and the folder adds no `lesson-rule.md` or `lifecycle-rules.md` link (two tests fix those link counts).

### Recheck (SKILL.md)

- Chart: the chart named with the command when it is an open chart (no end marker) this door session works on, else the chart the door is working on. No door Open in this session, a mismatch or more than one candidate: stop before anyone is contacted, saying why.
- Folder: the chart-issues skill folder this door session resolved at Open, for both `## Blind peer exchange` and `scripts/exchange.ts`. A session that no longer holds that path (after compaction, a fresh session) stops and says so; it never re-resolves the installed link.
- Batch: `page-recheck-<n>`, n one above the highest existing `page-recheck-*` in the chart's `slots/`. SKILL.md states this name is the skill's own: it meets the name rule `exchange.ts` enforces and stands in for the Relabelling list, while every other step follows `## Blind peer exchange`.
- Mode: the door session's Charting mode as `no`, `semi` or `full`; an empty Mode record means `no`; old record words map as chart-issues `SKILL.md` `## Autopilot` states.
- Seats: each consultant this door session uses, by its letter and live address from the chart's latest `seats.yaml` entry per letter, passed as `<letter>=<address>`; a consultant the session dropped is left out. The skill never starts or restarts a consultant. No consultant: stop before send. Deadline: `--deadline 570` under a 600 s shell timeout, rerunning the same form on `pending`.
- Task file (`slots/page-recheck-<n>-task.md`): the chart files to read (CHART.md, the fork files, `slots/merged/map.md`); every claim the page will show (each price, quantity, date, duration and count in the plan); for each price, the vendor's own page with date and URL, else `unverified`; for every other fact one class: decided input (a fork's Taken), estimate, or calculation from named inputs; each seat starts 2 or 3 helper agents through hc (`hc run subagent "<task>"`, the hc template on this machine) to check the claims independently. Return parts: one line per claim with verdict and source, URL and date, or class; and a `Helpers:` list naming each helper's hc address and what it read.
- A's own note lists A's 2 or 3 completed hc helpers the same way.
- Plan change: if a fork, price or quantity changes after send, the batch is abandoned and a fresh batch runs on the new plan; resuming covers interruption only.
- Draw gate: draw only when collect returns `collected`, every prompted seat returned, no seat dropped, and every return and A's note holds its `Helpers:` list with 2 or 3 entries. Otherwise stop and report the gap.
- Merged file `slots/merged/page-recheck-<n>.md`: the claims with verdicts, each participant's helper list by label (or by seat letter when relabelling was skipped with one consultant return), and its last line `Result: complete` or `Result: stopped, <gap>`. The door's waiting step reads only `Result: complete` files.
- As-of moment: the UTC time collect returned `collected`, written in the as-of line and the file name.
- Prices: a price read on its vendor page shows with date and source link; an unread price shows `unverified` and stays out of verified totals, and a total mixing them is labelled partial. An empty price table is omitted.

### Content (SKILL.md)

- Plan: taken decisions drawn as decided, open forks drawn and marked open.
- Pass 1 from first principles: start from the smallest unit, ask what must be true, map each condition to a part of the system, then build up: boundary, actors, flow, gates, loops, shared and different parts, limits, time, money, failures, build.
- Pass 2, simplification, written out in the skill (no private alias): plain words an 18-year-old follows, shorter sentences, each fact once, keep the structure, assumptions and caveats.
- Purpose decides what stays: how the system will look and work once built. No operator to-do list, no slogans, no selling, no hype headlines, no analogies.
- Diagrams are markup the agent writes (inline SVG or HTML), not generated by script; script only for controls that recalculate, each control opening on the plan's checked value. Motion comes only from the head's motion classes and only to show which way things flow; a fragment carries no `<style>`, `@keyframes`, SMIL or animating script, and sets geometry only (sizes, positions, path data, including a moving token's `offset-path` as an inline style).
- Assembly: write the fragment to a temp path, `cat <skill>/assets/head.html <fragment> <skill>/assets/tail.html > issues/chart/<slug>/page-<YYYYMMDDTHHMMZ>.html`, the fragment's first element the as-of line with the same UTC time.
- Per-page check: one headless chromium run of the page with its console errors read and one full-page screenshot looked at once; fix overlaps or script errors in the fragment and rejoin.
- Lifetime: the page is local and goes when the chart folder is pruned (signposts 5a); SKILL.md says so in one line and returns the page's path.

### Memory table (what the operator's memory file holds beyond the eight rules)

- Carried into the head or components list: parchment ground, sage at most about 8% of the page, Bricolage 600 for at most 4 headlines, Schibsted for text, Spline Sans Mono for numbers, at most one dark band, hairline borders, no shadows, a tracked-caps eyebrow, one mono data line.
- Carried into SKILL.md: the diagram kinds (context and boundary with labelled lines, actor swimlanes with a moving token, stocks-and-flows funnel, gate grid, slowing and growing loops, shared versus different parts, the limit that binds at each stage, timeline with delays, failure modes with safeguard and status, build waves, checked-facts table) as the component set; the build-up order; the person leads and the robot follows in any illustration; motion slow and linear for flow; the per-page check above; one local HTML file beside the work.
- Excluded, superseded by locks: the brand source files and the base64 PNG logo (signposts 1b, brand-source O1, the logo below); the pointer to the reference build (N1).
- Easing: flow motion is linear and slow; a transition after a control change may keep the reference page's easing.

### Look (assets)

- Source, read only: the approved reference page's style block (path in /home/ivan/Work/infra/akrogon/issues/chart/mental-model-page/INTAKE.md `## Location`, first bullet; 122,087 bytes, sha256 `9289b7c41394ac461663a9c35f54ccffa58a14c15993deaed39cbc01426af236` on 2026-12-19). A different hash or a missing file or pointer means the approved state is gone: the leaf stops `failed` with that reason.
- Keep its palette tokens, type, spacing, hairline borders, the dark band and generic component shapes, renamed to readable hyphenated names of three or more characters (the agent's only CSS vocabulary is the components list). Replace its two off-palette colours (`#2a2a26` band cell ground and border, `#d9d4c4` band body text) by the nearest palette token, checked for 4.5:1 text contrast on its ground (WCAG 2.2 1.4.3). Keep token-only repeating patterns (grid lines, the estimate hatch, its legend swatch); replace the colour fade marking an open bar by a dashed border in a palette token. Drop SMIL.
- Text under 18px on parchment and beige grounds uses sage-700, ink-soft or ink; on the dark band and sage fills, text keeps the reference colours that reach 4.5:1 against that ground, others move to the nearest token that does.
- Fact marks: five classes for verified (with date and source link), unverified, decided input, estimate and calculation.
- Logo: the 8 paths of the mark group in `docs/pictures/mode-and-route.svg`, without its "created by" text, in their own viewBox, filled sage as on the approved page, 30 px high.
- Fonts: the Google Fonts `<link>` for Bricolage Grotesque 600, Schibsted Grotesk 400/500/700, Spline Sans Mono 400/500, stacks ending in system families (signposts 4b).
- `head.html`: doctype, viewport, `<title>`, the font link, the CSS (motion as CSS animation paused by one root class, stopped under `prefers-reduced-motion: reduce`), the logo, and the pause control before any content; it stays an unclosed prefix. `tail.html` closes it and holds the one script: the pause toggle and `document.title` from the first heading.

### Docs

- `skills/AREA.md` `## Key files`: one line for `skills/draw-issues/SKILL.md`.
- `docs/reference/skills.md`: one `## draw-issues` section with the four bullets every section has (Result, When to use, Who starts it, Source).
- `docs/reference/limits.md`: add `draw-issues` to the operator-only skills sentence.
- `docs/README.md` `## Other tools`: one table row.
- `README.md`: add `/draw-issues` to the occasional tools sentence.
- `docs/guide/12-when-work-stops.md`: add `draw-issues` to the standalone tools list.
- `docs/pictures/journey.svg`: add `draw-issues` to the "Other tools" box, re-laid to fit.
- Constraints: `skills/AREA.md` and `docs/reference/skills.md` contain neither "cron" nor "expir" (`tests/watch-timer.test.ts`); every picture's mark group stays identical (`tests/docs-pictures.test.ts`).

### Sample and proof files

- The neutral plan: a made-up small web service on the Cloudflare Workers Paid plan, whose checked price is "a minimum charge of $5 USD per month for an account" (https://developers.cloudflare.com/workers/platform/pricing/, read 2026-12-19); the seat rereads it on its own day. Nothing in it comes from the cold-email plan.
- The fragment, driver script, joined page and screenshots live in `<leaf>/implementation/proof/` until the owner closes; the report quotes the decisive output lines.
