# Intake: harden-setup-drop

## Scope

A passing error on a later pass leaves a working slot D and its commits in place; the drop for a failed worktree setup applies to setup failing.

## Provenance

- GitHub: Tamdoma/akrogon#229
- Operator: 2026-12-24 message 1 in the door

## Source: Tamdoma/akrogon#229

# Any error on a later pass while slot D is working drops D and resets its commits (suspected: the setup-failure catch covers all of allocate)

Source: Tamdoma/akrogon#229
URL: https://github.com/Tamdoma/akrogon/issues/229

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

In the merged `harden` code at `cf1a567c`, any `Error` thrown by `allocate` while a leaf is in `harden` drops slot D, restores the branch to the entry head and records `seat D worktree setup failed: <message>`. The catch applies on every dispatch pass of the visit, including passes after D has started. Found by reading the code, not reproduced.

## Location

`src/next.ts`, `dispatchLeaf`, the `try { allocated = await allocate(...) } catch` block (about lines 1505-1519). `allocate` starts at about line 791 and calls hc through `leafSeats` before any setup.

## Reproduction

Not reproduced. Reading: a leaf is in `harden` with a live D seat, and a later pass gets one passing hc or git error inside `allocate`.

## Expected behavior

A passing error on a later pass leaves a working D and its commits in place. The drop for a failed worktree setup applies to setup failing.

## Urgency

D's work is lost and the leaf merges without hardening. No unreviewed code lands. No workaround noted. Slot D was not yet configured in the state-home config when this was found.

## Suspected cause

Suspected: the catch meant for worktree setup failure wraps the whole of `allocate`, and nothing limits it to the pass that starts D.
View: agent, and the slot C review of leaf harden-phase, which listed it as a Nit (N2), "Read, not probed". Slot B's repair did not work on it.
Files read: `src/next.ts` at `cf1a567c`, leaf `harden-phase` `review-C.md` and `review-B.md`.
Not inspected: which errors hc can actually raise there in normal operation. A probe that makes one `leafSeats` call fail during a D visit would confirm or disprove this.
Related reports: none found. Searched Tamdoma/akrogon, all states, own reports since 2026-12-22 (limit 30) and "harden seat dropped" (limit 8).

## Source: operator 2026-12-24 message 1

4 issues pulled. Full autopilot mode. Slot b consultant: pi gpt 6.3 astra high effort.

## Agent findings

- No counting seed decision: the seed scan at open printed none.
