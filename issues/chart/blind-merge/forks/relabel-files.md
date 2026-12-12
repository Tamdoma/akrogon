# Relabel files and key

## Question

Q1. After every prompted consultant is collected (and A's own note is written), does the relabel script copy each return to a label file and keep the original letter-named file, or move it so no letter-named return is left beside its content?

Q2. Where does the label key live, who reads it and when, and where does attribution end up so it survives (`slots/` is git-ignored, `forks/` is committed)?

Q3. "Only one consultant returns" (D1 skip): counted per batch (each notes, rebuttal or check batch on its own) or once per fork, so a consultant dropped between notes and rebuttal does not leave the rebuttal named?

### Carries

- Seed decision, whole: forks/seed-decision.md `## Taken` (D1 to D4, Q1 to Q3, Not in scope).
- Signposts: forks/signposts.md `## Taken` (2a, 4a, 5a).
- Operator, 2026-12-12, whole session: "We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place."
- Map: slots/map-merged.md.

## Findings

Exchange 2026-12-12: notes slots/relabel-files-A.md, -B.md, -C.md, -D.md; merged slots/relabel-files-merged.md; rebuttals slots/relabel-files-rebuttal-B.md, -C.md, -D.md.

After rebuttal:
- Q1 move (A,C) vs copy (B,D). Copy side: a crash mid-move needs the key to repair, which means reading it before the decision (B,D); a rename does not make A's note read-only (D); originals keep the join while the folder exists (D). Move side: originals sit in the same ignored folder as the key, so they add no durability (C); move changes how often A meets a letter-named file, from every listing to never (C). B's staged `slots/<batch>/read/` folder is more structure than needed (D, C).
- Q2 key place: own folder `slots/keys/` so a `<batch>-*` glob never sweeps it in (B,C,D; A adopts).
- Q2 release and attribution: no release during the chart, local key only, records name batch and label (A, C moved here in rebuttal) vs per-decision release with attribution written into committed fork Findings and leaf designs (B,D). Against per-decision: a key opened mid-chart lets A match later notes to authors by position, since consultants keep context through a chart; attribution in Findings reaches consultants as related fork paths (C). Against local only: prune removes an ended chart folder 60 days after its end marker (`src/prune.ts`, B,D); fresh labels lose meaning without the local key (D). Repo fact (A, 2026-12-12): `skills/prune-issues/SKILL.md` asks the operator to run or waive `/mine-issues` before any cut, and mine-issues reads slot files locally.
- Q2 surface: shapes.md "who raised it" in `## Held disagreements` and "independent A/B attribution" in fork Findings change to batch and label (C,D).
- Q3 per batch, fewer than two consultant returns, applied as a text rule at collection, script relabels what it is given (A,B,C,D after rebuttal). A "no disagreement" reply counts as a return (B).
- Dropped: "mark an exchange exposed" when a signed return was seen (B). Ground: a new record with no reader; the brief line and the stated style limit cover it (C, A).

## Taken

Operator 2026-12-12, round 1, verbatim: "1a - but I still need to trace eventually in the logs or somewhere who actually wrote that so I can grade the consultants in the future. Doable? Ask consultants if needed | 2a | 3a |"

Final shape after two focused checks (slots/relabel-files-final-shape.md, -final-shape-2.md; checks slots/relabel-files-final-check-B.md, -C.md, -D.md and -final-check-2-B.md, -C.md, -D.md):

Q1 · 1a rename. After every prompted consultant of a batch is collected or dropped, the seat and transcript update has run, and A's own note is written, the relabel script writes the batch key, then renames each given return to a fresh random label file in the same folder. Labels are drawn independently of input order; the script prints the label paths sorted by label, never in input order, and gives every label file the same modification time, so neither list position nor file time matches report order. No output line, on success or error, puts a label beside a seat letter, address or original path; an error may name the failing input. No letter-named return is left. A failed run is reported to the operator; it is never rerun on a subset and never replaced by reading the originals. Reason: removes the leak instead of guarding it; a second run finds no inputs. Foreclosed: copying with originals kept (a rule would be the only guard, plus a refuse-on-rerun check).

Q2 · 2a the door never decodes a key. The key lives at `slots/keys/<batch>.b64`. The door never reads or decodes a key, in any chart or session; only a grading reader does (the operator, or mine-issues when the operator runs it). Records that must say who raised a point name the chart, batch and label (for example "leaf review 2, x3"); shapes.md "who raised it" and the fork Findings "A/B attribution" line change to that. Reason: consultants keep context through a chart and the door keeps its sense of style across charts, so any key read by the door leaks forward. Foreclosed: opening each key after its decision and writing names into committed records.

Trace for grading (operator's addition, made doable as follows):
- Input: A passes the script each return with the seat letter, the hc address its report came from, and the session path from the post-collection lookup or `unknown`. The script does not read `seats.yaml` or parse file names.
- Key content per label, base64-encoded so no search, diff or commit view shows a label beside a seat: seat letter, hc address, session path or `unknown`, original file name, and the time the key was written. Address and time join to the committed `seats.yaml` entry for recipe and model.
- The key is committed: one line `!/issues/chart/*/slots/keys/*.b64` in `src/record-allowlist.ts` `ALLOWLIST_PATTERNS` and the same line in this repo's committed `.gitignore` block, checked at the record boundary (a key path is tracked, a note path stays ignored). Notes stay ignored.
- Stated limits: this grades recorded contributors and configured models. A supplied consultant's model is not in `seats.yaml` (harness only); its session path identifies it only where that transcript still exists. A model switched inside a running terminal is not recorded. The configured model and an observed model are kept distinct; an unknown stays unknown.
- Registered repos get the line only when their `.gitignore` block is rewritten (`akrogon init` or `akrogon prune --apply`); until then their keys stay ignored. The handoff review names this per registered repo.
- Carried to forks/merged-notes.md: which other records are committed so grading works after local notes are gone, and how a batch skipped under Q3 (no key, letter-named file) records its sole contributor.

Q3 · 3a per batch. A runs the script only when a batch holds two or more consultant returns, A's own note not counted. A "no disagreement" reply counts as a return. One sentence at the collect step; the script relabels whatever it is given. Reason: counting per fork hides nothing, since A records every drop. Stated limit: after a mid-fork drop the survivor's rebuttal can point back to its earlier note.

No third check: the check-2 changes (output sorted by label and one file time, "the door never decodes", fewer input fields, error wording, `.b64` name) tighten the checked shape without a new mechanism or contract.

## Charting proofs

- Allowlist lines (pre-existing key part: git ignore semantics on the exported block). Command: in a fresh `git init` repo under the session scratchpad, `.gitignore` = `allowlistBlock()` from `src/record-allowlist.ts` (akrogon a14da4b4) with `!/issues/chart/*/slots/keys/*.b64` and `!/issues/chart/*/slots/merged/*.md` added after the forks line; files created at `issues/chart/c/slots/keys/f.b64`, `slots/merged/f.md`, `slots/f-merged.md`, `slots/map-B.md`, `slots/f-x7.md`, `slots/keys/f.yaml`, `forks/f.md`; `git status --porcelain --untracked-files=all` and `git check-ignore -v --no-index`. Identity: local user, no remote. Version: git 2.56.1. Date: 2026-12-12. Result: trackable `keys/f.b64`, `merged/f.md`, `forks/f.md`; ignored `f-merged.md`, `map-B.md`, `f-x7.md`, `keys/f.yaml`. Cleanup: scratch repo removed, confirmed. Limits: proves the two lines on git 2.56.1 with the exported block; does not prove adoption in other registered repos, which happens only when their block is rewritten by `akrogon init` or `akrogon prune --apply`.
- Key decode (pre-existing key part: the grading reader decodes with `base64 -d`). Command: a sample key YAML (label `x3`: seat, address, session `unknown`, file, written) encoded with `base64 -w0`, decoded with `base64 -d`, compared with `cmp` to the original, in the session scratchpad. Identity: local user. Version: GNU coreutils 9.12. Date: 2026-12-12. Result: round trip identical. Cleanup: scratch files removed, confirmed. Limits: proves the reader command on this host; the script's own output is the leaf's proof.
