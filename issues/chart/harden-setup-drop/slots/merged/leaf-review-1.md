# Leaf review 1

Return: slots/leaf-review-1-B.md, seat B in a fresh context, address t108t, 2026-12-24.

- B-F1, the first dispatch after the merge turn prints the error but exits 0: fixed. Reproduced (`direct/entry-read-3-trial.log`). Criterion 3 covers both ways into the start, and the design says the exit code of a follow-up dispatch stays.
- B-F2, a second dispatch in the same command can start D: fixed. Reproduced (`direct/chain-read-2-trial.log`). D starting sooner is no harm, so criterion 3 allows any later dispatch and asks for one prompt. No dependency on one-visit-per-leaf.
- B-F3, wrong callers named, and `akrogon seat` printed the setup failure twice: fixed. The own error class is thrown only in `harden`, the design names `seatCommand` and `broadcastPass`, criterion 5 covers `akrogon seat` (`direct/seat-setup-0-trial.log`, one record as on the base).
