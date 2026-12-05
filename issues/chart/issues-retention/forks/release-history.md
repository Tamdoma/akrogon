# Release history without issues (2a)

## Question

How does the framework release stop carrying `issues/` history into client repos? (Operator: ".gitignore or something else?")

### Carries

Signposts 2a, 3b (forks/signposts.md). Map: slots/map-merged.md K1; rebuttals slots/map-rebuttal-{B,C,D}.md.

## Findings

- `.gitignore` cannot: the release tree already drops `issues` (FW `.claude/skills/admin-factory-update/scripts/release-build.ts` `RELEASE_DROPS`); the leak is the main parent (`release-build.ts:113-114`) and the client's wildcard fetch (`run-factory-update.ts:924`, website refspec `+refs/heads/*:refs/remotes/tamdomasource/*`, 9 framework branches incl. main, pack 699 MiB). Website HEAD contains neither framework main nor release (A, `git merge-base --is-ancestor`, 2026-12-05). (A,B,C,D)
- `runReleaseRunner` runs the incoming release's updater before reading the installed marker (`run-factory-update.ts:796-860,950,953`) (C); the old runner fetches with the wildcard first at `:924` (D).
- Charting proof 2026-12-05: `git fetch --no-tags --depth=1` with refspec `+refs/heads/release:refs/remotes/tamdomasource/release` against `https://github.com/Tamdoma/tamdoma-framework.git`, operator's local git credential, git 2.56.1: exit 0, only `refs/remotes/tamdomasource/release` created, tip 2892fee3. Cleanup: scratch dir removed. Limits: proves the narrow refspec is accepted and fetches one ref; does not prove chain size after rebuild or updater behaviour.

## Taken

A's pick (Semi-autopilot), 2026-12-05: new release commits take only the previous release as parent, main SHA kept in the message; at the rewrite moment the existing chain is rebuilt from its own release trees with release-only parents, keeping first-parent shipped-file comparisons; the client updater narrows the fetch, the first fetch and unshallow to `release`, rewrites an existing wildcard refspec and prunes other `tamdomasource/*` refs; the rebuilt tip ships an old-to-new SHA map so `RELEASE_GENESIS` and `.claude/installed-release` migrate in one update without treating client edits as factory originals; no legacy chain is kept on origin (C). Proof: a fresh client, an old marked client with local edits and a markerless client each update twice from a rebuilt chain, the old client's first wildcard fetch included (D), and none ends holding main.

Reason: removes both leak paths; `.gitignore` reaches neither. Rejected: narrow fetch only (release alone reaches 636 of website's 713M, B); orphan snapshot or tarball (breaks provenance and `CANONICAL_FETCH_URL`, B,C,D); legacy ref on origin (keeps about 500 MiB reachable, C). Dissent: B kept the old chain under another ref until clients cut over; D wanted a retirement owner on such a ref; both answered by no legacy ref.

Off route: the website's own `main` holds framework history to 2026-09-22, about 125 MiB, pushed (B); client-owned history needs its owner's decision (D).

Correction 2026-12-05 (A, from final checks B7, C2, D F5): (a) the mapped marker SHA is used only for reading trees; the post-abort comparison keeps the raw on-disk marker (`run-factory-update.ts:1048-1058`), and `loadReleaseTrees` (`:260-280`, used by `default-browser-policy.ts:415`) applies the map. (b) Other `tamdomasource/*` refs are deleted with `git update-ref -d` (fetch `--prune` does not touch refs outside the narrowed refspec), and after the first narrowing the updater runs `git gc --prune=now` once, so a client whose old runner already fetched main ends holding no main-only object. (c) A client whose updater predates the release-runner handover (`:802`) cannot migrate itself: N6 records each client's updater generation and such clients get an operator cutover step.

Correction 2026-12-05 #2 (A, from leaf reviews B F1-F4, C, D F6-F8): (a) rebuilt historical release trees stay byte-identical; the old-to-new map is a file on main under `.claude/skills/admin-factory-update/scripts/` (the only folder `runReleaseRunner` extracts, `run-factory-update.ts:29,797`), committed at the rewrite step, so every later release carries it (B,C,D). (b) A root release built with no previous release has no parent (C). (c) The updater cleans only framework-owned refs: it sets `tagOpt --no-tags`, rewrites the refspec, deletes other `tamdomasource/*` refs with `update-ref --no-deref -d`, fetches, and expires the `tamdomasource/*` reflogs, only after the update commit that writes the new marker; it runs no forced `gc --prune=now`, so client-owned unreachable work keeps Git's default prune window (B,C,D). The proof is that no ref or reflog reaches a known main-only blob. (d) An old client with local edits first refuses as today, keeping marker and edit, then migrates after the existing operator resolution (D).
