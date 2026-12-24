# Does the attacker ship as slot C?

## Question

Q1. The side-by-side attacker met five of the six marks set before its run and missed the sixth. Does it ship?
Research: `run`, `forks/live-test.md` `### Result of the fifth live run`, 2026-12-24: faults worth a repair 37 and 36 today against 24, the watcher's known faults 21 and 19 against 10, minutes level at the median, Codex credits 20% up. New faults from repairs 6 and 7 against 11, limit 8.5. It turned "does it work" into a choice between two numbers the operator cares about.
- a. Ship it. Cost: of the faults left, 11 of 29 come from the repairs, against 13 of 83 today. About 1 new fault for every 5 fixed, as today (0.21 against 0.17 and 0.19).
- b. Do not ship, keep slot B at high effort alone. Cost: about 12 more faults worth a repair over ten such leaves, and the watcher's later review keeps its job.

### Carries

- `forks/seed-decision.md`: faults are caught before merge, quality first, 2 to 5 minutes more are fine.
- Operator 2026-12-24: "Run the test. ... If it works chart it ... The new attacker can be slot C in the lifexycle if its better model." This lifts signpost Q2a's "no new seat" for this seat.
- Operator 2026-12-24 on new faults from repairs: "this is huge", "We can't be stacking 1/3 of new issues all the time."

## Findings

- A told the operator before the run that it is charted for handoff only when every mark is met. The missed mark stands for the operator's own worry, so A does not pick a.
- A leans to a: the new faults are already inside the 24, and the rate per repair is today's.
- One run of the new version, one grader per leaf. The leaf also lets B judge the attacker's findings during the repair, where the measured version did it at the end of the review.
- The attacker's own use is about $1.26 per leaf at list price (0.61 to 1.99), 2.0 to 8.7 minutes, inside the review's time.
- The consultants have not checked this. Their one leaf review comes after the yes.

## Taken

Operator, 2026-12-24: "Yes, do it." to A's question whether to ship the attacker as slot C, including the handoff, `akrogon next`, watching until it merges, and adding slot C to `~/.akrogon/config.yaml`. The missed mark was named in the same message. That is option a. Rejected b: about 12 more faults worth a repair would land over ten such leaves.
