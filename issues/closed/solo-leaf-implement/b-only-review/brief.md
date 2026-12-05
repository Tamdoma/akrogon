# Brief: b-only-review

## What

In a repo whose effective `implement` setting is `inline`, a non-direct leaf's initial `check.review` dispatches and waits on slot B only, as direct leaves already do; slot A gets no review prompt and the review result is B's verdict alone. And during `check.review` and `check.repair`, a slot B terminal that hc reports in `error` (for example a provider content block that refuses every turn) is ended and started fresh with the same phase prompt, once per phase visit; a second error in the same visit stops the leaf with a reason naming the error, and the pass prints a notice.

## Why

A's own review cost 18 to 20% of A's tokens and about 4 minutes per leaf, finished after B on 10 of 10 trial leaves, and was the sole Fix verdict on 1 of 30 (forks/lifecycle-speed.md, Q8 taken). In the trial a codex B was blocked by its provider's cybersecurity filter and refused every later turn; nothing noticed for about an hour until the door restarted B, after which a fresh B finished the review in a minute (forks/trial.md, run 3 anomalies).

## Done-criteria

1. In an `inline` repo, a non-direct leaf entering `check.review` at round 0 prompts B only, and the move to `merge` or `check.repair` follows B's verdict alone; `akrogon status` shows the leaf waiting on B only.
2. In a `subagents` repo, `check.review` at round 0 still prompts and waits on A and B as today; direct leaves keep their B-only review.
3. When B's terminal is in hc `error` during `check.review` or `check.repair`, the next pass ends it and starts a new B with the same phase prompt, without charging a lost seat; a second `error` in the same phase visit moves the leaf to `failed` with a reason naming B's error and prints an attention notice.
