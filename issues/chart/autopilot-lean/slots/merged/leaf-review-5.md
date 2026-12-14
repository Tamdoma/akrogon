# Merged: leaf review 5 (lean-noop)

Returns: slots/leaf-review-5-C.md, slots/leaf-review-5-D.md.

- Proof bar too weak; a commit or one line can close a live defect [C F1, D F1]: fixed. Proof is the destination's current head after pull, trigger traced through callers and copies, commit never alone. The motivating note may be live on main (6a29a6db restored the line).
- Seed decisions [C F2, D F2]: fixed, a counting decision makes the note ineligible.
- Report close ambiguous, unproven, unconfirmed under No autopilot [C F3, C F6, C F9, D F3, D F4, D F8]: fixed. The report stays open, named in `## Left open`; no close command in the leaf.
- No autopilot authority (6a) [D F3]: fixed, one close-or-chart question.
- First reply and signposts record [C F4, D F5]: fixed, autopilot.md :7 and :33 owned with "none, closed at Open".
- Handover with several notes [C F5]: fixed, eligibility is a session with one note.
- Locks 1a and 3a [C F7]: fixed, narrow exception named in the design.
- Guide pages [C F8, D F9]: fixed, docs/guide/06:71 owned; pages describing normal sessions excluded with ground.
- Repo-wide test as proof [C F10]: fixed, targeted checks named.
- Criterion drops What's clauses [D F6]: fixed, criterion 1 lists every clause.
- door-reads e2e and no asset link [D F7]: fixed, stated in the design.
