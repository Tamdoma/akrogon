# Brief: drop-fitted-line

## What

Remove one sentence from `## check.review` in `skills/check-issue/SKILL.md`: "Whenever the diff edits an existing test's call, setup or assertion, read the base test and ask whether the contract removed that caller, or the code broke it and the test was rewritten to pass."

## Why

It was written from one known bug and caught that bug in none of 14 replayed reviews (`issues/chart/review-from-contract/slots/round5-E.md`, V2). The operator does not want rules fitted to one error.

## Done-criteria

1. The sentence is gone and no other line of the skill changes. Proof: reading the diff.
