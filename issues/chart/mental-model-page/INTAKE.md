# Intake: mental-model-page

## Scope

A new akrogon skill that builds one HTML page updating the operator's mental model of a planned system (#221). Semi-autopilot: the operator answers the signposts (operator words below).

## Provenance

- GitHub: Tamdoma/akrogon#221
- Operator: door t65r, 2026-12-19T10:37Z message

## Source: Tamdoma/akrogon#221

# New skill request: a visual HTML page that updates the operator's mental model of a system before it is built

Source: Tamdoma/akrogon#221
URL: https://github.com/Tamdoma/akrogon/issues/221

Origin repo: Tamdoma/akrogon

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-19)

Create a new akrogon skill for when the operator needs a visual page to update their mental model and see clearly what is happening. It builds one HTML page following the rules below, which the operator gave during the cold-email charting session on 2026-12-19.

### Rules
1. **Recheck before drawing.** Before anything is bought or drawn, check every price and the whole plan with the consultants. Each consultant, and A, runs 2 or 3 QA subagents through hc. Every price is read on the vendor's own page, with the date and URL. Anything not read there is marked unverified. "No hallucinations or anything wrong."
2. **Show the whole plan as diagrams.** Who is targeted first, timelines, how many blueprints, how each one works. A "HTML dump to upgrade my mental model", with animated charts.
3. **No marketing talk.** "This is not a marketing landing page."
4. **Tamdoma branding.** Use the Tamdoma design system (tamdoma.ai): fonts, colors, components.
5. **More diagrams, systems thinking.** Look at it as a system, not as a landing page.
6. **Easy to understand.** Write the content first, then apply `elid` to simplify it more.
7. **First principles, built up from scratch.** Reason from first principles in the first content pass, so the operator can follow from zero and build up. "This is a full mental model update for the human operator."
8. **Purpose decides what stays.** "The purpose is to have a clear picture of how the more complex system will look like once it's built out." Sections that don't serve that are removed. Example: the operator's to-do list ("Your part, what you do, in order") was removed from the reference page because "it doesn't fulfill the purpose".

Done when: the skill exists in akrogon, and the operator's memory file `/home/ivan/.claude/projects/-home-ivan-Work-infra-tamdoma-framework/memory/visual-mental-model-page.md` (and its `MEMORY.md` index line) is deleted, because the skill replaces it.

## Observation

During the cold-email chart in the framework repo, the operator asked for one HTML page showing the planned system, then corrected it four times: remove the marketing tone, use Tamdoma branding, more diagrams from a systems view, and write first principles first then simplify. They later removed the to-do section. The result is the reference build below, saved as a local file beside the chart. The operator said this will become an akrogon skill. The rules live only in a local memory file until then.

How the reference build was made (agent's account, not an operator decision):
- Recheck: an exchange through `exchange.ts` (batch `plan-recheck-1`), plus three hc QA helpers run by A. Merged notes: framework `issues/chart/cold-outreach/slots/merged/plan-recheck-1.md`.
- Content pass 1 from first principles: start from the smallest unit (one email to one stranger), ask what must be true (five conditions), and map each condition to a part of the system. Then build up: boundary → actors → flow → gates → loops → shared vs different parts → limits → time → money → failures → build → checked facts.
- Pass 2: `elid`, written straight into the page.
- Diagrams: context and boundary diagram with labelled lines, actor swimlanes with a moving token, a stocks-and-flows funnel, a gate grid, feedback-loop rings (slowing vs growing), shared core vs national and local, a dark "limits" band showing which limit binds at each stage, a Gantt timeline recalculated from a date input, a slider calculator for reach and cost, a failure-modes table with status, a build-wave chip grid, and a checked-price table.
- Branding sources: `/home/ivan/Work/infra/tamdoma/website/.spec/shared/business/brand/design-system/tamdoma-design-system.md` (source of truth), tokens in `website/src/layouts/Layout.astro`, and the logo `tamdoma-logotype-light-bg.png` from `.spec/shared/business/brand/assets/assets/logos/main/`, embedded as base64. The look: parchment ground, sage at most 8% of the page, Bricolage 600 for at most 4 headlines, Schibsted for text, Spline Sans Mono for numbers, one dark band, hairline borders, no shadows, a tracked-caps eyebrow, one mono data line, the person leading and the robot following in illustrations, slow linear motion, and no motion when the user asks for reduced motion.
- Verification: `node --check` on the page script, then one headless chromium screenshot, looked at once, with overlaps fixed.

## Location

- Reference page: `/home/ivan/Work/infra/tamdoma/framework/issues/chart/cold-outreach/overview.html` (framework repo, uncommitted).
- Rules (to be deleted once the skill exists): `/home/ivan/.claude/projects/-home-ivan-Work-infra-tamdoma-framework/memory/visual-mental-model-page.md`.
- Possible home: `skills/<new-skill>/` beside the other akrogon skills (`skills/AREA.md`). It would be listed in `docs/reference/skills.md`.

## Reproduction

Not provided. This is a skill request, not a failure.

## Expected behavior

When the operator asks for a visual picture of a planned or complex system, the skill produces one branded, self-contained HTML page under the rules above.

## Urgency

Low. Workaround: follow the memory file by hand, as in this session. The memory file is visible only to sessions of the framework project.

## Suspected cause

Not applicable. This is a request for a new skill, not a defect.
Whose view: reporter (request and rules), agent (the reference-build account in Observation).
Files read: the memory file above, the reference page, akrogon `skills/AREA.md`, the Tamdoma design-system file.
Not inspected: whether Tamdoma branding should be a fixed default or a per-repo setting for repos outside Tamdoma.
Related reports: none found. Searched Tamdoma/akrogon, all states: own reports since 2026-12-17 (limit 30), "mental model page" (limit 10), "visual HTML overview" (limit 10).

## Source: operator 2026-12-19T10:37Z

Ok, I just pulled more issues, consolidate them all. Full autopilot mode. The only semi-autopilot is the mental model HTML file skill, I want to be involved in that.

## Agent findings

