# Signposts: mental-model-page

Original. Covers mental-model-page (operator answers, semi-autopilot). taken-provenance-headings has its own signposts record answered by A under full autopilot (issues/chart/taken-provenance-headings/forks/signposts.md); the session's needs sheet lives here.

## Question

This round sets the direction for one chart: the new skill that builds a picture page of a planned system (#221). Your #221 decision stays in force: its eight rules, and deleting the memory file once the skill exists. The bug chart (#222, #223, #224) runs on full autopilot, so I set its direction myself. There are 6 questions here, then a needs sheet with 1 row.

### 1 · Where should the skill get the Tamdoma look from?

akrogon is a public GitHub repo. The brand rules, colours and logo are in your private website repo (`website/.spec/.../tamdoma-design-system.md`, `website/src/layouts/Layout.astro`, the logo PNG). If the skill copies them, they become public. If it reads them from your disk, they stay private, but the skill then only works on this machine.

Research: better-than-training · `gh repo view Tamdoma/akrogon` (PUBLIC) and the design-system file, read 2026-12-19 · the brand files exist only in the private website repo · this added the public side, which the intake missed.

- **1a (recommended)** Each time it builds a page, the skill reads the design file, colours and logo from your website repo. Nothing private goes into the public repo, and pages always follow the current brand. Cost: on a machine without the website repo, the skill stops and says the brand files are missing.
- **1b** The skill ships with its own copy of the colours, fonts and logo. It works on any machine. Cost: the brand files become public and fall out of date when the website changes. Undoing this later means deleting the files, but they stay in the public git history.

```
affects 3 decisions in 1 chart
1a                          1b
website repo (private)      akrogon skill folder (public)
  design file ─┐              colours, fonts, logo copy
  Layout.astro ┼─> skill      └─> skill ─> page
  logo.png ────┘     │
                     v      website changes later:
                   page       copy stays old
no website repo:
  stop, "brand files
  missing"
```

How to choose: 1a is the safe pick when only you make these pages. Pick 1b if other people will run the skill on their machines.

Pitfalls avoided:
- 1a: private brand files published, and a copy that drifts from the website.
- 1b: a skill that breaks on any machine other than this one.

Steers: where brand files are read from (mental-model-page), what goes into the skill folder (mental-model-page), the test sample's look (mental-model-page).

### 2 · When the brand rules and your eight rules disagree, which wins?

The design file was written for the marketing site. It allows about 4 big headlines per page, asks for comparisons before definitions, keeps lines 46 to 52 characters wide and bans colours outside its palette. Your reference page has 18 sections, wider lines, 2 extra colours and a bouncing animation. So "follow the brand" and "match the reference page" give two different pages.

Research: operator · design file sections 3, 5, 7 and 8 and `framework/issues/chart/cold-outreach/overview.html`, read 2026-12-19 · six conflicts found between the two · this made it a separate question.

- **2a (recommended)** The look comes from the brand: fonts, palette colours only, hairline borders, logo, slow motion. Length, number of sections and plain wording come from your eight rules. The skill lists each brand rule it breaks and why. This wins because rule 3 says the page is not marketing, and the length and voice rules exist for marketing. Cost: the pages would fail a strict brand review.
- **2b** The design file wins everywhere. Long pages get cut or split into several pages, and comparisons are allowed. Cost: this clashes with rules 3 and 5 and with your "avoid analogies" rule.

```
affects 2 decisions in 1 chart
                 2a                 2b
fonts, colours   brand              brand
logo, borders    brand              brand
headlines        as many as needed  about 4
sections         purpose decides    split into pages
wording          plain, no          brand voice,
                 comparisons        comparisons first
extra colours    none               none
```

How to choose: 2a keeps pages like the reference you approved. Pick 2b only if a strict brand match matters more than one full picture.

Pitfalls avoided:
- 2a: a marketing-style page, and a page split into parts you have to piece together.
- 2b: pages that drift off-brand one rule at a time.

Steers: the skill's style rules (mental-model-page), what the page check treats as a defect (mental-model-page).

### 3 · Where can a page be made?

Rule 1 needs the consultant terminals (the other AI sessions beside the door) and their helper agents to recheck every fact. These exist inside a charting session. Outside a chart, nobody is there to recheck.

Research: better-than-training · `skills/AREA.md` and `skills/chart-issues/assets/questions.md` (the consultant exchange lives in chart-issues), read 2026-12-19 · the recheck needs that machinery · this turned "who starts it" into "where it runs".

- **3a (recommended)** Only inside a charting session, about that chart's plan, using that chart's consultants for the recheck. The recheck setup already exists there, and the reference page was made that way. Cost: no page for something that is not charted.
- **3b** Anywhere. When no consultants are running, the skill starts two itself for the recheck. Cost: more parts to build and test, and every page outside a chart starts new paid sessions.

```
affects 3 decisions in 1 chart
3a                          3b
in a chart door:            in a chart door:
  consultants recheck         consultants recheck
  -> page                     -> page
outside a chart:            outside a chart:
  stop, "run it in a          start 2 checkers
  charting session"           -> recheck -> page
```

How to choose: 3a is simpler and matches how the reference page was made. Pick 3b if you want pages about systems you have not charted.

Pitfalls avoided:
- 3a: a second, untested recheck setup.
- 3b: no page at all for uncharted work.

Steers: how the skill is started (mental-model-page), the recheck steps (mental-model-page), the skill's tests (mental-model-page).

### 4 · Must the page open with no internet?

The reference page has the logo inside the file but loads its fonts from Google. With no internet, it shows other fonts, which the brand forbids, and every time it opens it sends a request to Google.

Research: better-than-training · `overview.html` (loads `fonts.googleapis.com`) and the design file's self-hosted font note, read 2026-12-19 · the page is not self-contained today · this added the font case.

- **4a (recommended)** Yes. The fonts are put inside the file too. The page looks the same on any machine and sends nothing out. Cost: a bigger file. Fonts add a few hundred KB, which is an estimate and not measured.
- **4b** No. Fonts load from Google, as on the reference page. Cost: wrong fonts when offline.

```
affects 2 decisions in 1 chart
4a                         4b
page.html                  page.html
  text, diagrams             text, diagrams
  logo                       logo
  fonts                      fonts -> fonts.googleapis.com
offline: same look         offline: fallback fonts
```

Pitfalls avoided:
- 4a: wrong fonts offline, and a request to a third party on every open.
- 4b: a larger file.

Steers: how fonts are loaded (mental-model-page), what the page check opens offline (mental-model-page).

### 5 · How long should a page last?

Pages sit in the chart's folder. `akrogon prune` deletes a finished chart's folder 60 days after its end date. Prices on a page are only true on the day they were checked.

Research: better-than-training · `src/prune.ts` (chartCuts) and the open leaf `issues/open/chart-record-readers/one-chart-reader/design.md`, read 2026-12-19 · the whole folder goes at 60 days · this made lifetime a question.

- **5a (recommended)** A dated snapshot. The page shows the day it was checked, is never updated, and goes when the chart is pruned. It explains the plan before the build, and after the build the real system replaces it. Cost: no page to look back at after 60 days.
- **5b** Kept for good. The page is saved outside the chart folder (for example `docs/`) and rebuilt when the plan changes. Cost: someone has to keep it current, or it shows an old plan as if it were true.

```
affects 2 decisions in 1 chart
5a                             5b
day 0   page made, dated       day 0   page made in docs/
day 0+  plan changes:          day 0+  plan changes:
        page stays as was              rebuild the page
day 60  chart pruned,          day 60+ page stays
        page deleted
```

How to choose: 5a fits a page that explains a plan before it is built. Pick 5b if you want these pages to work as lasting system docs.

Pitfalls avoided:
- 5a: an old page showing a stale plan as current.
- 5b: losing the picture after 60 days.

Steers: where the page is saved (mental-model-page), the date stamp on the page (mental-model-page).

### 6 · What should "animated charts" do?

Research on animation found that plain motion rarely helps people understand. Controls you can change and watch the results update do help. The accessibility rule WCAG 2.2.2 requires a pause button for any motion that lasts more than 5 seconds. The reference page has endless loops with no pause button, plus a date box and a slider that recalculate.

Research: practitioner · Bret Victor, https://worrydream.com/ExplorableExplanations/, and Tversky, Morrison and Betrancourt 2002 (quoted from search snippets, not the full text), read 2026-12-19; better-than-training · https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html, read 2026-12-19 · controls you can change help more than motion does, and long motion needs a pause · this split "animated" into controls and motion.

- **6a (recommended)** Controls that recalculate come first (date box, sliders). Motion is used only to show which way things flow. It has a pause button and stops when your system asks for less motion. Cost: less movement than the reference page.
- **6b** Motion throughout, like the reference page. Cost: it fails the pause rule, and motion can hide which way an arrow points.

```
affects 2 decisions in 1 chart
6a                             6b
[date: 2027-01-04] -> timeline   timeline, loops, tokens
[reach slider]     -> cost       all moving, always
flow lines: slow dashes          no pause button
[pause]  reduced motion: still   reduced motion: CSS only
```

How to choose: 6a meets the accessibility rule and keeps the parts that help you decide. Pick 6b if movement is the point for you.

Pitfalls avoided:
- 6a: endless motion with no way to stop it, and motion that hides direction.
- 6b: a still page that feels flat.

Steers: the skill's diagram rules (mental-model-page), what the page check tests (mental-model-page).

### Needs sheet (1 row)

- **N1 · May the cold-email page, or anything taken from it, go into the public akrogon repo as an example or test input?** Purpose: the skill's tests need a sample plan to draw. Destination: your answer is recorded here and binds the leaf. If no, the leaf makes up a neutral sample plan. Done when you answer yes or no. Status: pending. My recommendation: no, because it holds your vendors and prices.

Reply `1a 2a 3a 4a 5a 6a N1 no`, or a numbered free-text answer.

Challenge check
- 1a ties the skill to this machine. A practitioner sharing akrogon would pick 1b.
- 3a leaves out pages about uncharted systems. If you often want a picture before any chart exists, 3b is right.
- The consultants also raised two points that are not questions here, because your #221 rules already settle them. One was holding a page when an unknown could reverse its main conclusion: rule 1 already marks unchecked facts as unverified on the page. The other was ranking correctness against cost: rule 1 already puts correctness first.

## Findings

Research returns: slots/signposts-research-r0.md and slots/signposts-research-u3.md, merged in slots/merged/signposts-research.md.

## Taken

Operator, 2026-12-19, verbatim (after one `elid` reprint of the round):

> 1b - this is hardcoded, make it a part of akrogon. In fact, you can just make an inline CSS file that contains all of this. The logo is svg, and you can inline it, too. Only one HTML file, no astro or anything. Simple one HTML dump page with useful content and everything inline. Try to minimize the token spend, too. | 2a -  I like how that one file looks like right now, that's perfect. | 3a | 4b - Resort to the best default system fonts if no internet | 5a | 6 - Leaning towards A, but the main intent is to make those animations and drawings helpful for the user to understand the mental model better, as simple as possible. | n1 no

Account: 1b with the operator's form: the brand is hardcoded into akrogon as inline CSS (colours, fonts, components) plus the logo as inline SVG, so a page is one HTML file with everything inline, no Astro or build step, and the skill is written to keep token spend low; accepted cost: the brand values become public and can drift from the website. 2a, with the reference page's current look named as the target ("that's perfect"). 3a: pages are made only inside a charting session using its consultants. 4b with a fallback: fonts load from Google when online and fall back to the best default system fonts offline. 5a: a dated snapshot in the chart folder. 6: free text, leaning 6a; the binding intent is that every animation and drawing exists to help the operator understand the mental model, as simple as possible. N1: no; the leaf builds its own neutral sample. Routes avoid: 1b a skill that breaks off this machine; 2a a marketing-style or split page; 3a a second untested recheck setup; 4b the bigger file; 5a an old page shown as current.

## Needs

- N1 · May the cold-email page, or anything taken from it, go into the public akrogon repo as an example or test input? Consumer: the mental-model-page leaf's test sample. Destination: this record. Status: pending (asked 2026-12-19).
- 2026-12-19 N1 supplied: operator "n1 no" (no part of the cold-email page enters the public repo; the leaf builds a neutral sample).
