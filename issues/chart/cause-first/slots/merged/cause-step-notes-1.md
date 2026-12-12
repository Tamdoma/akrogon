# Merged notes: cause-step, batch cause-step-notes-1

Relabelled 2026-12-12: notes d7, p9, z7 (key slots/keys/cause-step-notes-1.b64). Tags are provenance only.

## Q1 · Rule text and home

Points:
- [d7 p9 z7] Home: a new paragraph in skills/chart-issues/SKILL.md `## Drain`, directly after the map paragraph. Reason: scope is set at the map, before the split; every chart and a direct item with no rounds run it.
- [d7 p9 z7] The rule's parts: trace the trigger to the rule or operation that goes wrong, not the symptom; inspect its callers and other copies; a site the same trigger reaches and this chart's change corrects is in scope, with handling the chart's own outcome needs; read what each caller does with the corrected result; one definition of a copied rule is in scope, asked as a fork when it changes another caller's behaviour; an observed defect the outcome does not need and that needs its own change is filed; an unreached site is left out, named only when material; an unresolved classification that changes scope stays in Fog or an open fork; the map lists affected outcomes and material exclusions, not callers.
- [p9 z7] The mapping model decides each classification and records its reason; a shared file, error code, theme or grep hit decides nothing (standing-design model-choice line).
- [p9] Opening words "For each defect the intake reports" keep it off feature intake. [d7] "For a defect".
- [p9] The Destination states the outcome at the cause.
- [d7] "removing the faulty rule when possible" (the operator's removal preference). [d7] "Apply this boundary to later findings too."
- [d7 p9 z7] Delete the last sentence of assets/questions.md's opening paragraph ("The territory map covers ..."), no pointer. Reason: SKILL.md is read at every open, questions.md only before an operator round, which the map is not.
- [p9] assets/questions.md `## Blind peer exchange`, paragraph beginning "For the opening map": add "A map brief points at the map definition in SKILL.md `## Drain` and does not restate it.", mirroring the fork-notes "does not restate" rule. Evidence: this chart's own map brief restated the definition a third time.
- [d7 p9 z7] One bullet in docs/guide/04-a-charting-session.md `### 3. Territory map`: for a reported bug, where else the same cause breaks things and what one fix covers; a different bug is filed as its own report.

Rejected by all: a `## Take` research home or standing-design (after the split), a shapes audit refusal (scripts a model's call), a count cap (no source), keeping the questions.md copy.

Evidence: better-than-training, all from inspected repo files (SKILL.md `## Drain`, questions.md opening and `## Blind peer exchange`, phase-log-eacces/forks/unreadable-process.md Q1, Q2, Q4 and the `## Taken` correction, docs guide 04).

Pitfalls and removals: edit in one copy only (deletion plus brief pointer); "everything related" (same-change test); unchecked sites called unreachable (Fog or open fork); unreported callers changing behaviour (read the corrected result's use, plus shapes.md consumer line); caller inventories (last clause); feature intake (opening words).

## Q2 · Filing a different mechanism

Points:
- [d7 p9 z7] The door files in every mode through `/seed-issue`, once the classification is taken: after the fork that excludes it, else after the map when nothing disputes it. URL of the created or found report on the Off route line; charting continues. A failed filing keeps its error on the line and is shown at the handoff review.
- [p9] Run from the registered root of the owning repo (`akrogon config` `repos`), or from the charted repo naming the owner when the owner is not registered, so the door never opens issues on third-party repos. Evidence: #203's cause sat in codex, and #205 correctly went to akrogon. [d7 z7] "from the root of the repo that owns it", no registered limit.
- [d7 p9] Filing needs evidence of what was observed, not proof it caused the reported incident; state what was observed, never a fix.
- [d7 z7] Text home: `## Drain`, after Q1's paragraph. [p9] Text home: `## Take`, after the paragraph "Record operator answers ...".
- [d7 p9 z7] assets/autopilot.md new-chart proposal paragraph: "Work the handed chart does not need stays recorded only" gains the filing exception; "nothing is created for the proposed chart ... before the operator's yes" stays (a different case).
- [p9] The pass-end sentence names each report A filed. [d7] It also names each failed filing and its error.
- [p9] No `- filed:` key; Off route is the one record.

Rejected by all: printing a `/seed-issue` line for the operator; filing at the map before the classification; filing only at the handoff review; Off route only.

Evidence: seed-issue `## Destination`, its covering-report lookup and no-blind-retry final-lines paragraph; learn-issues Checkable runs `/seed-issue` itself; autopilot.md new-chart proposal and pass-end paragraphs; `akrogon config` repos (13 registered, pi-extensions included).

Pitfalls and removals: report noise (bar plus covering lookup); wrong repo (owning root); third-party repo (registered limit); forgotten failure (handoff review and pass-end line); filed then pulled back into the leaf (file after the classification; a pulled-back identity joins the leaf's `sources`, existing behaviour); stopping at seed-issue's footer ("charting continues").

## A's current leaning (one position among the rest)

Q1: one `## Drain` paragraph with every part above, opening "For each defect the intake reports", including "removing the faulty rule when possible" and the Destination at the cause; delete the questions.md sentence; add the map-brief pointer; one guide bullet. Q2: one sentence group in the same `## Drain` paragraph block (the rule and its filing stay together, one place to read), owning repo's registered root else the charted repo naming the owner, URL or error on Off route, failed filing at the handoff review, the autopilot.md exception, pass-end line naming each filed and each failed report.

## Not carried

- [p9] Filing text in `## Take`. Ground: concrete cost; it splits one rule across two sections, while the classification it acts on is defined in `## Drain`.
- [d7] "Apply this boundary to later findings too." Ground: duplicate; `## Take` already re-reads Fog and reshapes forks after each answer, and the paragraph's Fog clause carries later findings.
- [p9] Question whether a failed filing is retried. Ground: repo fact; seed-issue's final-lines paragraph forbids a blind retry of an ambiguous creation, so showing it is the whole rule.
- [p9] Question whether the handoff review lists successful filings. Ground: duplicate; Off route carries each URL and the pass-end line names them under autopilot.
- [p9] Whether the door's GitHub account can open issues in every registered repo. Ground: repo fact; this session's door filed Tamdoma/pi-extensions#13 and Tamdoma/akrogon#205, #206 with that account; a failure is shown under the carried failed-filing rule.

## Open questions

- None material.

## Where positions differ

- Q2 text home: `## Drain` (d7, z7) or `## Take` (p9).
- Q2 unregistered owner: limit to registered roots (p9) or any owning repo (d7, z7).

## Rebuttal batch cause-step-rebuttal-1 (2026-12-12, labels v3 and y0, key slots/keys/cause-step-rebuttal-1.b64)

- v3 D1 and y0 Q1, defend "later findings" against the not-carried ground "the Fog clause carries them": carried. Verified: assets/shapes.md `## Chart records` defines Fog as work "whose question cannot yet be stated precisely", so a sharp out-of-scope defect never enters it; #205 came from a fork question, pi-extensions#13 from fork research, the reset consequence from leaf review 1. The paragraph's subject becomes "each defect reported or found while charting", filed once its classification is settled, after the map too.
- v3 D2, defends a retry of a failed filing: carried. Verified: seed-issue's lookup paragraph (the filing account's reports from the last two days plus a keyword search) finds a report an earlier run created, so a rerun is not blind. The door runs `/seed-issue` once more at the handoff review for each failed filing; a second failure is named to the operator.
- v3 D3, drop "removing the faulty rule when possible": carried, dropped. Verified: the value already sits in the session lock, autopilot.md's standing values ("removing over adding") and ponytail.md ("Deletion over addition"); the paragraph decides reach, not the fix.
- y0 Q2, defends against filing from the charted repo for an unregistered owner: carried. Verified: seed-issue `## Destination` routes only from the current root, so naming another owner in the body does not route it; #205 was akrogon's own integration defect, filed locally on its own merits. With no registered owning root the door files nothing, keeps the routing reason on the Off route line and names it to the operator at the handoff review.
- y0 Q2, defends against the account-access ground: carried as a corrected ground. Three filings do not prove access to all 13 repos; the reason no permission probe is added is that a real filing surfaces its own failure, which the carried retry-and-name rule handles.
