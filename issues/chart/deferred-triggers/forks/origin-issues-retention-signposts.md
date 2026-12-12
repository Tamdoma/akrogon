Verbatim copy made 2026-12-12 by the deferred-triggers sweep; the original is issues/chart/issues-retention/forks/signposts.md.

# Signposts: issues-retention

Original, held in this chart. Angles from B, C, D in slots/signposts-angles-{B,C,D}.md.

## Question

1. Bulky files: a) never committed again, deleted at close (rec) b) keep committing, rely on the periodic cut.
2. Framework release leak into client repos: a) fix in this session (rec) b) separate chart later.
3. Git history rewrite: a) never b) once, after the sources are stopped, at a quiet moment you pick (rec) c) every periodic run.
4. Periodic cut of text records: a) delete after the window, except records still pointed at by open work (rec) b) delete whole folders after the window c) keep text forever.
5. Window: a) 30 days b) 60 days (rec) c) 90 days.
6. Repos: a) opt-in per repo, akrogon and framework first (rec) b) every registered repo.
7. ~/.akrogon leftovers (scratch dirs, stale worktrees): a) include in this session (rec) b) out of scope.

## Taken

Operator, 2026-12-05, verbatim:

"broadcast the akrogon fix you did to discord | 1a | 2a - How would you do that? Through .gitignore or something else? | 3b | 4a - Figure out a good time limit and how we will keep it from growing and how we will reduce this thing without some arbitrary deterministic time limits. | 5b | 6a | 7a - And we need a good, elegant solution to keep it from being polluted, while also keeping the important things that's easy for agents to go back to for some period of time, let's say two months. But definitely, we can't keep it growing like that, and we can't keep it as big. |"

Account (A): the session puts stopping growth at the source first (1a, 2a), then one history rewrite at an operator-chosen quiet moment (3b), then a periodic cut, opt-in per repo, starting with akrogon and framework (6a), that also cleans `~/.akrogon` leftovers (7a). What agents need to look back on stays readable for about two months (5b, 7a). What gets kept or dropped is decided by what each item is and whether open work still needs it, not by age alone (4a's note). It gives up: repeated rewrites, keeping bulky evidence anywhere in Git, and a blanket run over all 15 registered repos.

## Needs

- N1 force-push approval per repo for the one rewrite (only with 3b): taken 2026-12-05, operator "n1a": yes, once a throwaway-copy rehearsal passes and P1 is done (the backup condition fell with N4)
- N2 branch protection or rulesets on main and release of Tamdoma/akrogon and Tamdoma/tamdoma-framework lifted and restored by an admin: taken 2026-12-05, operator "n2a": the operator lifts and restores it in GitHub settings
- N3 git-filter-repo installed (system package; only with 3b): taken 2026-12-05, operator "n3 - you install it. It needs to be a default for other colleagues that and akrogon users who are using akrogon": installed with `uv tool install git-filter-repo` (2.47.0, `git filter-repo --version` a40bce548d2c); added to the install prerequisites in `docs/guide/01-install.md` and `docs/pictures/machine-check.svg`
- N4 backup location for pre-rewrite mirror bundles: taken 2026-12-05, operator "no full history backup, we're starting from scratch": no bundle; the rewrite keeps no copy of the old history
- N5 quiet moment chosen: dispatch paused, open leaves and branches finished or dropped: taken 2026-12-05, operator "n5b": A picks it when `akrogon status` shows nothing live, pauses dispatch, tells the operator in chat before starting and resumes after
- N6 list of other clones, machines, CI and client repos that must re-clone or cut over: taken 2026-12-05, operator "they exist inside of the ~/Work/personal/ and ~/Work/netreachconsulting/ and ~/Work/mdconsultingny/ folders". The last two paths do not exist; the folders are `~/Work/personal/Net Reach Consulting/` and `~/Work/personal/MDConsultingNY/`. A's scan of `~/Work` (depth 4, remotes naming Tamdoma/akrogon or tamdoma-framework) found no other akrogon clone and 27 framework copies besides `infra/tamdoma/framework`:
  - Full framework clones (origin is tamdoma-framework; re-clone or delete, never push): `personal/MDConsultingNY/OMNY Vein and Cardiovascular`, `personal/MDConsultingNY/Beyond Podiatry`, `personal/MDConsultingNY/Lucido Real Estate`, `personal/Net Reach Consulting/Yale Pest 2`, `mutual/Arimed`, `mutual/United Comfort Group/Bullseye Home Services`, `infra/framework-liveness-repair`, `infra/tamdoma/training`, `infra/akrogon-repos/framework`
  - Client repos (`tamdomasource` remote; cut over per P4): `personal/Igor Zujic`, `personal/Stopsol`, `personal/MDConsultingNY/` New Beauty Company Aesthetics Academy, Dr. V Wellness, Ethos Aesthetics + Wellness, mdcny-website, formspark-proof; `personal/Net Reach Consulting/` Above N Beyond Office Cleaning, All American Carpet Cleaning, Buffalo Exterminators Landing Pages, Buffalo Exterminators, Dnd Energy, Premier Asphalt Services Real, Yale Pest, D & R Maintenance & Office Cleaning; `mutual/United Comfort Group/` Comfort First Heating & Cooling, Robert B Payne; `infra/tamdoma/website`
  - `mutual/` and `infra/` were not named by the operator; other machines and CI are unknown
- N7 permission to permanently delete local-only files (ignored logs, nested scratch repos, ~/.akrogon scratch): taken 2026-12-05, operator "n7 delete scratch folder": A deleted all 41 `~/.akrogon/scratch-*` folders (19 GB) at 13:53Z after finding no process cwd or open file inside; all were scratch copies from framework lean-tests leaves (deploy, hook-guard, satellite-content, satellite-plan, site-build test audits), and their `node_modules` symlinks were removed without following, the linked worktrees checked intact
- N8 /mine-issues run before the first cut, or skipped: taken 2026-12-05, operator "n8b": skipped
