# Design: greet-shout

## Leaf architecture

Owned: `greet.sh`. `--shout` comes before the name when present. The small CLI check `tests/e2e/greet.e2e.sh` runs the real script, is the repo's `test` check, and is the proof of the unchanged-behavior criterion.
