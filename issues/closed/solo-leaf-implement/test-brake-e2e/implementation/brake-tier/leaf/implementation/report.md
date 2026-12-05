# Implementation report: greet-shout

Base: `269c3487d4a5126df49cc8e4274bef41a677c362` (refresh: branch already up to date with `origin/main`, no move).
Committed head: `558fe31d6711424befea9bd01449133095dbcc9b`.

## Changed files

- `greet.sh`: optional leading `--shout` is shifted off, then the existing one-name check runs. With `--shout` the line goes through `tr '[:lower:]' '[:upper:]'`. Commit `558fe31`.
- `tests/e2e/greet.e2e.sh`: `--shout` step added at planning (commit `240543c`, `Test-Change` trailer). Not touched here.

## Proofs (all on 558fe31)

1. Criterion 1, `--shout Ann` prints `HELLO ANN`, exit 0: `akrogon run-check --name criteria -- sh tests/e2e/greet.e2e.sh` exit 0, `greet e2e: ok`. Log `implementation/check-criteria-1796487066791-3743093.log`. Red before the fix at planning: `implementation/check-criteria-red-1796487042285-3738892.log`. The step went red for the real missing behaviour, so no deliberate break was needed.
2. Criterion 2, plain greeting and no-name usage/exit 2: same run, existing assertions green.
3. Gap decision, `--shout` with no name gives usage and exit 2: `akrogon run-check --name shout-no-name -- sh -c 'sh greet.sh --shout; echo "exit=$?"'` printed `usage: greet.sh NAME` and `exit=2`. Log `implementation/check-shout-no-name-1796487066871-3743154.log`.
4. `akrogon verify` on 558fe31: setup 0, test 0, `verify leaf 558fe31...: green`.

## Docs

None affected.

## Limitations

None known. All commands ran in seconds.
