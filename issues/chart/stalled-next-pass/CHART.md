# Chart: stalled-next-pass

## Destination

A seat gets its next prompt promptly after a phase change: one `akrogon next` sweep dispatches each leaf at most once, however many merged leaves lead to it, and lists `issues/closed` once per dependency check, so the pass holds the global lock for a short time.

Route: lifecycle
Checked: 2026-12-24T17:02Z akrogon@cf1a567cf2d559de870903f860c4842e9437a4df

## Forks taken

- [signposts](forks/signposts.md): A's picks Q1 a, Q2 a, Q3 a, Q4 a (full autopilot)
- [one-visit](forks/one-visit.md): A's picks Q1 O1, Q2 O1, Q3 O1, Q4 O1, one leaf

## Open forks

- none

## Fog

- none

## Off route

- Splitting or shortening the global lock, and the listener's queue: neither causes the repeat, and the lock wait is made of the passes this chart shortens.
- `ownerKeeps`, `activeCount` and `completeOwner`'s own inventory read: one read per leaf, not per path. The report measured about 10 of 391 s for `ownerKeeps`.

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-24T16:43:49Z t108j /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/399b48fc-de44-482a-83dd-5b1b9dfa8b93.jsonl: on full autopilot; handed stalled-next-pass (Tamdoma/akrogon#228), harden-setup-drop (Tamdoma/akrogon#229), repair-by-substance (Tamdoma/akrogon#230, Tamdoma/akrogon#231); consultants B (door-created, pi openai/gpt-6.3-astra high)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-24 message 1`
- signposts: A (original in issues/chart/stalled-next-pass/forks/signposts.md)
- route: lifecycle
- handed off: one-visit-per-leaf
- usage: [USAGE.md](USAGE.md)

## Left open

- none

Handed off 2026-12-24
