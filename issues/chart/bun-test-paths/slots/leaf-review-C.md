# Leaf review: bun-test-path-refusal (slot C)

No buildability, owned-surface, or done-criterion defects. One factual inaccuracy in `brief.md` `## Why`:

1. **`brief.md` (`## Why`) misstates which mixed command bun 1.4.5 silently dropped.**
   - *Evidence (`better-than-training`, `forks/bun-test-paths.md` `## Findings`, 2026-12-01):* `brief.md` `## Why` says `"a bare path next to a ./ path ... is dropped without a word"`. In `forks/bun-test-paths.md` `## Findings`, a bare `.claude/` path next to a `./` path actually ran both files (A's run: 2 files), whereas a bare `.claude/` path next to another bare non-dot path (`bun test integrations/tests/pagespeed.test.ts .claude/hooks/tests/activate-before-scaffold.test.ts`, C's run) was silently dropped (1 file, exit 0).
   - *Consequence:* Non-blocking for the implementation or criteria (which refuse every bare path-looking token regardless), but fixing the sentence to `"a bare dot-directory path next to a bare non-dot path"` keeps `Why` consistent with the recorded `Findings`.
