# Brief: relabel-returns

## What

chart-issues gains one small script and the rules around it. After every consultant of an exchange batch is collected, slot A passes the returns, and its own note where it writes one, to `<skill-folder>/scripts/relabel.ts`. The script writes an encoded key and renames each file to a fresh random label before A opens any of them. A then records the batch in a merged file at `<chart>/slots/merged/<batch>.md`. The file tags points by label, states A's current leaning as one position among the rest, and gives every point A does not carry a named ground. Keys and merged files are committed through two allowlist lines so the operator can grade consultants later. Under autopilot a point a consultant defends in a rebuttal is dropped only on a verified ground, and a true tie with no test is decided by A with recorded dissent. The sibling leaf tie-test consumes this leaf's batch and label vocabulary, its verified-ground rule, its tie boundary and no-test route in `assets/autopilot.md`, and its autopilot state in `## Held disagreements`.

## Why

Tamdoma/akrogon#204: slot A weighs consultant ideas knowing who wrote them, and the swapped-label test showed picks on close calls moving with the labels. The operator also needs a durable trace of who wrote what, to grade consultants later.

## Done-criteria

1. `bun <skill-folder>/scripts/relabel.ts <slots-folder> <batch> <path> <seat> <address> <session>...` takes one group of four arguments per file, `<session>` being a transcript path or `unknown`, and relabels whatever it is given, with no minimum count. It writes `<slots-folder>/keys/<batch>.b64` first. Then it renames each file to `<batch>-<label>.md` in the same folder, where `<label>` is a random lowercase letter followed by a digit, unique in the batch and drawn independently of input order. It prints the label paths sorted by label and gives every label file the same modification time. No input file is left under its original name. Decoding the key with `base64 -d` gives YAML keyed by label, each entry holding `seat`, `address`, `session`, `file` (original file name) and `written` (UTC ISO time). Door's criterion, from relabel-files Taken Q1 and Q2.
2. No line the script prints, on success or on error, puts a label beside a seat letter, an address or an original path. Door's criterion, from relabel-files Taken Q1.
3. The script refuses, exits non-zero, names the failing input, and writes, renames and deletes nothing in each of these cases:
   - the argument count after `<batch>` is not a multiple of four;
   - more than 260 files are given (the label space);
   - an input path does not exist or is not a file;
   - the same path is given twice;
   - `keys/<batch>.b64` already exists.

   A rename that fails after the key is written exits non-zero and prints the key path and the failing input, with the key kept. Door's criterion: a failed run must not leave a silent half-relabelled batch or destroy an earlier key, because it is never rerun on a subset and the originals are never read (relabel-files Taken Q1).
4. `allowlistBlock()` in `src/record-allowlist.ts` and this repo's committed `.gitignore` block both hold `!/issues/chart/*/slots/keys/*.b64` and `!/issues/chart/*/slots/merged/*.md`. Under that block a key and a merged file are trackable, while a letter-named return, a label file and an old `slots/*-merged.md` stay ignored. Door's criterion, from relabel-files Taken Q2 and merged-notes Taken Q3.
5. chart-issues `assets/questions.md` `## Blind peer exchange` states the relabel step once, at the collect step. It covers these points:
   - It runs for every batch the door merges with two or more consultant returns (A's own note not counted, a "no disagreement" reply counted).
   - It runs after the seat and transcript update and after A's own note is written, and before any return is opened.
   - A's own note is passed with A's letter, address and session where A writes one.
   - A lookup that printed `-` is passed as `unknown`.
   - The script is called by its skill-folder path.
   - Batch names are unique in the chart: `map`, `signposts-research`, `<fork>-notes-<n>`, `<fork>-rebuttal-<n>` (answering notes batch `<n>`), `<fork>-final-check-<n>`, `leaf-review-<n>`.
   - A failed run is reported, and A reads no file of that batch, renamed or not. Under autopilot the chart waits with one `akrogon notice --attention`.
   - The door never reads or decodes a key.
   - Every peer brief, the leaf-review brief included, and A's own note carry one line: the body names no seat letter, model or harness of its writer.

   `## Research`'s "merges with attribution" says the same merge by label. The reviewing seat reads this against relabel-files and reach Taken. Door's criterion.
6. chart-issues states the merged file per merged-notes Taken Q1 to Q3 and seed Q1:
   - label tags as provenance only;
   - A's current leaning per question, stated as one position;
   - a not-carried list with one named ground per point (seed D2, A's own points included);
   - the path `slots/merged/<batch>.md`.

   Every rebuttal brief asks to challenge every position, A's leaning included. A rebuttal batch writes no merged file of its own: its key is `keys/<fork>-rebuttal-<n>.b64`, and its outcomes go in a dated section appended to `<fork>-notes-<n>`'s merged file, naming the rebuttal batch and its labels. A skipped batch (one consultant return) records the seat letter, address, session or `unknown`, and time in that file's header, or in its dated section for a rebuttal. Records that name who raised a point (shapes.md `## Held disagreements`, the fork `## Findings` attribution line) name the chart, batch and label, or the seat letter for a skipped batch. Leaf review writes one line per finding with its outcome in its merged file. The skill says keys and merged files are committed where the repo's allowlist block holds the two lines, which `akrogon init` or `akrogon prune --apply` writes. shapes.md `## Chart records` gives the grading reading in a few lines: decode with `base64 -d`, join to `seats.yaml` by session path when known, use address and time only when they pick out one entry, and otherwise leave attribution unknown. It also says the configured model is not an observed one, and a supplied consultant's model is not recorded. The reviewing seat reads this against merged-notes Taken, relabel-files Taken and seed Q1. Door's criterion.
7. chart-issues `assets/autopilot.md` states the verified-ground rule of autopilot-drops Taken Q1 for a defended point. A point that can stand beside the pick and has no verified ground against it stays. A point that cannot stand beside the pick and has no verified ground against it is a true tie. A decides it by the standing values (autopilot-drops Taken Q2, operator 2a): `## Taken` says it was a tie, what was checked and the value that decided, and the pass-end line names it, with no wait. A drop or a tie decided this way is standing dissent in `## Taken` and in each affected leaf's `## Held disagreements`. shapes.md `## Held disagreements` gains the state "dropped or decided by A under autopilot on <date>, with A's ground". The reviewing seat reads this against autopilot-drops Taken Q1 and Q2 and seed D3. Door's criterion.
8. The charting docs describe the merge with label tags as provenance (the labels of the notes that raised each point), not as who agreed. This covers `docs/guide/04-a-charting-session.md` step 2, the picture's alt text there, and its description of `slots/`. It also covers `docs/pictures/consultants.svg` desc and the Merge step's text, and the chart folder row in `docs/reference/files.md` (keys and merged files committed). The note-writing boxes keep their seat letters, because seats still write the notes. Door's criterion: docs describe the current state.
