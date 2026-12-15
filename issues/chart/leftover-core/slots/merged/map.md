# Merged map: leftover-core and fix-rounds-key

One consultant return, no relabelling: seat B, t6fp, session 2026-12-15T11-27-20-234Z_b767d6c8, 2026-12-15. A's note: slots/map-A.md. Tags [A], [B] are provenance only.

## Carried

#217
- M1 [A][B] The shared stop counts cores by session and asks one given folder. Both callers, the sweep and the ordinary core stop, get the fault and the fix there.
- M2 [A][B] Each matched core carries the XDG_RUNTIME_DIR from its own environ beside pid and start time; the folder argument goes away; hc stop runs once per distinct recorded folder inside the one shared deadline; every captured core must then have exited.
- M3 [B] A matched core without a readable folder stays in the check and fails loudly; it never sends the stop to the user's real runtime.
- M4 [B] The failure message says which folder each stop answer came from.
- M5 [A][B] Kept: dead-owner gate, exact session, pid reuse and thread checks, loud failure with the folder kept, retry.
- M6 [B] Stop folders never decide what is deleted: the fixture's own ledger and folder removal stay as they are.
- M7 [B] One lasting variant of the reachable case, with the core on the outer folder: putting the inner path back would pass every present case. No new file.
- M8 [A][B] Out: product code, hc starting a core on a read, the socket link akrogon needs, recreating the interruption.

#216
- M9 [A][B] Drop the key from the schema and on read beside the two retired keys, value ignored, so all 13 registered files and old init proposals load and unknown keys stay refused.
- M10 [B] The view outside a repo parses defaults, so filtering only the file would still print 3; removing the schema field covers it.
- M11 [A][B] Remove it from the init template, the setup guide and the config reference with its example.
- M12 [A][B] The leaf counter `state.fix_rounds`, its log, status and timing readers stay.
- M13 [B] Existing config expectations become absence checks; the refusal of 0 goes; no new case.
- M14 [A] This repo's own issues/config.yaml line cannot go in a leaf. It is a harmless dead line; today removing it yields the default, and after the release nothing reads it.

## Not carried

- [B] "Can two cores share a session?" as an open question: answered by the probe (own-folder.md, C); M2 handles more than one anyway.
- [A] A check on where an outer core's slice ledger lands: the ledger path is the fixture's, M6 keeps it, and a slice outside it is a different state than the report's.
- [B] "Remove the tracked example in use (issues/config.yaml:3)" as leaf work: a leaf may not touch issues/ (M14).

## A's leaning

Two single-leaf issues, no open fork. The own line in issues/config.yaml is removed by the door on main during this pass: the value has no effect now, so nothing waits for the release.

## Open questions

None.

## Rebuttal 2026-12-15 (batch map-rebuttal)

One return, seat B, t6fp, same session: no disagreement.
