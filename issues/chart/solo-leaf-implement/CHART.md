# Chart: solo-leaf-implement

## Destination

Akrogon implements each leaf with slot A alone (`implement: inline`), and slot A starts implement in a fresh session after plan.synthesis, with plan.md written for that fresh session.

Route: lifecycle

## Forks taken

- [Test stacking](forks/test-stacking.md): seed decision Tamdoma/akrogon#187, taken at import
- [Lifecycle speed](forks/lifecycle-speed.md): Q7–Q10 operator, Q11–Q13 A's picks, proven by run 4
- [Test step fit](forks/test-step-fit.md): A's pick under semi-autopilot, corrected by B and D
- [signposts](forks/signposts.md): operator answers 2026-12-05
- [trial](forks/trial.md): fake case run, A alone passed the pre-set line
- [verdict](forks/verdict.md): akrogon flips to implement: inline now
- [wipe](forks/wipe.md): restart A's seat at plan.synthesis to implement, always on, non-direct
- [plan](forks/plan.md): inline plans as ordered steps with reasons; inline A keeps read-only helpers

## Open forks


## Fog

none

## Off route

- 2026-12-12: owed steps here were moved to issues/chart/deferred-triggers/CHART.md `## Waiting steps` (or recorded under its `## Done steps`); this section is history.

- A sandbox per leaf so a seat cannot read sibling leaves' plans and code: the trials saw seats search sibling repos for example plans (forks/trial.md, forks/lifecycle-speed.md leak scans); a seed after this lands.
- B writing the criterion tests in parallel while A implements (lifecycle-speed W2): needs dispatch code to start B during implement; tried after this lands.
- Slot A effort settings (Q16): dropped, the model sets its own depth (operator correction in forks/lifecycle-speed.md).

- Deleting the worker path (worker-protocol.md, brief-template.md, delegated text): a later chart under signpost 4a, opened after 15 akrogon leaves run inline, by rerunning the map-B scripts (slots/map-B-scripts/) on them against the delegated history.
- Client repos' implement mode: signpost 4a keeps them on subagents this session (need N1).
- A leaf-size rule at charting (signpost 5a): chart-issues Drain already makes independently checkable outcomes separate leaves; `max_active: 4` is set.
- Claude `prompt` rows with `session: null` on fresh starts: already happens today (15 of 172 plan.synthesis rows), not caused by this chart.
- Slot A model or effort change (need N2): the trial ran at today's medium effort with no quality loss.

## Pending steps

- After every solo-leaf-implement leaf lands (implement-seat-restart, test-step, b-only-review, added-test-gate, test-brake-e2e): start an agy seat with model neon, effort high (`akrogon seat --slot c --harness agy --model neon --effort high`), and have it update every human and agent doc the merged change makes stale (docs/, AREA.md files, README, skill references). Owner: the chart door. Operator instruction 2026-12-05: "when this is merged, you need to tell agy neon high to update the documentation where it needs to be updated based on this." Done when: agy's doc diff is committed on main and `akrogon status` shows all five leaves merged. Done 2026-12-05: all five merged at 61a934e7; agy neon high (t5dk) doc commit 7f63eb96 pushed to main.

## Mode record

- mode 2026-12-05T07:28:34Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a07df3a-36be-4a1c-b49e-b41192d4ce87.jsonl: on semi-autopilot; handed solo-leaf-implement; consultants B (claude fable 5.2 high), C (agy neon high), D (pi gpt-6.2-astra high)

## Autopilot

- switch-on: INTAKE.md "Source: operator 2026-12-05 mode correction"
- consultant: B claude claude-fable-5-2 high; C agy neon high; D pi openai/gpt-6.2-astra high
- signposts: operator — original in issues/chart/solo-leaf-implement/forks/signposts.md
- route: lifecycle
- main step: issues/config.yaml implement: inline (fork verdict), verified by akrogon config
- main step: issues/config.yaml max_active: 4 (signposts 5a), verified by akrogon config repo_max_active: 4

## Left open

- none

Handed off 2026-12-05
