# Merged: other ways, notes 1

Provenance only. The leaning stated here is one position among the rest.

## Shared ground

- G1. The first reviewed head is the cheapest place to stop a fault: most are there already and the repair pass runs anyway [m0 W1] [e3]. [o2] goes one step earlier: the first bad decision, in the build.
- G2. More effort, more copies and more general wording on the same two models hit a ceiling, 8 of 17 [m0 W2] [e3] [o2].
- G3. For eight of the nine never-found faults a review named the right code with another trigger, so reaching the code is not the missing part [o2].

## Options

- O1. The first review is read by another model with the attack brief. B stays the repairer. Needs a `review` triple in slot b (`src/config.ts`, `src/seat.ts`) and a shorter `## check.review` [m0]. [e3] says the same without the build parts. Cost about 5 minutes, about 43,000 more output tokens than today's review, none against the after-merge read it replaces.
- O2. One paragraph in the shared `ponytail.md`, read by build, review and repair: ask what fact decides the outcome and what the code uses in its place, and try the case where they differ [o2]. No session, setting or phase. Estimate 0 to 2 minutes.
- O3. Run the review, or the look, while the full check runs [m0 B3, X3] [e3]. [o2] is against: the move needs a green receipt for that head, a fault found makes it stale, and filling a wait is no reason for a second reader.
- O4. The look after repairs. Kept until the live test decides [m0 D5] [e3]. Dropped if O2 wins [o2].

## Pitfalls

- The known list favours the helpers' model. Removed by a counter-list of the serious Fixes production's own review raised on these heads [m0 K3], and by checking serious Fixes outside both lists on the code [m0 K4] [o2].
- The helpers had a leaf-specific attack line and read a head already repaired once [m0]. Removed by the running replay, which has neither.
- The reader accepts the code's own definition as the deciding fact [o2]. Removed by nothing but the test.
- A replay shows finding and not landing [m0 P8] [o2]. Removed by a live arm.

## Not carried

- The review key in slot b as decided work [m0 B1]: it waits for the replay to show that the model and not the brief matters.
- Counting misses that were run and judged correct [o2]: a useful question, asked of the misses that remain after the winner is known.

## A's leaning

Let the tests choose. O2 first if it beats today's text, since it costs nothing and reaches the build too. O1 if O2 does not reach the never-found faults. O3 only after either, as a separate step.

## Tests

- P4 is running: claude-sonnet-5-6 with the attack brief and with today's text, gpt-6.3-astra high with the attack brief.
- P5 is added: O2's paragraph with today's review text on gpt-6.3-astra medium, ten heads, one run.

## Rebuttals 2026-12-23 (batch other-ways-rebuttal-1)

- The 8 of 17 is a limit of the texts that were run and not of the models, no set had the attack brief [r1] [w9 R1]. Taken: G2 is restated that way, and gpt-6.3-astra high with the attack brief decides it.
- Naming the code once in twelve sets does not show a reader usually reaches it [r1] [w9 R2]. Taken: the misses are traced now (never reached, reached and not tried, seen and misjudged).
- One run cannot decide, and "beats today's text" had no number [w9 R9, T1, T4]. Taken: two runs per arm and a mark.
- Cost came before quality in A's order [w9 R10]. Taken: quality decides first.
- O2 was written with the nine faults in view [r1] [w9 R5]. Taken: said beside its score, and the winner is run on other leaves.
- Key and counter-list are both biased, pool and check everything [r1] [w9 T5]. Taken.
- O2 in build and repair is unmeasured, and no first-review replay can drop the look [r1] [w9 R3, R6, R8]. Taken.
- A review beside the build's check does not make a receipt stale, only an edit does [r1] [w9 R7]. Taken: O3 stays a separate step.
- A review entry in slot b is needed whenever review and repair want different settings [w9 R11]. Taken as a fact for the build. Only a repeated advantage justifies it [r1].
- Cost of O1 counts against the lifecycle alone [w9 R13]. Taken: about 43,000 more output tokens per leaf.
