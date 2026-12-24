# Skill design: how the skill runs, builds and proves a page

## Question

Q1. How does the skill reach the recheck and find its chart?

Research: better-than-training · `skills/chart-issues/scripts/exchange.ts:69` (any batch name matching the pattern), `tests/docs-links.test.ts` (no relative link outside a skill's folder), `skills/revisit-issues/SKILL.md` "Which chart" (seat match includes ended charts), and `~/.claude/skills/chart-issues` resolving to a newer release than the door's pinned folder, read 2026-12-19 · the installed link can differ from the door's release mid-session · added "use the door's resolved folder" as an option.

- O1: the skill runs only in a chart door that has an open chart and at least one live consultant in its seat record. It uses the chart-issues skill folder the door resolved at Open for both `## Blind peer exchange` and `exchange.ts`, with batch `page-recheck-<n>`. It stops and says why when no chart, more than one candidate chart or no consultant is found. Cost: depends on chart-issues' section name and script path.
- O2: the same, but it finds chart-issues through the installed sibling link. Cost: a release mid-session can change the exchange under a running door.
- O3: chart-issues owns the recheck as a door move; the skill only requires a dated merged recheck file. Cost: two skills must change, and a stale recheck file needs a date check.

Q2. How is the page put together (operator: "minimize the token spend")?

Research: better-than-training · the reference page measured at about 10 KB CSS, 20 KB script, 79 KB base64 logo; the vector logotype at about 6 KB (merged map facts) · fixed parts can be shipped once · split assembly from content.

- O1: the skill ships `assets/head.html` (font links with system fallback, brand CSS, inline vector logo, date slot) and `assets/tail.html` (shared pause control and reduced-motion stop). The agent writes only the content fragment, and one `cat head fragment tail > page` makes the page. Cost: the agent cannot see the CSS class names unless the skill lists them.
- O2: a `scripts/build.ts` that inlines the fragment into one template and fills the date. Cost: one script, its typecheck and test.
- O3: the agent copies a template and edits it in place. Cost: the agent reads the template (about 16 KB) on every page.

Q3. What proves the skill works (function over form)?

Research: better-than-training · no browser or HTML test in the repo, `package.json`; chromium present on this machine; `skills/chart-issues/assets/standing-design.md` proof order and keep rule, read 2026-12-19 · string checks cannot show a working control · split structure from behaviour.

- O1: `bun test` checks the shipped assets with a neutral fixture fragment: one file, no external resource load except the Google Fonts hosts, inline SVG logo, no base64 raster, no SMIL, a reduced-motion rule, a pause control, font stacks ending in system families, and the script parses. The leaf's report records one browser run on a neutral plan built on real public facts: controls change outputs, pause stops motion, reduced motion is still, and offline the fallback fonts do not overlap labels. A judging agent reads the screenshots against rules 3 to 8.
- O2: only the recorded browser run, no permanent test. Cost: an asset edit later can break the page with nothing failing.
- O3: a headless browser test in the suite. Cost: a new dependency and failure source for one skill.

Q4. Who deletes the operator's memory file and its index line, and when?

Research: better-than-training · `docs/reference/commands.md` "Records and releases" (rollback keeps a commit from redeploying), `src/install.ts:35` (skills linked from the current release), read 2026-12-19 · main can hold the skill while the installed release does not · due check reads the installed skill.

- O1: a waiting step owned by the door: due check `test -f "$HOME/.claude/skills/<name>/SKILL.md"`; done check: the memory file and its index line named in INTAKE.md are absent and the other index lines remain. Cost: one owed step for the door.
- O2: a leaf done-criterion. Cost: the leaf writes outside its worktree into the operator's home, and its committed design would name another repo's path.

Q5. What is the skill called (the folder name is the slash command)?

Research: better-than-training · `skills/` folder names (`seed-issue`, `revisit-issues`, `chart-issues`), read 2026-12-19 · names are verb-noun · offered both forms.

- O1: `mental-model-page`, the words of #221 and this chart.
- O2: `picture-chart`, verb-noun like the other occasional skills.

### Carries

- Seed decision: forks/mental-model-skill.md `## Taken` (eight rules, done-when).
- Signposts: forks/signposts.md `## Taken` and `## Needs` (1b, 2a, 3a, 4b, 5a, 6, N1 no).
- Brand source: forks/brand-source.md `## Taken` (operator "o1": style rules and component shapes from the reference page, no plan content).
- Settled at the map rebuttal (slots/merged/map.md, section "Rebuttal"): a door with no participating consultant stops before drawing; vendor URL and date apply to prices, other facts are marked decided input, estimate or calculation, an empty price table is omitted, controls default to the plan's checked values; text under 18px in sage-700, ink-soft or ink; CSS animation only, one pause control, motion only where it shows direction; one dated file per run in the chart folder, local, no ignore check; the simplification pass is spelled out, not the private `elid` alias.
- Operator instruction in force: every record and report this session writes to the public akrogon repo names no other registered repo, chart, file or report identity.

## Findings

- Notes batch skill-design-notes-1 (o1, o7, s0) and rebuttal batch skill-design-rebuttal-1 (h6, m8): slots/merged/skill-design-notes-1.md. All five questions converged; the rebuttal changed Q3 (two named failures need a lasting catch; the recheck is proven by the operator's first real run before the memory deletion) and refined Q1 and Q4.
- Standing dissent: none.

## Charting proofs

All free, local user, 2026-12-19, no cleanup needed beyond the scratch folder (removed).

- P1 headless chromium screenshot. Command: `chromium --headless --disable-gpu --window-size=390,800 --screenshot=<scratch>/s.png file://<scratch>/t.html`. Version: Chromium 159.0.8154.58. Result: PNG written. Limits: proves the driver runs headless on this machine, not any page's look.
- P2 reduced motion. Command: `chromium --headless --disable-gpu --force-prefers-reduced-motion --virtual-time-budget=5000 --dump-dom file://<scratch>/t.html`, page script printing `matchMedia('(prefers-reduced-motion: reduce)').matches`. Result: `reduce=true` with the flag, `reduce=false` without. Limits: proves the media query is forced, not that a page stops its motion.
- P3 offline fonts. Command: the same run with and without `--host-resolver-rules="MAP * ~NOTFOUND"` on a page linking Google Fonts, printing `document.fonts.size` and loaded faces. Result: online `faces=2 loaded=1`, offline `faces=0 loaded=0` (system fallback). Limits: proves the flag blocks the font load, not how labels lay out offline.
- P4 Google Fonts stylesheet. Command: `curl -s -o /dev/null -w '%{http_code}' '<the three-family css2 URL the approved look uses>'`. Result: 200. Limits: availability today only.
- P5 chart-issues names. Command: `grep -n '^## Blind peer exchange' skills/chart-issues/assets/questions.md` and `ls skills/chart-issues/scripts/exchange.ts` at origin/main. Result: heading at line 16, script present; `exchange.ts:69` accepts batch names matching `^[a-z0-9][a-z0-9-]*$`, so `page-recheck-1` passes. Limits: names only; no recheck exchange run.
- P6 logo source. Command: a script comparing the `d` attributes of the brand's pure-path logotype with `docs/pictures/mode-and-route.svg`. Result: 8 of 8 paths present in the akrogon picture. Limits: paths only, not fill colours or the lockup's spacing.

- P7 CDP driver. Command: `chromium --headless --disable-gpu --remote-debugging-port=9333 --user-data-dir=<scratch>/prof [--force-prefers-reduced-motion]`, a bun script over the built-in WebSocket: `Network.enable`, `Page.navigate`, `Runtime.evaluate` (button click, `document.getAnimations()` play states, a range input event), `Page.captureScreenshot` with `captureBeyondViewport`. Version: Chromium 159.0.8154.58, Bun 1.5.0. Result: animations `["running"]` then `["paused"]` after the click; control output 10 to 20; full-page PNG 765x3077; requested hosts `["file://"]`; with the flag `reduce=true` and no animations. Limits: the driver works; nothing about the skill's page. Cleanup: scratch and profile removed.
- P8 install. Command: `bun test ./tests/install.test.ts` at 4369e147. Result: 34 pass, 0 fail. Limits: the existing facility; the new folder's inclusion is the leaf's own run.
- P9 vendor price. Command: `curl -sL https://developers.cloudflare.com/workers/platform/pricing/`, text extracted. Result: "The Workers Paid plan includes ... for a minimum charge of $5 USD per month for an account." Limits: that day's price.
- P10 hc helpers. Command: `hc templates`. Result: template `subagent` present ("Pi subagent that reports to the terminal that started it"). Limits: existence only; no helper started.

## Taken

A's picks under semi-autopilot, 2026-12-19, by the evidence and the operator's standing values (not operator words).

- Q1 O1. The skill uses the chart-issues folder the door resolved at Open for `## Blind peer exchange` and `exchange.ts`; batch `page-recheck-<n>`, n from the files in `slots/`, `--mode` from the door's latest mode entry. The chart is the one named with the command, which must be an open chart this door session works on, else the chart the door is working on; a session with no door Open, a mismatch or ambiguity stops before anyone is contacted. Roster: the consultants this door session uses; an empty roster stops before send. The page is drawn only when every prompted consultant returned, each return lists its 2 or 3 completed hc helpers and what each read, and A's own 2 or 3 helpers completed; a drop or a missing list stops the run with the gap reported. Reason: one release for procedure and runner (the installed link already resolves to a newer release than this door's), and no second copy of the exchange's or revisit-issues' rules. Rejected: O2 (exchange changes under a running door), O3 (two skills change, stale recheck file).
- Q2 O1. `assets/head.html` (font links with system fallback, brand CSS from the approved look per brand-source, inline 6 KB vector logo, pause control before any animation) and `assets/tail.html` (pause and reduced-motion handler, `document.title` from the first heading), a components list asset read at build time, and one `cat head fragment tail > page`. The fragment opens with the as-of line (date and time of the recheck's completion, matching the file name), sets geometry only with colours from the head's tokens, draws diagrams as static inline SVG or HTML, and uses script only for controls that recalculate. Reason: no code ships and no CSS or logo byte enters the agent's context (token answer 1b). Rejected: O2 (a script for what `cat` does, outside typecheck), O3 (about 16 KB reread per page).
- Q3: recorded runs through `akrogon run-check` prove the page: real assembly on a neutral plan with real public facts; actual resource loads apart from citations; a control changes a result; pause, resume and reduced motion; narrow and wide, online and offline; one price traced from its source page to the page, stated as not proving the recheck; a judging agent reads rules 3 to 8 and explains the system back. The design names two failures that need a lasting catch with keep reasons, form left to the planner: R1 the named chart-issues section or script disappears; R2 a listed component class is missing from the head CSS. Other asset checks are optional planner input. The leaf's proof is limited to the page; the recheck is proven by the operator's first real run (Q4). Rejected: O1 as written (prescribed assertions), O3 (browser dependency for one skill).
- Q4 O1. One door-owned waiting step, due when the skill is installed and the operator's first real page run left a merged `page-recheck-*` batch; the door checks each return lists its helpers, compares the memory's obligations after the locks with the installed skill, reports missing still-applicable rules to the operator in place of deleting, else removes the memory file and the index line that points to it, stopping on a changed or doubled entry. Reason: the file is outside any worktree, removal must follow install and a proven run, and no demonstration run is bought. Rejected: O2 (writes outside the worktree before release, names another repo's path in a committed design).
- Q5 O1 `mental-model-page`, the operator's phrase; the description states the open-chart and operator-request requirement. Rejected: O2 ("chart" and "picture" already mean other things here).
- Also carried: taken decisions are drawn as decided and open forks marked open.

Correction, operator 2026-12-19, verbatim, during leaf review: "what will the name of the skill be? Did we already decide?" / "We need an actual skill that matches how the skills in akrogon are called today." / (A proposed `draw-issues`, the `<verb>-issues` form of chart-issues, revisit-issues, learn-issues, mine-issues, prune-issues, watch-issues) / "this is good. Also, needs to be symlinked like they all are."

Q5 is now the operator's: `draw-issues`, slash command `/draw-issues`, linked by install into every harness skills root like every other skill. A's pick `mental-model-page` is replaced. No peer final-shape check: a name with no mechanism or behaviour change, approved by the operator's own words.
