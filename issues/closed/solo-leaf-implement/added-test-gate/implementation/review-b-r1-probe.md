# B-F4 reproduction

Run in the leaf worktree after configured setup. The temporary Git repository is removed on success and failure.

```sh
akrogon run-check --name review-b-r1-ledger-whitespace -- bun -e '
import { fixture, leaf, cli, type Fixture } from "./tests/helpers.ts";
import { command, type Result } from "./src/shell.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
const f: Fixture = await fixture();
try {
  mkdirSync(resolve(f.root, "cuts"));
  writeFileSync(resolve(f.root, "cuts/ledger.md"), "x.test.ts\n");
  writeFileSync(resolve(f.root, "x.test.ts"), "old\n");
  await command(["git", "add", "cuts", "x.test.ts"], f.root);
  await command(["git", "commit", "-m", "approved ledger and test"], f.root);
  await command(["git", "push", "origin", "HEAD:main"], f.root);
  const wt: string = resolve(f.home, "wt-ledger-newline");
  await command(["git", "worktree", "add", "-b", "ledger-newline", wt], f.root);
  leaf(f, "ledger-newline", "plan.synthesis", { worktree: wt });
  await command(["git", "rm", "x.test.ts"], wt);
  writeFileSync(resolve(wt, "cuts/ledger.md"), "x.test.ts\n\n");
  await command(["git", "add", "-A"], wt);
  await command(["git", "commit", "-m", "cut with reformatted ledger", "-m", "Test-Change: *.test.ts ledger:cuts/ledger.md approved cuts"], wt);
  const diff: string = await command(["git", "diff", "--name-status", "origin/main...HEAD"], wt);
  console.log(JSON.stringify({ diff }));
  assert.ok(diff.includes("M\tcuts/ledger.md"));
  const result: Result = await cli(f, ["phase", "ledger-newline", "implement", "--slot", "A"]);
  console.log(JSON.stringify({ case: "changed ledger with an appended blank line", ...result }));
  assert.notEqual(result.code, 0, "criterion 3: a changed ledger must refuse the move");
} finally { f.clean(); }
'
```

