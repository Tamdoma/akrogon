Verbatim copy made 2026-12-12 by the deferred-triggers sweep; the original is issues/chart/issues-retention/forks/one-rewrite.md.

# The one history rewrite (3b)

## Question

Which paths and refs does the one rewrite cover, in what order, and what proves it worked?

### Carries

Signposts 3b; needs N1-N8. Map K5; rebuttals B items 2, D3; D difference 2.

## Findings

See map-merged K5 and rebuttals. Framework was trimmed once on 2026-04-20 and regrew to 1.1G (C). `release-branch.yml` re-anchors main on push (C). `akrogon sync` replays local commits (`src/sync.ts:119-123,166`), so a stale checkout can push old history back (B). Removing a path cannot remove a blob also reachable under another path (D).

## Taken

A's pick (Semi-autopilot), 2026-12-05: per repo, framework first, at the operator's quiet moment (N5), after the growth stop, release fix and first cut have landed: remove all of `issues/` from every retained ref's history with `git filter-repo`, then one baseline commit holding the kept records; rebuild `release` per release-history; give every advertised and local ref an explicit keep, rewrite or delete disposition; rehearse in a disposable mirror first; keep an offline bundle (N4) and prove it restores into an empty clone; disable `release-branch.yml` during; copy untracked ledgers into the fresh checkout; reset every checkout and worktree before dispatch resumes; redeploy akrogon right after. Proof: a fresh full clone's pack size, and known bulk blob IDs absent from all retained refs (D). GitHub `refs/pull/*` keep old objects on the server until GitHub GC: accepted, optional support request.

Reason: one path rule, no rename misses (B; C yields). This is an operator-run step with a door-written runbook, not a leaf: it touches `issues/` and rewrites published history.

Correction 2026-12-05 (A, from final checks B4, C1, D F2, D F3): the main checkout is reset in place (`git reset --hard` to the rewritten tip keeps ignored files: local-only text, ledgers, `sources/`) instead of a fresh checkout, so nothing local is copied. `verify-runs.jsonl` rows recorded before the rewrite name commits that no longer exist and make `isAncestor` throw (`src/verify.ts:342`, `src/batch.ts:64-68`): they move to an archive file beside the ledger and a fresh verify baseline runs before dispatch resumes.

Correction #3, 2026-12-05 (operator needs answers N1, N2, N4, N5): no offline bundle and no restore proof (N4: no backup); the operator lifts and restores branch protection (N2a); A picks the quiet moment and announces it (N5b); the force-push needs a passing throwaway-copy rehearsal and P1 done (N1a). The 27 framework copies to re-clone or cut over are listed under N6 in signposts.md.
