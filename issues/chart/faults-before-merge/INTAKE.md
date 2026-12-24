# Intake: faults-before-merge

## Scope

One destination: the lifecycle itself finds, before merge, the faults an ordinary neighbouring case shows, so no review after merge is needed. The parts that may change are the handoff files, planning, build, review, repair and merge text or seats. Proposed grouping is settled at the map.

## Provenance

- GitHub: Tamdoma/akrogon#227
- Operator: 2026-12-23, message 1 in door t65r

## Source: operator 2026-12-23 message 1

I just pulled an important issue. You need to research it deeply. We need to fix the lifecycle/handoff where it's leaking so that not so many mistakes pass. Use pi GPT 6.3 astra high and claude code fable 5.2 high as consultants to chart it. Full autopilot mode. Run akrogon next when you're done, and notify the w-akrogon watcher. Priorities: quality, simplicity, clarity, elegance and speed.

## Source: Tamdoma/akrogon#227

# Real faults pass review on most leaves: 222 of 247 merged Frelm leaves had a fault found only after merge (suspected: each rule is proven by one example and nobody tries the case beside it)

Source: Tamdoma/akrogon#227
URL: https://github.com/Tamdoma/akrogon/issues/227

Origin repo: Tamdoma/frelm

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-23)

- The lifecycle itself catches these faults before merge. The post-merge code review that the watcher does in Frelm should not be needed. The watcher only oversees and pushes failed work on, as `watch-issues` says.
- Quality is the most important thing. The system must still stay fast and efficient, with nothing crammed on top for the sake of it.
- A few extra minutes per leaf (2 to 5) are fine when they improve quality and precision. No fixed limit goes into the rules, as long as it does not get crazy long, like 10 minutes or so.
- Any part of the process may be the cause: handoff files, planning, build, review, repair or merge.

## Observation

Frelm was built through the lifecycle from 2026-12-21 to 2026-12-23. At the operator's request the watcher also reviewed every merged leaf, which is not part of its skill. It kept finding real faults in leaves that had passed review.

| What | Count |
|---|---|
| Merged leaves | 248 (188 fix leaves, 60 build leaves) |
| Merged leaves with at least one watcher finding | 222 of the first 247 |
| Watcher findings | about 1,110, of which about 180 marked NOW (loses work, wrong result, leaks a secret, spends money by mistake, or leaves a run stuck) |
| NOW findings on fix leaves | 150 of 181 |
| First review verdict `fix` | 246 of 248 |
| Leaves whose last move into merge came from B's own `check.repair` | 234 of 248 |
| Later reviews of a repaired leaf that said `fix` again | 9 of 21 |
| Leaves sent back from merge at least once | 57 of 248 |

The two reviews compared, medians:

| | B in `check.review` | Watcher helper after merge |
|---|---|---|
| Time | 1.8 min | 6.9 min |
| Tool calls | 13 | 45 |
| Output tokens | about 2,600 | about 46,000 |
| Code it reads | before B's repair | the merged head |

The four chart seats each traced 15 random findings (60 in all, drawn from 516 findings marked NOW, high or medium):

| Where the fault came from | Findings |
|---|---|
| Handoff files | 12 |
| Plan or build | 29 |
| B's own repair | 9 |
| Older code beside the change | 10 |

So 51 of the 60 were already in the code when B first reviewed it. The seats judged origin by reading, and several rows are marked unsure.

## Location

akrogon lifecycle skills at `1663625b`:

- `skills/check-issue/SKILL.md`, `## check.review`
- `skills/check-issue/repair.md`, `## check.repair` and `## Re-check`
- `skills/plan-issue/SKILL.md`, `## plan.synthesis`
- `skills/chart-issues/assets/handoff.md` and `standing-design.md`
- `skills/watch-issues/SKILL.md` (not faulty, it is the role to go back to)

## Reproduction

Happens on most leaves. Three examples in Frelm:

1. `git-bytes`: the criterion says `init` works in a clean project with `core.autocrlf=true`. It was proven for some starting states. A project whose files were already committed with CRLF was refused by `init` and by every step commit.
2. `finish-leaves-no-trace`: the criterion says the printed restore command works also when other files changed since. Run as printed, it overwrote text a person had written later.
3. `business-checks`: B narrowed an exception in its own repair. The new rule let a worker create or break a shared list without anyone noticing. No review saw that version before merge.

To replay: take merged leaves with known findings, give a fresh reviewer the head that merged, and compare what it finds with the watcher's list.

## Expected behavior

A fault that an ordinary neighbouring case shows is found before merge, so a separate review after merge finds next to nothing and can stop.

## Urgency

High for quality and for total cost. 188 of 248 merged leaves were fix leaves, about three for each build leaf, with a median of 44 minutes each from implement to merged across all leaves. Known workaround: the watcher's review after every merge, about 40 helper-hours over 307 helper runs, with the faults already on main.

## Suspected cause

**Main cause: one example is proven and the whole rule is taken as proven.** The plan picks an example, the build makes it pass, B checks mostly that example, and a repair is accepted on its own reproduction. No step has to try the case beside it. The faults show up when one thing changes: another order of the same steps, an edit in between, a second job or workspace, a stopped run, another form of the same input, or another reader of a changed value. All four seats reached this separately. One seat found that in 13 of its 15 rows one more step or one sibling input of a proof that had already run shows the fault. Another found 11 of 15 broke a promise already written in the leaf's own files.

**Contributing conditions:**

1. B's repaired code normally merges unread by anyone else. `repair.md` `## Re-check` covers A's `check.fix` only. This explains 9 of the 60, so it is real but smaller.
2. The rules that would catch most of this already exist and are not followed. `handoff.md` asks each design to name the consumer of every state it changes. A generous word search finds that in at most 19 of 265 designs. `ponytail.md` says to grep every caller and trace the real flow. More rules alone are unlikely to help.
3. Some text works against trying neighbours. `check.review` says "a handcrafted reproduction alone is a Nit" and "Rerun checks only for a code change, missing evidence or a specific concern". `standing-design.md` allows no case "added after planning on a named consequence alone".
4. Fix leaves copy the reported case into the criterion, so the next check finds the case beside it. Most of these fix charts were written by slot A with no consultant check.

**Explanations the evidence does not support:** B waving work through (it said `fix` on 246 of 248), handoff files as the single cause (12 of 60), and too few tests (criteria were proven and checks were green).

**Not separated:** whether B fails because of what it is asked or because of its model and effort. B ran as `gpt-6.3-astra` at medium effort. The watcher's helpers ran mostly on Sonnet 5.6 with a short brief that only asks for real defects.

Whose view: agent. Slot A and three consultants (Claude Fable 5.2, Gemini Neon, GPT 6.3 Astra), each on a different sample. The reporter asked for the systemic cause and named none.

Files read: the skills above as installed copies, byte-identical to `origin` at `1663625b`. In Tamdoma/frelm: `issues/log.jsonl`, the leaf folders of the sampled findings, and the traces `issues/chart/initial-build/slots/escapes-A.md`, `escapes-z1.md` (B), `escapes-t6.md` (C), `escapes-l7.md` (D), with the samples `escapes-sample-{A,B,C,D}.md`. The watcher's findings are in its local folder `~/.akrogon/watch/frelm/findings/`.

Would disprove it: B's sessions show the failing neighbour cases were run and passed, or a fresh reviewer told to try neighbours finds under half of the known NOW findings on past leaves. The sample holds only findings, so it says nothing about how often each stage fails. Data is from one repository, a new build. Other repositories were not inspected.

Related reports: Tamdoma/akrogon#198 (closed: B repairing its own findings stays, so no proposal here returns repairs to A), Tamdoma/akrogon#149 (closed: B-to-A hand-offs were the large time cost), Tamdoma/akrogon#127 (closed: a leaf handed off although its proof did not show the promised property). Searched Tamdoma/akrogon, all states: own reports since 2026-12-21 (none), "review escape", "check.repair review", "post-merge review", limit 8 each, and earlier "post-merge findings", "done-criteria design", "watcher".

## Proposed, not decided (slot A, Claude Opus 5.6, with three consultants, 2026-12-23)

Replace text instead of adding it. B keeps repairing its own findings, there is no new phase, and tests still decide facts only.

1. **B tries to break it (`check.review`).** Replaces the general "Hunt concrete bugs" sentence and the two sentences in condition 3 that discourage it. Before reading the plan, B finds what else reads or relies on each thing the diff changes. It then runs the real command on the nearest ordinary cases: the next command on that state, a second job or workspace, the stopped path, another form of the same input. A result that loses work, is wrong, leaks a secret, spends money by mistake or leaves a run stuck, reached with product commands alone, is a Fix. Such a run is evidence, not a new kept test.
2. **A fresh look at B's repair (`check.repair`).** When the repair changed product code, one read-only helper with no earlier context gets the brief, the design and the repair diff, and tries the same kind of cases on the final head. B fixes what it confirms in the same pass. Skipped for rebases, docs and trailers.
3. **The handoff check asks for missing readers (`handoff.md`).** The one sentence peers get also asks them to name each changed state or value whose readers the design does not name. A chart without consultants that changes an existing rule gets one read-only helper for that question. A fix leaf's criterion states the rule, not only the reported case.
4. **Shorter `check-issue` text.** Trailer, keep-reason and record-keeping prose moves out of the way where the command already checks it. The watcher's brief that found these faults is about 55 lines.

Views that differed: one consultant wanted a full second `check.review` with a restarted seat after each product repair, estimated at 15 to 20 extra minutes per leaf together with point 1. That is above what the operator called too long. Another put the whole addition at 4 to 7 minutes with the helper form, and a third at 1 to 2.5 minutes with B alone. All are estimates.

**Test first.** On about 10 merged leaves with known findings, run the new review text with B's seat at medium and at high effort, blind to the findings, and count what each finds. This tells whether the text is enough or the seat's effort must change too.

**Then one week.** Keep the watcher's review as a gauge on a random share of merges. Watch NOW findings per merged leaf, findings that come from repair commits, fix leaves per build leaf, and time from implement to merged. When NOW findings stay close to zero, the watcher's code review ends. If they do not fall by more than half, the main cause above is wrong or the seat cannot do it.

**What it can break:** false Fixes from states no user reaches (the "product commands alone" bar is the guard), and load on the machine when ten leaves probe at once (keep runs targeted, no full suite).

## Agent findings

- Decision section check, 2026-12-23: author ivanjuras, permission admin, no body edits (`userContentEdits.totalCount` 0, `lastEditedAt` null), pull time 2026-12-23T16:45:34.273Z. The section counts and is taken in forks/seed-decision.md.
- Local main equals origin/main at 1663625b374107feb487cb246bfb46ba0e9c2899, so every skill line cited here is the installed text.
- Prior chart issues/chart/review-from-contract (2026-12-10) replayed `check.review` about 330 times. It landed the current "form your own view first" text, and found that more effort (xhigh) and a second live reviewer gave no gain, and that gpt-6.2-astra as reviewer blocked good builds. It ran on bugs of akrogon itself with the seat models of that time.
- Prior chart issues/chart/pair-repair (2026-12-07) gave B its own repairs with no reader, because a replay of 20 pairs scored B 19/20. That replay scored each repair on its own tests, not on the case beside it.

## Source: operator 2026-12-23 message 2

> We need to do the testing for this as well. Look at what we did in the past 2 or 3 weeks when we improved the lifecycle for the first time. We were doing these live tests. I want them done in the same way with the metrics that make sense so we can compare the before and after as well.

## Source: operator 2026-12-23 message 3

> Is there any other better way to do this outside of the proposed solution in the seed? I still want it to be fast, cheap and elegant? Think about it, and tell the conultants. I'm open on anything.

## Source: operator 2026-12-23 messages 4 to 6

> Any insights so far? Any better approach?

> ok, are the tests showing Sonnet 5.6 to be the better reviewer?

> ok, this is very important

## Source: operator 2026-12-24 messages 7 and 8

> 1 - yes | 2 - yes

(1: set slot B's effort to high in `~/.akrogon/config.yaml` for all repos and tell the w-akrogon watcher. 2: delete the test box folders `homes` and `homes-stopped`, the login copies inside `frozen`, and the `akr-gw` container.)

> so there's no solution to capture as many mistakes as the watcher did without invoking the watcher?

## Source: operator 2026-12-24 messages 9 and 10

> yes, run the test.

> maybe use gpt 6.3 astra medium + sonnet 5.6 high after? The same way frelm was doing it. I want to manage the budget

## Source: operator 2026-12-24 messages 11 and 12

> New faults: the extra repairs may add their own, and nobody reviews the code after them. In earlier rounds, new faults were a third or more of what was left. <- this is huge, what can be done about that without stacking more checks?

> We can't be stacking 1/3 of new issues all the time.

## Source: operator 2026-12-24 message 13

> Yes, I would add that rule, 100%

(the rule: after Sonnet's review, repair only what loses work, gives a wrong result, leaks a secret, wastes money or leaves a run stuck. Write the rest down and leave it.)

## Source: operator 2026-12-24 message 14

> In fact, can you stop the testing now and get the verdict with what we already have? | btw, don't use any hardcoded model names in the skill name, models are replacable in Akrogon.

## Source: operator 2026-12-24 message 15

> what are we doing about fault finding ad infinitum? Plus, having the two of those is not really a win, is it? It just barely won. We need  a genious alternative from Fable 5.2 high (your consultant) and yourself. Maybe you can give me one that is even simpler, cheaper and faster?

## Source: operator 2026-12-24 messages 16 to 18

> what does that mean? Elid?

> elid, I don't understand what you found.

> can you look into the history in the past 2-3 weeks why we decided on the throwaway tests instead of one for everyone?

## Source: operator 2026-12-24 message 19

> I won't decide anything in one line. I'm not a part of the lifecycle process.

## Source: operator 2026-12-24 message 20

> don't focus on individual tests that were a part of the seeded issues file. We need to abstract this away to work optimally for every repo that consumes Akrogon

## Source: operator 2026-12-24 messages 21 and 22

> what makes this system better? elid and draw diagram too

> And who is resposible for making that one list? Keep in mind, the implementer model (slot A in lifecycle) is usually a week model that I use because it's cheap and it's a workhorse.

## Source: operator 2026-12-24 message 23

> wait, so that's yours and Fable's idea that's not working out?

## Source: operator 2026-12-24 message 24

> I need to be able to reach my goal. Can you spawn slot C pi agy neon xhigh and ask it to come up with a hypothesis?

## Source: operator 2026-12-24 messages 25 to 27

> Are all those issues that the watcher had found actually big issues according to your opinion? Where they a result of the faulty handoff files or what?

> Neon is actually working, but this is great to know. You think the frelm would actually work okay most of the time even if the watcher hadn't reported anything?

> That + the tests if any are made, right?

> elid me your proposal, how would that look like?

> ok, that's great, but how would that look like inside of every leaf? Who would know when the series of leaves (issue) has been done to test?

> Ok, I like this idea very much, the e2e functionality test. That would work with everything, right? even the non-interactive parts?

> this is actual e2e testing right? Look up online what agentic engineers are doing with it since October 2026 till today. Maybe you can learn something and implement and make it even more simple and elegant?

> I'm good with this option, but the e2e testing has to be cheap. It shouldn't be opening the browser unless it's really something from the actual user flow. If it's just a piece of code (look at how we're building frelm), there shouldn't be any ceremony on how to e2e test it in browser or something, am I right?

- 2026-12-24, reading: the operator takes the real run (last leaf of an issue uses the finished feature as its real user would) on the condition that it is cheap: through the same entrance the user uses, a browser only when the user flow is in a browser, no setup or ceremony for plain code.

> Yes, so actual real usage, whether it's the command deliverable, browser process, etc. It should use the best appropriate tool for the test that's also the fastest and the cheapest, but it must fit the real usage type, am I right? How would you say that?

> What did agy write?

> Its eems to be very slow

> Yes, but can you mesh your idea with Neon's somehow to combine both?

- 2026-12-24, reading: "Yes" answers the question whether to run the first test with Sonnet on the saved Frelm copies, without GPT.

> it wrote new lines into its file

> why not test it with astra 6.3 medium as well? Just so we can see the actual results, too?

- 2026-12-24, reading: the operator asks for the same repair check with the production model at medium effort. Started small, 6 sessions, because of "I want to manage the budget".

> Yes, that's perfect.

- 2026-12-24, reading: the operator takes the rule text "Use the finished feature once, the way its real user will, and check the result. Real use decides the tool. When several tools fit, take the fastest and cheapest."

> Why no gpt will be used?

> Yes, dont limit it, test it out with medium + real test end leaf and high + real test end leaf.

- 2026-12-24, reading: a paid GPT round for the real run is approved, with no credit limit, at two versions: slot B at medium plus the real run at the end, and slot B at high plus the real run at the end.

> How is it going?

> Make the test fair. Also, we should remove testing for weird edge csses like that overall? Challenge me on that but only if needed.

> How does it look so far?

> How is it going? Any improvements at all?

> What does this all mean? What is the result?

> Is it done?

> But how was the watcher able to find those crucial mistakes thst didnt csuse new mistakes after they were implemented? Those are the ines i want to find automatically in the lifecycle

- 2026-12-24, reading: the aim is the watcher's own finds, caught before merge. Offered: today's review and the attack review by another model side by side on the same head, one merged list, one repair of real harm only. Asked: a live run on the ten saved leaves, about 1,500 Codex credits.

> Run the test. I'm going to sleep. See if its better and not much more expensive and slower. If it works chart it and runk akrogon mext and run watch-issues to watch until it merges. The new attacker can be slot C in the lifexycle if its better model.

- 2026-12-24, reading: the live run is approved with its Codex cost. When it wins: chart, hand off, `akrogon next`, then `watch-issues` until the leaves merge. The attacker may be a seat of its own, slot C, with a model set in the config like the others.

> Yes, do it.

- 2026-12-24, reading: answers A's closing question "Do you want me to ship the attacker as slot C, including the handoff, `akrogon next`, watching it until it merges, and adding slot C to `~/.akrogon/config.yaml`?". The missed mark (11 new faults against a limit of 8.5) was named in that message.
