# Map, slot A

## Stock and flow

Stock: open GitHub reports in a repo (after `akrogon pull`, exactly the `issues/seeds/*.md` mirrors). Inflow: new reports. Outflows today: `closeSources` at leaf land (src/phase.ts, only that leaf's `sources`) and a door running `akrogon close` by hand (SKILL.md ## Open close paragraph). The leak: a report in any chart's INTAKE.md that no leaf carries has no outflow and no re-entry, because the import skip (SKILL.md ## Open import paragraph; shapes.md ## Chart records intake comparison) counts every chart intake, handed-off ones included, as an owner. Nothing balances it, and nothing prints its size, so the door answers from memory.

## Core idea A proposes

Owner is derived, never written. For each open seed: (1) an open or parked leaf in any registered repo carries it in `sources` -> owned by that leaf; (2) else an open chart (no last marker) lists it in INTAKE.md `## Provenance` -> owned by that chart; (3) else only closed leaves carry it -> resolved, close it; (4) else -> unowned, the door imports it as intake. Handed-off, closed and held charts stop owning. No new record format.

## Forks

- F1 where the command lives. a: `akrogon pull` sorts every mirrored seed after mirroring, closes case 3, prints cases 1/2/4 (the door already runs pull at open; one place, every mode). b: `akrogon status --reports` prints, the door runs `akrogon close` per resolved line (pull stays a mirror). a breaks: pull gains a write side effect beyond mirroring; b invites the door forgetting to close, the class we are removing.
- F2 a report a chart rules out on purpose (#855 #893). a: the door closes it at handoff with the reason, as "not planned". b: it re-imports at every open until someone charts it. a breaks: a reporter's issue closes without a fix (2a says resolved closes; is a rule-out "resolved"?). b invites C's loop: re-imported forever.
- F3 a report waiting on an operator row or a withheld step at handoff (#650 #896 #682). a: nothing special, it re-imports at the next open, whose door sees the old chart's record and finishes or re-asks. b: the chart keeps owning it through a recorded wait line the command reads. a costs re-charting; b reintroduces a hand-written record and the stuck class when the row is never answered.
- F4 what the door shows at handoff. a: the command's lines for this chart's identities in the handoff review, so "who owns each report after handoff" is a printout. b: prose as today.
- F5 how a re-imported report keeps its history. a: the door copies the earlier chart's lines about it into the new INTAKE.md `## Agent findings`, naming the chart. b: fresh intake only.

## Pitfalls and what removes each

- Leaves in another registered repo carry the identity (cross-repo sources): the command reads `sources` across every repo in `akrogon config` `repos`.
- An abandoned open chart (no marker, e.g. framework report-owner-sweep, local-landing-services) owns its reports forever: the printout names the chart and its age so the door's drain sees it; no new rule.
- Backlog flood under 6a: framework's first open after landing imports 19 at once; the door's normal drain and split handle it, nothing new.
- INTAKE provenance written in another form in old charts: the reader matches the shapes.md `- GitHub: owner/repo#n` line; a check over all registered repos' charts before handoff counts misses.
- Pull failing for a repo: case 3 closes only for repos whose pull succeeded (closeSource already rereads state before closing).
- Deleting: nothing in src or skills deletes (grep 2026-12-01); keep it so; the skill names "never delete".

## Practitioner questions

- Is "resolved" ever true for a report no leaf carried (found already fixed on main)? Today that door runs `akrogon close` during the pass; if it forgets, case 4 re-imports and the next door re-checks, which self-corrects.
- Does anything else rely on chart intake as a skip (status --charts, usage)? src/status.ts reads CHART.md markers only.

## Dead text after the change

SKILL.md ## Open: "or any chart intake" in the import skip, and the skipped-identity close-offer paragraph's offer part; autopilot.md "open-time close offers for skipped identities"; shapes.md ## Chart records "including handed-off charts" in the intake comparison, and "A handed-off chart remains part of duplicate detection" in the markers paragraph; shapes.md intake-outcome paragraph's "or another chart intake" (narrowed to open charts).
