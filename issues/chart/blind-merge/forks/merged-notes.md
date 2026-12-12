# Merged notes shape

## Question

Q1. Do the merged notes keep per-point agreement tags (with labels in place of letters), or list each distinct point once with no tags?

Q2. Where do D2's drop reasons live in exchanges that have no merged file today (map, signposts research, final-shape check, leaf review), and how fine is "a distinct point" at map scale?

Q3. What is committed so grading works after local notes are gone: per-point chart/batch/label tags in committed fork records, the merged file committed, or all relabelled returns committed? And how does a skipped single-return batch record its contributor?

### Carries

- Seed decision, whole: forks/seed-decision.md `## Taken` (D1 to D4, Q1 to Q3, Not in scope).
- Signposts: forks/signposts.md `## Taken` (2a, 4a, 5a).
- Operator, 2026-12-12, whole session: "We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place."
- Map: slots/map-merged.md.
- forks/relabel-files.md `## Taken` (operator 2026-12-12): rename to labels, the door never decodes a key, keys committed as `slots/keys/<batch>.b64`, notes stay local; carried here: which other records are committed so the operator can grade consultants after local notes are gone, and how a skipped single-return batch records its contributor. Operator, verbatim: "I still need to trace eventually in the logs or somewhere who actually wrote that so I can grade the consultants in the future."


## Findings

Exchange 2026-12-12: notes slots/merged-notes-A.md, -B.md, -C.md, -D.md; merged slots/merged-notes-merged.md; rebuttals slots/merged-notes-rebuttal-B.md, -C.md, -D.md.

After rebuttal:
- Q1 tags in the view peers rebut (A,C) vs numbered points with a point-to-label index added after the rebuttal (B,D). For tags: peers are the only readers who can catch a wrong tag before notes are pruned; an index written after the outcome is known credits winners (C). For the index: three labels on one point and one on another is a tally in list form, and visible isolation weakens the disagreement the rebuttal exists to collect (B,D). A's synthesis for the round: the index written at merge time in a sibling file that peers are not sent.
- Q2 one merged file for every batch the door merges, one consultant return included, since D2 has no two-return threshold (B,C,D after rebuttal; the merged notes' "two or more" wording was wrong). Rebuttal outcomes are appended as a dated section to the notes batch's file, each line carrying the rebuttal batch's label beside the point it defends, origin and defence kept distinct (B,C,D). Partial carry needs no extra form: problem and mechanism are two propositions (C). Point test: an author can find each claim it made, carried or not carried (C).
- Q3 commit the merged files (A,C,D; B if on a new path). The `*-merged.md` suffix would make every old local merged file trackable: 340 in akrogon (D, recounted by A), written with seat letters (B,D). New records need a new path, or the sweep is chosen on purpose. Skipped single-return batch header records the seat's address, session or unknown, and time (C).
- Stated limit: the committed merged file grades points as the door recorded them at merge time, not true quality and not survival through build (D; intake credit-measurements warning).

## Taken

Operator 2026-12-12, round 2, verbatim: "1a | 2a | 3a |"

Q1 · 1a tags in the merged file. Each point carries the labels of the notes that raised it, as provenance only: no tally, no "3 of 4" wording, no ordering by support; the operator round carries no source tags or counts. Reason: the consultants can catch a wrong tag while their notes still exist, and the tags are written at merge time, before the outcome is known. Cost accepted: a rebuttal reader can see a point stands alone; bounded by D2 (a named ground is needed to drop it) and seed Q1 (rebuttals challenge every position). Foreclosed: numbered points with a source index added after rebuttal (1b) or kept in a sibling file (1c).

Q2 · 2a one merged file for every batch the door merges, one consultant return included. It holds carried points with tags and one "not carried" list, each point with its tags and D2 ground. After a rebuttal a dated section is appended: each line carries the rebuttal batch's label beside the point it defends, origin and defence kept distinct, and how it ended; the part peers read is not rewritten. A point is a separately decidable proposition (an option or mechanism, a fact that changes an option, a pitfall with its removal, a question, one finding); restatements, evidence and sources travel with their point; "right problem, wrong mechanism" is two points. Test, not a count: an author can find each claim it made, carried or not carried. Deciding records (Taken, designs, CHART.md) state outcomes and cite the batch; fork `## Findings` points to the merged file. Leaf review: one line per finding with its outcome (fixed, held with the design entry named, or wrong with its ground), replacing "stays in its return file" with no reason. Foreclosed: reasons scattered across existing records.

Q3 · 3a new merged files live at `slots/merged/<batch>.md`, committed through one allowlist line `!/issues/chart/*/slots/merged/*.md` in `src/record-allowlist.ts` `ALLOWLIST_PATTERNS` and this repo's `.gitignore` block, beside the key line. Old `slots/*-merged.md` files stay local (340 in akrogon, 690 in tamdoma-framework, counted 2026-12-12). A skipped single-return batch's merged file tags points with the seat letter and records in its header that it was skipped, with the seat's address, session or unknown, and time. Stated limit: grading reads points as the door recorded them at merge time, not true quality and not survival through build. Foreclosed: committing the old suffix (sweeps 1,030 letter-tagged files) and committing all relabelled returns.

No final-shape check: every answer is a printed option with no added mechanism.
