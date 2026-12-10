# Implementation report: short-review-rules

Direct leaf, inline, A = chart door.

- `skills/check-issue/SKILL.md` 38,403 to about 22,500 bytes. `skills/check-issue/repair.md` new, about 16,600 bytes.
- Criterion 1: `check moved-text: 0` (`implementation/check-moved-text-1796910499755-2853588.log`): 57 base paragraphs, 52 kept word for word. The 5 changed ones are pointer changes (lifecycle prompts, direct prompts, Shared context reading order per G4, the `## check.repair` pointer in the test paragraph, the repair-split pointer).
- Criteria 2 and 3: SKILL.md's two prompt paragraphs, the routing paragraph and the opening of `## check.review`.
- Criterion 4: `check pointers: 0` (`implementation/check-pointers-1796910569892-2853668.log`): 65 pass, 0 fail.
- `src/akrogon.ts`, `tests/hold-retired.test.ts`, `tests/lessons.test.ts`: the path only. `skills/AREA.md`: one clause naming repair.md.
- No live or paid proof.
