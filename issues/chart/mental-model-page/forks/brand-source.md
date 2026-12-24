# Brand source: may the skill's style come from the reference page?

## Question

Q1. Signposts 1b and 2a ask for the reference page's look hardcoded into akrogon as inline CSS ("that's perfect"). N1 answered "no" to the reference page or anything taken from it entering the public repo "as an example or test input", and the supplied line's account reads "no part of the cold-email page enters the public repo". The brand design file defines tokens and rules but no diagram components (swimlanes, funnel, gate grid, tables); those exist only in the reference page's style block. Which may the skill use?

Research: operator · forks/signposts.md `## Taken` and `## Needs`, read 2026-12-19 · the two answers support different builds of the same CSS · made this a conflict between operator answers, asked of the operator. better-than-training · the brand design file's heading outline and the reference page's style block, read by consultants 2026-12-19 (merged map K5 and rebuttal) · the design file holds no component shapes · showed the brand-only route cannot be checked against 2a without the reference page.

- O1: the skill's CSS takes the reference page's style rules and generic component shapes (palette, type, spacing, swimlane, funnel, gate grid, table styles). No text, number, data, name or selector tied to the cold-email plan enters. Cost: the look's CSS becomes public, as 1b already accepts for brand values.
- O2: nothing from the reference page enters. The leaf builds components from the brand design file alone, and the operator judges the sample page by eye against the look they approved. Cost: the look may differ from the approved page, and no check can prove it matches.

### Carries

- Signposts `## Taken` 1b, 2a and `## Needs` N1 (forks/signposts.md).
- Merged map K4, K5, K8 and its rebuttal section (slots/merged/map.md).

## Findings

- Map batch `map`: o1 and r1 read N1 as scoped to example or test input; n3 read it as excluding every part. Rebuttal batch `map-rebuttal`: d2 defended the wide reading; t4 defended asking the operator. slots/merged/map.md.

## Taken
Operator, 2026-12-19, verbatim: "o1"

Account: O1. The skill's CSS takes the reference page's style rules and generic component shapes; no text, number, data, name or plan-tied selector from the cold-email plan enters the public repo. Reason: as the recommendation stated, 2a's "that's perfect" can only be met and checked against the approved look. Foreclosed: O2, rebuilding components from the brand design file alone. Route avoids: a look that differs from the approved page with no way to check it.
