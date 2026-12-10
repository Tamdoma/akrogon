# Intake: review-from-contract

## Scope

One change to the review instructions so a first review catches the kind of bug the slot A bench merged.

## Provenance

- Operator: 2026-12-10, two messages in the door (t57w)
- Operator: 2026-12-10, the systems request and "for each missing bug" answer that the two messages build on

## Source: operator 2026-12-10 message 1

ok, use the charting process (chart-issues skill) to do it. Consider those responses the first consultant answers, full autopilot mode from here.

## Source: operator 2026-12-10 message 2

For slot A, use Opus 5.5 high effort for implementation, or you can use manual mode and do it yourself if it's not a big change that requires multiple leaves.

## Source: operator 2026-12-10, the request

ok, so those bugs that weren't caught, is there a way to compensate for that by making the system more robust? The reason why I'm asking is that Ember 1.1 is a really fast model and it's very, very cheap. I was wondering if there was a way to tweak the reviewer phase surgically to make it catch those errors if possible.Or any other part of the process. For example, we need to analyze whether the handoff files are correct completely, and we need to find out at what point inside of the system we need to become a systems thinker to figure out where we can tweak it so that these errors don't pass into merges but with what we already have. Of course, you can consult with the consultants about this and think about it. We need elegant solutions from the systems perspective. So, look at the inputs, the outputs, look at the reinforcing and balancing loops, and see that the goals are set correct and targets. And look at where the mistakes are right now that are allowing these errors to pass.

## Source: operator 2026-12-10, the correction

Yes, for each missing bug, but also extrapolate it to a systems level. See what part of the system is making it pass without blaming the stupidity of the model itself. And that solution still needs to be very, very elegant.

## Agent findings

`slots/systems-brief.md`, `systems-A.md`, `systems-B.md`, `systems-C.md`, `systems-check-brief.md`, `systems-check-B.md` and `systems-check-C.md` are copies of the round the operator named as the first consultant answers. Bug codes: F7 slotless move refused, F10 capture folder against design decision 4, F11 loose `Ran N tests` match, F2 production code bent for a test fake.

## Source: operator 2026-12-10 message 3

Okay, based on the conclusions and consulting with the consultants, find a way to eliminate those types of reviews from a systemic level without overbloating the code and the pros. The solution needs to be elegant, but it needs to work. So keep working and testing objectively without any bias until you find the solution.

## Source: operator 2026-12-10 message 4

You need to consult with the consultants on which versions to run, not randomly v1, v2, v3, just by your own opinion.Maybe they have better ideas on what to test. Also, you must do research online from real experts on whether they have some insight on this.

## Source: operator 2026-12-10 message 5

Yeah, so the thing is We don't want to be using the system upgrade to increase the number of false positives. We need the best solution for our own case. I'm not against multiple reviewer agents, maybe even from the same vendor, but it has to be viable for the system we are running right now. We also need an elegant solution as well.

## Source: operator 2026-12-10 message 6

Also, I forgot to add, but you can spawn more consultant agents. You can spawn slot D, which is Pi Muse Wonderful 1.0, and also spawn Fable 5.2 High Effort as well to see what they think as well. This is very important, so I need these consultants as well.

## Source: operator 2026-12-10 message 7

But the idea isn't to bring the old tests so they can pass. The idea is to make the system work better by not overbloating it, but still keeping the spirit of the testing framework that we have. Do you understand what I mean? The goal is not to make the tests pass, the goal is to catch as many bugs as possible.

## Source: operator 2026-12-10 message 8

no, go with all ideas that seem viable. I'm also always for cutting bloat in the prose and code if it will bring demonstrably better results.
