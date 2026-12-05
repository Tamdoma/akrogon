# Review B reproduction commands

Run from the reviewed leaf worktree after its configured setup. Each command creates and cleans its own temporary Git repository.

## F1

```sh
akrogon run-check --name review-b-ledger-alias -- bun -e '
import { fixture, leaf, cli, verified, type Fixture } from "./tests/helpers.ts";
import { command, run, type Result } from "./src/shell.ts";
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
  const wt: string = resolve(f.home, "wt-ledger-alias");
  await command(["git", "worktree", "add", "-b", "ledger-alias", wt], f.root);
  leaf(f, "ledger-alias", "plan.synthesis", { worktree: wt });
  await command(["git", "rm", "x.test.ts"], wt);
  writeFileSync(resolve(wt, "cuts/ledger.md"), "x.test.ts\nbranch edit\n");
  await command(["git", "add", "-A"], wt);
  await command(["git", "commit", "-m", "cut with changed ledger", "-m", "Test-Change: *.test.ts ledger:cuts/ledger.md approved cuts"], wt);
  const canonical: Result = await cli(f, ["phase", "ledger-alias", "implement", "--slot", "A"]);
  console.log(JSON.stringify({ case: "changed ledger, canonical path", ...canonical }));
  assert.notEqual(canonical.code, 0);
  await command(["git", "commit", "--amend", "-m", "cut with changed ledger", "-m", "Test-Change: *.test.ts ledger:./cuts/ledger.md approved cuts"], wt);
  const alias: Result = await cli(f, ["phase", "ledger-alias", "implement", "--slot", "A"]);
  console.log(JSON.stringify({ case: "same changed ledger, ./ path", ...alias }));
  assert.notEqual(alias.code, 0, "criterion 3: a changed ledger must refuse the move");
} finally { f.clean(); }
'
```

## F2

```sh
akrogon run-check --name review-b-frozen-ledger -- bun -e '
import { fixture, leaf, cli, verified, type Fixture } from "./tests/helpers.ts";
import { command, run, type Result } from "./src/shell.ts";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
const f: Fixture = await fixture();
try {
  mkdirSync(resolve(f.root, "cuts"));
  writeFileSync(resolve(f.root, "cuts/ledger.md"), "file\n");
  await command(["git", "add", "cuts"], f.root);
  await command(["git", "commit", "-m", "approved ledger"], f.root);
  await command(["git", "push", "origin", "HEAD:main"], f.root);
  const wt: string = resolve(f.home, "wt-frozen-ledger");
  await command(["git", "worktree", "add", "-b", "frozen-ledger", wt], f.root);
  leaf(f, "frozen-ledger", "plan.synthesis", { worktree: wt });
  writeFileSync(resolve(wt, "file"), "planned\n");
  writeFileSync(resolve(wt, "product"), "branch product\n");
  await command(["git", "add", "file", "product"], wt);
  await command(["git", "commit", "-m", "planned files"], wt);
  const frozen: Result = await cli(f, ["phase", "frozen-ledger", "implement", "--slot", "A"]);
  assert.equal(frozen.code, 0, frozen.stderr);
  writeFileSync(resolve(f.root, "file"), "main change\n");
  await command(["git", "add", "file"], f.root);
  await command(["git", "commit", "-m", "main changes planned path"], f.root);
  await command(["git", "push", "origin", "HEAD:main"], f.root);
  await command(["git", "fetch", "origin"], wt);
  const rebase: Result = await run(["git", "rebase", "origin/main"], wt);
  assert.notEqual(rebase.code, 0);
  await command(["git", "checkout", "--ours", "--", "file"], wt);
  await command(["git", "add", "file"], wt);
  await command(["git", "-c", "core.editor=true", "rebase", "--continue"], wt);
  assert.equal(await command(["git", "log", "--format=%H", "origin/main..HEAD", "--", "file"], wt), "");
  await verified(f, "frozen-ledger", "leaf");
  const bare: Result = await cli(f, ["phase", "frozen-ledger", "check.review", "--slot", "A"]);
  console.log(JSON.stringify({ case: "frozen drift after rebase, no citation", ...bare }));
  assert.notEqual(bare.code, 0);
  await command(["git", "commit", "--allow-empty", "-m", "ledger citation", "-m", "Test-Change: file ledger:cuts/ledger.md approved cuts"], wt);
  await verified(f, "frozen-ledger", "leaf");
  const ledger: Result = await cli(f, ["phase", "frozen-ledger", "check.review", "--slot", "A"]);
  console.log(JSON.stringify({ case: "same frozen drift, deletion-only ledger citation", ...ledger }));
  assert.notEqual(ledger.code, 0, "criteria 2 and 3: ledger must not cite a frozen edit");
} finally { f.clean(); }
'
```

## F3

```sh
akrogon run-check --name review-b-frozen-rename-wording -- bun -e '
import { fixture, leaf, cli, verified, type Fixture } from "./tests/helpers.ts";
import { command, type Result } from "./src/shell.ts";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
const f: Fixture = await fixture();
try {
  writeFileSync(resolve(f.root, "x.test.ts"), "header\nline two\nline three\nold\n");
  await command(["git", "add", "x.test.ts"], f.root);
  await command(["git", "commit", "-m", "old test"], f.root);
  await command(["git", "push", "origin", "HEAD:main"], f.root);
  const wt: string = resolve(f.home, "wt-rename");
  await command(["git", "worktree", "add", "-b", "rename", wt], f.root);
  leaf(f, "rename", "plan.synthesis", { worktree: wt });
  writeFileSync(resolve(wt, "x.test.ts"), "header\nline two\nline three\nplanned\n");
  await command(["git", "add", "x.test.ts"], wt);
  await command(["git", "commit", "-m", "plan test", "-m", "Test-Change: x.test.ts planned change"], wt);
  const frozen: Result = await cli(f, ["phase", "rename", "implement", "--slot", "A"]);
  assert.equal(frozen.code, 0, frozen.stderr);
  await command(["git", "mv", "x.test.ts", "moved.test.ts"], wt);
  await command(["git", "commit", "-m", "move test", "-m", "Test-Change: x.test.ts moved to moved.test.ts"], wt);
  await verified(f, "rename", "leaf");
  const moved: Result = await cli(f, ["phase", "rename", "check.review", "--slot", "A"]);
  console.log(JSON.stringify({ case: "post-plan test rename with only the documented old-path trailer", ...moved }));
  assert.equal(moved.code, 0, "criterion 4: instructions say one old-path trailer is sufficient");
} finally { f.clean(); }
'
```

