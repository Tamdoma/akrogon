# Mental model page skill (seed decision)

## Question

Tamdoma/akrogon#221, heading line: `## Operator decision (Ivan Juras, 2026-12-19)`

## Findings

- Pull time 2026-12-19T10:37:56.352Z (door-open.ts `pull time:`).
- `gh api graphql -f query='query{repository(owner:"Tamdoma",name:"akrogon"){issue(number:221){author{login} lastEditedAt userContentEdits(first:50){totalCount nodes{editor{login} editedAt}}}}}'`: author ivanjuras, lastEditedAt null, userContentEdits totalCount 0.
- `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`: admin.
- Counts: the author reads admin, no body edits.

## Taken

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

seed decision from Tamdoma/akrogon#221, taken at import on 2026-12-19, not asked, decided by ivanjuras
