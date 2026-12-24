# Design: attacker-seat

## Binding decisions, verbatim

### Seed decision, Tamdoma/akrogon#227

#### Operator decision (Ivan Juras, 2026-12-23)

- The lifecycle itself catches these faults before merge. The post-merge code review that the watcher does in Frelm should not be needed. The watcher only oversees and pushes failed work on, as `watch-issues` says.
- Quality is the most important thing. The system must still stay fast and efficient, with nothing crammed on top for the sake of it.
- A few extra minutes per leaf (2 to 5) are fine when they improve quality and precision. No fixed limit goes into the rules, as long as it does not get crazy long, like 10 minutes or so.
- Any part of the process may be the cause: handoff files, planning, build, review, repair or merge.

seed decision from Tamdoma/akrogon#227, taken at import on 2026-12-23, not asked, decided by ivanjuras

### Operator, 2026-12-24, on this seat

"The new attacker can be slot C in the lifexycle if its better model."

"btw, don't use any hardcoded model names in the skill name, models are replacable in Akrogon."

"Yes, I would add that rule, 100%" (repair only what ends in lost work, a wrong result, a leaked secret, wasted money or a stuck run, and write the rest down)

"I won't decide anything in one line. I'm not a part of the lifecycle process." (nothing in the lifecycle waits for or asks the operator)

### Operator, 2026-12-24, final decision

"Yes, do it." to the question whether to ship the attacker as slot C. The same message named the mark the measured version missed: its repairs brought in 11 new faults against a limit of 8.5 set before the run. This decision, not the earlier "if it works", authorizes the leaf.

### Standing design

`/home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md`. For this leaf: the seat rules are mechanical (who starts, who is waited for, who is dropped), so they are proven by recorded runs or existing small tests in temporary repos with fake harnesses. No criterion needs a paid session. What a reviewer finds is a model's choice and gets no test. The measured effect of the texts is in the chart and is not measured again here.

## Leaf architecture

- **Config.** `slots.c` is optional wherever `slots.a` and `slots.b` are read: machine config, repo config, and the front matter of an issue or epic. Same shape, same nearest-wins lookup, same harness check. No default recipe.
- **The leaf remembers C.** When a lifecycle leaf moves into `check.review` with `fix_rounds` 0 and a C recipe resolves for it, that move records C's recipe (harness, model, effort) in the leaf's state. `requiredSlots` in `src/routing.ts` reads that record, so its callers need no config, and every start or restart of C and every display in this visit uses the recorded recipe. Leaving the phase clears it. A recovery from `failed` into the first review is a new visit like B's own and records it anew, so C runs again: rare, and the review then stays complete. Reason: a set computed fresh from the config could leave a leaf waiting for a seat nobody starts, or change a paid model in the middle.
- **Two seats in one phase.** `transition` in `src/phase.ts` already collects `done` and one verdict per slot, moves when all required slots are done and picks `check.repair` when any verdict is `fix`. `dispatchLeaf` in `src/next.ts` already loops over the required slots and `dispatchSlot` skips a slot in `done`. Use them. No live phase runs these paths with two seats today, so each is proven here (criteria 1 and 2).
- **Dropping C.** A drop records C as done without a verdict, with its reason. Nothing else about the leaf changes: the required set stays B and C, the visit goes on, and when B is done too the leaf makes the same guarded move and the same follow-up dispatch as if C had just reported. So `transition`'s settling of a review (move guards, destination from the verdicts, `commitMove`) and the dispatch that follows it become the one path for a report and for a drop. A drop happens where `dispatchSlot` fails the leaf for a seat's attempts, losses or errors, where `dispatchSlot` would wait on a recorded failed delivery with an unchanged turn, and on C's own `phase failed --slot C`. A failed start of C counts as a loss. The harness error path is B-only today and covers C too. The drop is a timing event of its own beside `seat_lost`, never a row in `issues/log.jsonl`, because every row there is read as a move and would split the visit.
- **State fields per seat.** `counts` and the per-seat maps in `src/state.ts` and `src/log.ts` are non-strict objects with keys A and B. They drop an unknown key without an error, so every one of them takes C, and a leaf state written before this change still reads.
- **Seat start.** `startSeat` in `src/seat.ts` maps every slot but A to `b`. C gets its own key, name ending in `c` and `akrogon.seat` label. It starts under A as B does. `dispatchLeaf` takes B first, then C, in one pass. `seatCommand` in `src/next.ts` checks no required slot today, so C gets the check of criterion 4. `akrogon seat --slot <letter>` starts chart consultants and is not touched. Consultant C of a chart shares the label value `c`, and its name carries no leaf slug.
- **End of a seat.** The teardown and cleanup in `src/reconcile.ts` name A and B only. C's terminal ends in the same places as B's.
- **`check.review` to `check.fix`.** That direct move stays for a sole reviewer B. A leaf whose review has C, dropped or not, goes to `check.repair`, where B hands items to A as the text already says. B sees C in the leaf's `state.yaml`.
- **C's instructions are their own skill, `attack-issue`.** `promptFor` in `src/next.ts` names it for slot C. Reason: the measured attacker read these 321 words and not the 3,505 of `check-issue`. The text is the measured one below with five changes: the skill name, the file `review-C.md`, probes that change a file run on a copy because B reads the same worktree at the same time, the Fix rule below in place of its own (it left out an unmet done-criterion, which would merge unseen when B misses it), and the closing `akrogon phase` call with its verdict.
- **B's texts.** In `check-issue`, the three places saying that B reviews alone (`SKILL.md`, dispatch paragraph and `## check.review`) say that B reviews without reading or waiting for `review-C.md`. The routing paragraph at the end of `## check.review`, where B reads every same-head review file before it routes a Fix, leaves out `review-C.md` and keeps the slot A file. `repair.md` `## check.repair` says that B first checks each Fix of `review-C.md` on the code and records each outcome in `review-B.md`. From then on only `review-B.md` counts: a Fix of C that B did not confirm is not repaired, not handed to A and not opened again by a later merge exit. C's Nits are read only when repair opens and are never repaired. A draft of a dropped C needs no rule of its own, because B acts only on what it confirms itself. B judges C's findings in `check.repair` and not in `check.review`, so neither seat waits for the other. Reason for the difference to the measured version, where B waited and judged them at the end of its review: the command already waits for both. That order was not measured.
- **Rule on what gets repaired** (measured wording, `check-issue` `## check.review` and `attack-issue`, for findings of either reviewer): "For a finding of either reviewer about product behavior, a Fix is an unmet done-criterion, or a defect that ordinary use, or one thing going wrong in daily work (a killed process, a refusing hook, two jobs at once), turns into lost work, a wrong result, a leaked secret, money spent by mistake or a stuck run. Steps that lead there are a realistic source. Any other defect in product behavior is a Nit: B writes it down and nobody repairs it." The existing Fix definition is folded into it so that one definition stands, and the rules on tests, docs statements and model choices stay as they are.
- **Readers to correct**, a starting list and not a complete one: `skills/watch-issues/SKILL.md` (observe line, required seats by phase, recovery) and `scripts/observe.ts` (the seats that still owe a report come from `requiredSlots` minus `done`, as `waits_on` in `src/status.ts` does), `skills/chart-issues/assets/handoff.md` (index `slots:` takes only `a` and `b`), `src/status.ts`, `src/AREA.md`, `docs/reference/state-and-phases.md` ("exactly one" seat per phase), `docs/reference/config.md`, `docs/reference/commands.md`, `docs/reference/skills.md`, `docs/reference/words.md`, `docs/guide/01-install.md`, `docs/guide/07-build-route.md`, `docs/guide/08-hand-off.md`, `docs/guide/09-lifecycle.md`, `docs/guide/12-when-work-stops.md`, `docs/pictures/slot-b-review.svg`, `README.md`.

Exclusions: a second attack after the repair (measured, its repairs brought in too many new faults), C repairing anything, C on direct leaves, any model name in a skill, and the machine config itself, which the door changes after the release (chart waiting step).

Open for the plan: how timing's `historicalSlots` treats a review that had C, so that old visits do not show a missing C prompt.

### Measured text of the attacker

> ---
> name: check-issue
> description: Review a leaf implementation with concrete-defect verdicts.
> ---
> 
> # Check issue
> 
> The prompt is `check-issue <slug> slot=B phase=check.review leaf=<folder>`. You review one finished leaf that already passed its builder's own checks. Find the real defects it lets through. Write only `review-B.md` in the `leaf=` folder. Commit nothing and leave the worktree as you found it. The base commit is `$AKROGON_BASE`. Scratch projects go under `$TMPDIR`.
> 
> ## check.review
> 
> The contract is the leaf's folder: `brief.md`, `design.md` with its corrections, `plan.md` and `implementation/report.md`. The change is `base..HEAD` without `issues/`.
> 
> Before reading the diff closely, write down for yourself how this leaf could hurt a normal user: work lost or overwritten, a wrong result recorded, a secret leaked, money spent by mistake, a run nobody can finish. Then attack exactly those, by reading the code and with probes in throwaway projects of your own. The full suite already passed, so do not run it. Run only test files the leaf touched and your probes, each with a timeout, and nothing paid or live.
> 
> Report only real defects: a done criterion or the design is violated, the code is wrong, or something claimed fixed is not. No style remarks and no complaints about missing tests. Confirm each one by a probe or by reading, and give its file and line, the line of the contract it breaks and how you confirmed it.
> 
> A defect is a Fix when a normal user, agent or job gets there in normal use and it loses work, gives a wrong result, leaks a secret, spends money by mistake or leaves a run stuck. Give the steps. A defect that loses text a person wrote by hand is a Fix even when the setup is unusual. Everything else is a Nit. Do not stretch.
> 
> Write the base and head, each Fix, each Nit, what you checked, and a verdict of `ready`, `nits` or `fix`. Then stop.
