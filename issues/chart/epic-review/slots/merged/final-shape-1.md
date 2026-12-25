# Merged: final-shape-1

Points both or one of the peers raised on the final shape, with the door's outcome after reading the code.

- The entry must clear the batch and write its end [t1], and must not save an applied batch first, else a crash lands past harden or leaves nobody working [t5]: taken, one save, then the existing `exited` follow-up.
- The land run has a fourth exit, `gate` [t1]: taken.
- `dirty` after harden: force the reset [t1] against never overwrite files of unknown origin [t5]: t5's taken, today's exit stays.
- Leaving `harden` with half of D's work through `failed` and recovery [t1]: taken, `harden` leads only to `merge`.
- A conflict that drops D's commits may never be tried again, because `mergePass` returns [t5]: taken as a requirement.
- Time limit: `RuntimeMaxSec` on the scope [t1] against a deadline kept in state and a listener tick [t5]: t1's taken. Tested here, systemd 263 ends a scope at its limit. t5's case of a setup that fails before the terminal exists is covered by dropping D on a failed setup.
- Ending the terminal does not end check runs [t1, t5]: taken, `stopLeafWork` before the reset. It also stops the leaf's slice. t1 warned about the land run in it, none exists during harden.
- A separate checkout [t5] against the leaf's own worktree [t1]: t1's taken. `verify` and `run-check` find their leaf by the recorded worktree, and the worktree was clean at entry, so untracked files there are D's.
- No restart of D [t1]: taken for a loss, an error and a failed start. Three silent turns stay, because that session still knows its work.
- Found by the door: after a repair by B on top of D's commits they may not be taken off any more, else B's repair is lost with them.
