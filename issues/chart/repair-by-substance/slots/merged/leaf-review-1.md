# leaf-review-1, settled 2026-12-24

- F1 fixed: criterion 6 and the design now ask for a launched retry, shown by the launch log, and the test lands that attempt. Shown by a break that saves the retry and does not launch it: red.
- F2 fixed: the later red landing uses a batch the command builds from the repair commit. Shown by a break of `restackedHarden`: red at that landing, after `b-fix` exists.
- F3 fixed: the design says that the restoring commit still meets the installed rule, with all three parts of each keep reason in trailers Git reads. The shipped text does not ask for it.

A's own second read after the changes: links, paths and commands in the draft opened again, no new finding.
