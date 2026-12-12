import { test, expect } from 'bun:test';
import {
  appendFileSync,
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  cli,
  entry,
  fakeAkrogon,
  procFixture,
  fixture,
  greenReceipt,
  killTree,
  leaf,
  leafTempRoot,
  seedRun,
  storeDir,
  unitBin,
  yaml,
  WAIT_MS,
  type Fixture,
} from './helpers';
import { command, finishCaptured, spawnCaptured, spawnFiles, type Result, type SpawnResult } from '../src/shell';
import { readRepo, setupCommand, type Repo } from '../src/config';
import { readState, saveState, withLock } from '../src/state';
import {
  mainRedCover,
  recordLock,
  requireGreenReceipt,
  readVerifyRuns,
  stoppedCheckNames,
  verifyCommands,
  verifyRunSchema,
  type VerifyRun,
} from '../src/verify';
import { legDeadline, parseDeadlineMs } from '../src/deadline';
import { bootId, writePassRecord } from '../src/verify-pass';
import { readTimings, type TimingEvent } from '../src/timing';
import { flakyLines } from '../src/flaky';
import { blockNotices, hcCore, noticeFiles, noticeFolder, type HcCore, stopCoresAfterFile } from './hc-fixture';
import { noticeId } from '../src/notice';

stopCoresAfterFile();

function records(f: Fixture): VerifyRun[] {
  const file: string = resolve(f.root, 'issues/verify-runs.jsonl');
  if (!existsSync(file)) return [];
  const text: string = readFileSync(file, 'utf8').trim();
  return text === '' ? [] : text.split('\n').map((line) => verifyRunSchema.parse(JSON.parse(line)));
}

async function callerWorktree(
  f: Fixture,
  slug: string = 'caller',
  extra: object = {},
): Promise<{ leafPath: string; worktree: string }> {
  const worktree: string = resolve(storeDir(f), slug);
  await command(['git', 'worktree', 'add', worktree, '-b', slug], f.root);
  const leafPath: string = leaf(f, slug, 'implement', { ...extra, worktree });
  return { leafPath, worktree };
}

async function commitIn(worktree: string, file: string): Promise<string> {
  writeFileSync(resolve(worktree, file), `${file}\n`);
  await command(['git', 'add', file], worktree);
  await command(['git', 'commit', '-m', `add ${file}`], worktree);
  return command(['git', 'rev-parse', 'HEAD'], worktree);
}

function config(f: Fixture, extra: object): void {
  yaml(resolve(f.root, 'issues/config.yaml'), { setup: 'mkdir -p node_modules', grounding: 'none', ...extra });
}

const akEnv: WeakMap<Fixture, NodeJS.ProcessEnv> = new WeakMap();

async function verify(f: Fixture, args: string[], cwd: string, timeout?: number): Promise<Result> {
  let env: NodeJS.ProcessEnv | undefined = akEnv.get(f);
  if (env === undefined) {
    env = fakeAkrogon(f).env;
    akEnv.set(f, env);
  }
  return cli(f, ['verify', ...args], cwd, env, timeout);
}

const refusedVerifyStores: [string, (f: Fixture) => string, (f: Fixture) => string][] = [
  ['relative inside the checkout', () => 'issues/worktrees', (f) => `${realpathSync(f.root)}/issues/worktrees`],
  ['absolute inside the checkout', (f) => resolve(f.root, 'worktrees'), (f) => `${realpathSync(f.root)}/worktrees`],
  ['a symlinked alias of the checkout', () => '~/alias/trees', (f) => `${realpathSync(f.root)}/trees`],
];

test.each(refusedVerifyStores)(
  'verify refuses a worktree store %s and creates no checkout',
  async (_shape, worktreeRoot, resolvedStore) => {
    const f: Fixture = await fixture();
    try {
      symlinkSync(f.root, resolve(f.home, 'alias'));
      config(f, { worktree_root: worktreeRoot(f) });
      const { worktree } = await callerWorktree(f);
      await commitIn(worktree, 'code.ts');
      const worktrees: string = await command(['git', 'worktree', 'list', '--porcelain'], f.root);
      const result: Result = await verify(f, [], worktree);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('worktree_root');
      expect(result.stderr).toContain('issues/config.yaml');
      expect(result.stderr).toContain(resolvedStore(f));
      expect(result.stderr).toContain(realpathSync(f.root));
      expect(await command(['git', 'worktree', 'list', '--porcelain'], f.root)).toBe(worktrees);
      expect(records(f)).toEqual([]);
    } finally {
      f.clean();
    }
  },
);

test('verify runs every leaf check on a fresh checkout of HEAD, keeps logs and writes one receipt', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, {
      checks: {
        probe:
          'printf "head=%s\\nakbase=%s\\nbus=%s\\n" "$(git rev-parse HEAD)" "$AKROGON_BASE" "$DBUS_SESSION_BUS_ADDRESS"; test ! -e issues && echo no-issues',
        red: 'echo failing; exit 7',
        after: 'echo after-red',
      },
      merge_checks: { full: 'echo merge-only' },
    });
    const { leafPath, worktree } = await callerWorktree(f);
    const base: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    const sha: string = await commitIn(worktree, 'code.ts');
    const result: Result = await verify(f, [], worktree);
    expect(result.code).toBe(1);
    const run: VerifyRun = records(f)[0];
    expect(run).toMatchObject({ repo: f.repo, leaf: 'caller', sha, scope: 'leaf' });
    expect(run.commands.map((item) => [item.name, item.exit])).toEqual([
      ['probe', 0],
      ['red', 7],
      ['after', 0],
    ]);
    const probe: string = readFileSync(run.commands[0].log, 'utf8');
    expect(probe).toContain(`head=${sha}`);
    expect(probe).toContain(`akbase=${base}`);
    expect(probe).toContain('bus=unix:path=/nonexistent');
    expect(probe).toContain('no-issues');
    expect(readFileSync(run.commands[2].log, 'utf8')).toContain('after-red');
    for (const item of run.commands)
      expect(item.log.startsWith(resolve(leafPath, 'implementation') + '/check-')).toBe(true);
    expect(typeof run.end).toBe('string');
    expect(existsSync(run.path)).toBe(false);
    expect(readdirSync(storeDir(f)).filter((name) => name.startsWith('verify-'))).toEqual([]);
  } finally {
    f.clean();
  }
});

test('verify runs setup once per checkout, then every command in that checkout', async () => {
  const f: Fixture = await fixture();
  try {
    const counter: string = resolve(f.home, 'setup-count');
    config(f, {
      setup: `mkdir -p node_modules; echo setup >> ${counter}; touch prepared`,
      checks: { first: 'test -e prepared && pwd', second: 'test -e prepared && pwd' },
    });
    const { worktree } = await callerWorktree(f);
    expect((await verify(f, [], worktree)).code).toBe(0);
    expect(readFileSync(counter, 'utf8')).toBe('setup\n');
    const run: VerifyRun = records(f)[0];
    expect(run.commands.map((item) => [item.name, item.exit])).toEqual([
      ['first', 0],
      ['second', 0],
    ]);
    expect(run.commands[0].log).not.toBe(run.commands[1].log);
    expect(readFileSync(run.commands[0].log, 'utf8')).toContain(run.path);
    expect(readFileSync(run.commands[1].log, 'utf8')).toContain(run.path);
  } finally {
    f.clean();
  }
});

test('verify checks out the commit, not the caller tree: an ignored file in the worktree is absent', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { fresh: 'test ! -e residue.log && echo fresh-tree' } });
    const { worktree } = await callerWorktree(f);
    writeFileSync(resolve(worktree, '.gitignore'), '.env\nresidue.log\n');
    await command(['git', 'add', '.gitignore'], worktree);
    await command(['git', 'commit', '-m', 'ignore residue'], worktree);
    writeFileSync(resolve(worktree, 'residue.log'), 'stale\n');
    const result: Result = await verify(f, [], worktree);
    expect(result.code).toBe(0);
    expect(existsSync(resolve(worktree, 'residue.log'))).toBe(true);
    expect(readFileSync(records(f)[0].commands[0].log, 'utf8')).toContain('fresh-tree');
  } finally {
    f.clean();
  }
});

test('--sha verifies another revision under the same caller', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { head: 'git rev-parse HEAD' } });
    const { worktree } = await callerWorktree(f);
    const base: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    await commitIn(worktree, 'code.ts');
    const result: Result = await verify(f, ['--sha', 'HEAD~1'], worktree);
    expect(result.code).toBe(0);
    expect(records(f)[0].sha).toBe(base);
    expect(readFileSync(records(f)[0].commands[0].log, 'utf8')).toContain(base);
  } finally {
    f.clean();
  }
});

test('a merge caller runs checks outside merge_covers, then merge_checks', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, {
      checks: { unit: 'echo unit', covered: 'echo covered' },
      merge_checks: { full: 'echo full' },
      merge_covers: ['covered'],
    });
    const head: string = await command(['git', 'rev-parse', 'HEAD'], f.root);
    const leafPath: string = leaf(f, 'holder', 'merge', {
      batch: { attempt: 'att-123', built_on: head, holder: { base: head, head }, applied: true },
    });
    const result: Result = await verify(f, ['--attempt', 'att-123'], f.root);
    expect(result.code).toBe(0);
    const run: VerifyRun = records(f)[0];
    expect(run).toMatchObject({ leaf: 'holder', scope: 'merge', sha: head });
    expect(run.commands.map((item) => item.name)).toEqual(['unit', 'full']);
    expect(run.commands[0].log.startsWith(resolve(leafPath, 'implementation'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('--attempt from the repo root verifies the merge leaf worktree HEAD', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const { worktree } = await callerWorktree(f, 'holder');
    const sha: string = await commitIn(worktree, 'code.ts');
    const head: string = await command(['git', 'rev-parse', 'HEAD'], f.root);
    leaf(f, 'holder', 'merge', {
      worktree,
      batch: { attempt: 'att-1', built_on: head, holder: { base: head, head: sha }, applied: true },
    });
    expect((await verify(f, ['--attempt', 'att-1'], f.root)).code).toBe(0);
    expect(records(f)[0]).toMatchObject({ leaf: 'holder', scope: 'merge', sha });
  } finally {
    f.clean();
  }
});

test('a non-leaf caller with --holder verifies at merge scope and logs into the holder', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' }, merge_checks: { full: 'echo full' } });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    const sha: string = await commitIn(direct, 'code.ts');
    const holder: string = resolve(f.home, 'chart/direct');
    const result: Result = await verify(f, ['--holder', holder], direct);
    expect(result.code).toBe(0);
    const run: VerifyRun = records(f)[0];
    expect(run).toMatchObject({ leaf: 'checkout', scope: 'merge', sha });
    expect(run.commands.map((item) => item.name)).toEqual(['unit', 'full']);
    expect(run.commands[1].log.startsWith(holder + '/check-full-')).toBe(true);
  } finally {
    f.clean();
  }
});

test('a relative --holder is refused by name before any pass starts', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const result: Result = await verify(f, ['--holder', 'issues/chart/c/direct'], direct);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain('--holder takes an absolute path, got issues/chart/c/direct');
    expect(records(f)).toEqual([]);
  } finally {
    f.clean();
  }
});

// Owner completion can delete a published log before its row is written; the names come from the
// captured output. A git wrapper deletes the published log on the first git call after it lands,
// which comes before any reader could open it: resolving a recorded log path itself runs git.
test('a red row stores its failure names when its published log is deleted before any later git call', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const holder: string = directHolder(f);
    const deleted: string = resolve(f.home, 'deleted');
    const git: string = await command(['sh', '-c', 'command -v git']);
    const wrapper: string = resolve(f.home, 'bin/git');
    mkdirSync(dirname(wrapper), { recursive: true });
    writeFileSync(
      wrapper,
      `#!/bin/sh
for log in '${holder}'/check-test-*.log; do
  if [ -e "$log" ]; then rm "$log"; printf '%s\\n' "$log" >> '${deleted}'; fi
done
exec '${git}' "$@"
`,
    );
    chmodSync(wrapper, 0o755);
    const result: Result = await verify(f, ['--holder', holder], direct);
    expect(result.code).toBe(1);
    const entry: VerifyRun['commands'][number] = records(f)[0].commands[0];
    expect(readFileSync(deleted, 'utf8')).toBe(`${entry.log}\n`);
    expect(entry.failures).toEqual(['alpha']);
  } finally {
    f.clean();
  }
});

test('a failure after the receipt is written exits non-zero with the receipt kept complete', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      setup: 'mkdir -p node_modules',
      checks: { test: 'rm -f .git' },
      grounding: 'none',
    });
    const { worktree } = await callerWorktree(f);
    const result: Result = await verify(f, [], worktree);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toMatch(/run [0-9a-f-]{36}/);
    const run: VerifyRun = records(f)[0];
    expect(run.setup).toBe(0);
    expect(run.end).not.toBeUndefined();
  } finally {
    f.clean();
  }
});

test('a store target under an ancestor holding package.json is refused before allocation', async () => {
  const f: Fixture = await fixture();
  try {
    const { worktree } = await callerWorktree(f);
    writeFileSync(resolve(f.home, '.akrogon/package.json'), '{}\n');
    const result: Result = await verify(f, [], worktree);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain(realpathSync(resolve(f.home, '.akrogon')));
    expect(records(f)).toEqual([]);
    expect(readdirSync(storeDir(f)).filter((name) => name.startsWith('verify-'))).toEqual([]);
  } finally {
    f.clean();
  }
});

test('a checkout missing its own node_modules is refused and named in the log', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'echo unreached' }, grounding: 'none' });
    const { worktree } = await callerWorktree(f);
    writeFileSync(resolve(worktree, 'package.json'), '{"name":"repo"}\n');
    await command(['git', 'add', 'package.json'], worktree);
    await command(['git', 'commit', '-m', 'add package.json'], worktree);
    const result: Result = await verify(f, [], worktree);
    expect(result.code).not.toBe(0);
    const run: VerifyRun = records(f)[0];
    const log: string = readFileSync(run.commands[0].log, 'utf8');
    expect(log).toContain('missing own node_modules');
    expect(log).not.toContain('unreached');
    expect(run.commands[0].exit).not.toBe(0);
    expect(existsSync(run.path)).toBe(false);
  } finally {
    f.clean();
  }
});

test('a failed setup with no configured checks exits red and its receipt is refused', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { setup: 'exit 7', checks: {} });
    const { worktree } = await callerWorktree(f);
    const sha: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    expect((await verify(f, [], worktree)).code).not.toBe(0);
    expect(records(f)[0]).toMatchObject({ sha, scope: 'leaf', setup: 7, commands: [] });
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), sha, 'leaf')).rejects.toThrow(
      'No green leaf verify receipt',
    );
  } finally {
    f.clean();
  }
});

test('known-red refuses a failed head setup when the base setup passes and no checks are configured', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { setup: 'test ! -f head-only', checks: {} });
    const { worktree } = await callerWorktree(f);
    const sha: string = await commitIn(worktree, 'head-only');
    const result: Result = await verify(f, ['--known-red'], worktree);
    expect(records(f)[0]).toMatchObject({ setup: 1, commands: [] });
    expect(result.code).toBe(1);
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), sha, 'leaf')).rejects.toThrow(
      'No green leaf verify receipt',
    );
  } finally {
    f.clean();
  }
});

test('a green receipt covers another commit with the same tree and command set without a second run', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(0);
    await command(['git', 'commit', '--allow-empty', '-m', 'trailer only'], worktree);
    const sha: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const reused: Result = await verify(f, [], worktree);
    expect(reused.code).toBe(0);
    expect(reused.stdout).toBe(`reuse receipt ${records(f)[0].run} tree=${tree}`);
    expect(records(f)).toHaveLength(1);
    await requireGreenReceipt(readRepo(f.repo, f.root), sha, 'leaf');
  } finally {
    f.clean();
  }
});

test('a green receipt is refused for a different tree', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(0);
    const changed: string = await commitIn(worktree, 'other.ts');
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), changed, 'leaf')).rejects.toThrow(
      `No green leaf verify receipt for ${changed}`,
    );
  } finally {
    f.clean();
  }
});

test('a green receipt is refused under a different command set and verify runs again', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const { worktree } = await callerWorktree(f);
    const sha: string = await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(0);
    config(f, { checks: { unit: 'echo unit changed' } });
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), sha, 'leaf')).rejects.toThrow(
      `No green leaf verify receipt for ${sha}`,
    );
    expect((await verify(f, [], worktree)).code).toBe(0);
    expect(records(f)).toHaveLength(2);
  } finally {
    f.clean();
  }
});

test('the verify checkout .env carries the declared names only', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { env: ['MY_KEY'], checks: { env: 'cat .env' } });
    writeFileSync(resolve(f.root, '.env'), 'MY_KEY=v1\nUNDECLARED=drop\n');
    const { worktree } = await callerWorktree(f);
    mkdirSync(resolve(worktree, 'src/sub'), { recursive: true });
    const result: Result = await verify(f, [], resolve(worktree, 'src/sub'));
    expect(result.code).toBe(0);
    const log: string = readFileSync(records(f)[0].commands[0].log, 'utf8');
    expect(log).toContain('MY_KEY=v1');
    expect(log).not.toContain('UNDECLARED');
  } finally {
    f.clean();
  }
});

test('verify removes a red and a green command TMPDIR', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, {
      checks: {
        ok: `printf '%s' "$TMPDIR"; touch "$TMPDIR/command-temp"`,
        bad: `printf '%s' "$TMPDIR"; touch "$TMPDIR/command-temp"; exit 7`,
        gone: `rm -rf "$TMPDIR"; exit 5`,
      },
    });
    const { worktree } = await callerWorktree(f);
    expect((await verify(f, [], worktree)).code).toBe(1);
    const commands = records(f)[0].commands;
    const byName: Map<string, VerifyRun['commands'][number]> = new Map(commands.map((item) => [item.name, item]));
    const okTmp: string = readFileSync(byName.get('ok')!.log, 'utf8').trim();
    const badTmp: string = readFileSync(byName.get('bad')!.log, 'utf8').trim();
    expect(byName.get('gone')!.exit).toBe(5);
    expect(byName.get('bad')!.exit).toBe(7);
    expect(existsSync(okTmp)).toBe(false);
    expect(existsSync(badTmp)).toBe(false);
    const runs: string[] = [...new Bun.Glob('*/*/run-*').scanSync({ cwd: leafTempRoot(f), onlyFiles: false })];
    expect(runs).toEqual([]);
  } finally {
    f.clean();
  }
});

// The failing script's `(fail)` lines name a tracked file's content, so the
// same configured command fails differently on the head and base trees.
async function failureScript(f: Fixture, name: string, extra: Record<string, string> = {}): Promise<void> {
  writeFileSync(
    resolve(f.root, 'check.sh'),
    `name=$(cat failure); echo "(fail) $name"; for p in ${Object.keys(extra).join(' ')}; do echo "(fail) $p"; done; exit 7\n`,
  );
  writeFileSync(resolve(f.root, 'failure'), `${name}\n`);
  yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'sh check.sh' }, grounding: 'none' });
  await command(['git', 'add', '.'], f.root);
  await command(['git', 'commit', '-m', 'add failing check'], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
}

// A failing script with no `(fail)` line yields a nameless red; head and base
// fail the same command, so the pair is one nameless cover.
async function namelessFailureScript(f: Fixture): Promise<void> {
  writeFileSync(resolve(f.root, 'check.sh'), 'echo runner-exploded; exit 7\n');
  yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'sh check.sh' }, grounding: 'none' });
  await command(['git', 'add', '.'], f.root);
  await command(['git', 'commit', '-m', 'add nameless failing check'], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
}

// A failing check that mimics a Bun fan-out: one script exits non-zero without
// printing `(fail)`, so its Bun-style exit line carries the script name.
async function scriptFailureScript(f: Fixture, name: string): Promise<void> {
  writeFileSync(resolve(f.root, 'check.sh'), 'name=$(cat failure); echo "wrap | $name | Exited with code 7"; exit 7\n');
  writeFileSync(resolve(f.root, 'failure'), `${name}\n`);
  yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'sh check.sh' }, grounding: 'none' });
  await command(['git', 'add', '.'], f.root);
  await command(['git', 'commit', '-m', 'add fan-out failing check'], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
}

test('verify --known-red reruns the failing command on a fresh checkout of the exact base and records the linked pair', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    const { leafPath, worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const result: Result = await verify(f, ['--known-red'], worktree);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`verify known-red ${head}: pass`);
    const runs: VerifyRun[] = records(f);
    const headRun: VerifyRun | undefined = runs.find((run) => run.sha === head);
    const baseRun: VerifyRun | undefined = runs.find((run) => run.compares === headRun?.run);
    expect(baseRun?.sha).toBe(base);
    expect(headRun?.commands.map((item) => item.exit)).toEqual([7]);
    expect(baseRun?.compares).toBe(headRun?.run);
    expect(baseRun?.commands.map((item) => item.exit)).toEqual([7]);
    for (const run of runs) expect(run.compares === undefined || run.run === baseRun?.run).toBe(true);
    expect((await cli(f, ['phase', 'caller', 'check.review', '--slot', 'A'], worktree)).code).toBe(0);
    expect(readState(leafPath).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('known-red accepts a later qualifying base comparison after an earlier comparison fails', async () => {
  const f: Fixture = await fixture();
  try {
    const marker: string = resolve(f.home, 'base-seen');
    writeFileSync(
      resolve(f.root, 'check.sh'),
      `if test ! -f head-only && test ! -f '${marker}'; then touch '${marker}'; echo runner-unavailable; exit 8; fi\necho '(fail) alpha'; exit 7\n`,
    );
    await command(['git', 'add', 'check.sh'], f.root);
    await command(['git', 'commit', '-m', 'add base check'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    config(f, { checks: { test: 'sh check.sh' } });
    const { leafPath, worktree } = await callerWorktree(f);
    await commitIn(worktree, 'head-only');
    expect((await verify(f, ['--known-red'], worktree)).code).toBe(1);
    expect((await verify(f, ['--known-red'], worktree)).code).toBe(0);
    const runs: VerifyRun[] = records(f);
    expect(runs).toHaveLength(3);
    expect(runs.slice(1).map((run) => run.compares)).toEqual([runs[0].run, runs[0].run]);
    const moved: Result = await cli(f, ['phase', 'caller', 'check.review', '--slot', 'A'], worktree);
    expect(moved.code).toBe(0);
    expect(readState(leafPath).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('verify --known-red refuses a head failure absent on the base', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    const { leafPath, worktree } = await callerWorktree(f);
    writeFileSync(resolve(worktree, 'failure'), 'beta\n');
    await command(['git', 'add', 'failure'], worktree);
    await command(['git', 'commit', '-m', 'different failing test'], worktree);
    const result: Result = await verify(f, ['--known-red'], worktree);
    expect(result.code).not.toBe(0);
    expect(result.stdout).toContain('verify known-red');
    const refused: Result = await cli(f, ['phase', 'caller', 'check.review', '--slot', 'A'], worktree);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('No green leaf verify receipt');
    expect(readState(leafPath).phase).toBe('implement');
  } finally {
    f.clean();
  }
});

test('verify --known-red covers a red command naming no test when the base run of it also names none', async () => {
  const f: Fixture = await fixture();
  try {
    await namelessFailureScript(f);
    const { leafPath, worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const result: Result = await verify(f, ['--known-red'], worktree);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`verify known-red ${head}: pass`);
    const runs: VerifyRun[] = records(f);
    const headRun: VerifyRun | undefined = runs.find((run) => run.sha === head);
    const baseRun: VerifyRun | undefined = runs.find((run) => run.compares === headRun?.run);
    expect(baseRun?.sha).toBe(base);
    expect(headRun?.commands.map((item) => item.exit)).toEqual([7]);
    expect(baseRun?.commands.map((item) => item.exit)).toEqual([7]);
    expect((await cli(f, ['phase', 'caller', 'check.review', '--slot', 'A'], worktree)).code).toBe(0);
    expect(readState(leafPath).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('a head red in one script is not covered by a base red in another script', async () => {
  const f: Fixture = await fixture();
  try {
    await scriptFailureScript(f, 'test:x');
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const same: Result = await verify(f, ['--known-red'], worktree);
    expect(same.code).toBe(0);
    expect(same.stdout).toContain(`verify known-red ${head}: pass`);
    writeFileSync(resolve(worktree, 'failure'), 'test:y\n');
    await command(['git', 'add', 'failure'], worktree);
    await command(['git', 'commit', '-m', 'fail another script'], worktree);
    const moved: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    const result: Result = await verify(f, ['--known-red'], worktree);
    expect(result.code).toBe(1);
    expect(result.stdout).toContain(`verify known-red ${moved}: fail`);
  } finally {
    f.clean();
  }
});

test("a red main in one script reports new while the same check's other script stays noticed", async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await scriptFailureScript(f, 'test:y');
    const { leafPath, worktree } = await callerWorktree(f);
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${base}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const redX: string = resolve(leafPath, 'red-x.log');
    writeFileSync(redX, 'wrap | test:x | Exited with code 7\n');
    // An unresolved, already-noticed incident in test:x on landed main; main now fails test:y.
    const seeded: VerifyRun = seedRun(f, {
      sha: base,
      tree: baseTree,
      scope: 'leaf',
      compares: 'earlier-head',
      notice: 'pending',
      start: '2026-11-01T00:00:00.000Z',
      end: '2026-11-01T01:00:00.000Z',
      commands: verifyCommands(repo.config, 'leaf').map((item) => ({ ...item, exit: 7, log: redX })),
    });
    mkdirSync(noticeFolder(core), { recursive: true });
    writeFileSync(
      resolve(noticeFolder(core), `${noticeId(f.repo, 'main-red', seeded.run)}.json`),
      JSON.stringify({ title: `${f.repo} main red`, body: 'earlier', attention: false }),
    );
    await commitIn(worktree, 'code.ts');
    const result: Result = await cli(f, ['verify', '--known-red'], worktree, core.env);
    expect(result.code).toBe(0);
    expect(noticesOf(core)).toHaveLength(2);
    const fresh: { title: string; body: string; attention: boolean } | undefined = noticesOf(core).find(
      (notice) => notice.body !== 'earlier',
    );
    expect(fresh?.body).toContain('(script) test:y');
    expect(noticesOf(core).some((notice) => notice.body.includes('(script) test:x'))).toBe(false);

    // A repeat base red in test:y stays covered by its own pending notice.
    await commitIn(worktree, 'more.ts');
    const repeat: Result = await cli(f, ['verify', '--known-red'], worktree, core.env);
    expect(repeat.code).toBe(0);
    expect(noticesOf(core)).toHaveLength(2);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('a holder log outside the issues grammar is read on both sides of a known-red pair', async () => {
  const f: Fixture = await fixture();
  try {
    await scriptFailureScript(f, 'test:x');
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    const holder: string = directHolder(f);
    const head: string = await commitIn(direct, 'code.ts');
    const pass: Result = await verify(f, ['--holder', holder, '--known-red'], direct);
    expect(pass.code).toBe(0);
    expect(pass.stdout).toContain(`verify known-red ${head}: pass`);
    const runs: VerifyRun[] = records(f);
    expect(runs).toHaveLength(2);
    for (const run of runs)
      for (const item of run.commands) {
        expect(item.log.startsWith(holder)).toBe(true);
        expect(existsSync(item.log)).toBe(true);
      }
    writeFileSync(resolve(direct, 'failure'), 'test:y\n');
    await command(['git', 'add', 'failure'], direct);
    await command(['git', 'commit', '-m', 'fail another script'], direct);
    const moved: string = await command(['git', 'rev-parse', 'HEAD'], direct);
    const fail: Result = await verify(f, ['--holder', holder, '--known-red'], direct);
    expect(fail.code).toBe(1);
    expect(fail.stdout).toContain(`verify known-red ${moved}: fail`);
  } finally {
    f.clean();
  }
});

test('a linked pair fails to satisfy requireGreenReceipt with unnamed or unlinked failing work', async () => {
  const f: Fixture = await fixture();
  try {
    const { leafPath, worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${base}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const cmds: { name: string; command: string }[] = verifyCommands(repo.config, 'leaf');
    const file: string = resolve(f.root, 'issues/verify-runs.jsonl');
    const log = (name: string, content: string): string => {
      const path: string = resolve(leafPath, name);
      writeFileSync(path, content);
      return path;
    };
    const redAlpha: string = log('red.log', '(fail) alpha\n');
    const noNames: string = log('plain.log', 'boom\n');
    const gone: string = resolve(leafPath, 'gone.log');
    const headRun = (overrides: Partial<VerifyRun> = {}): VerifyRun =>
      seedRun(f, {
        sha: head,
        tree,
        scope: 'leaf',
        commands: cmds.map((item) => ({ ...item, exit: 7, log: redAlpha })),
        ...overrides,
      });
    const baseRun = (headRunId: string, overrides: Partial<VerifyRun> = {}): VerifyRun =>
      seedRun(f, {
        sha: base,
        tree: baseTree,
        scope: 'leaf',
        compares: headRunId,
        commands: cmds.map((item) => ({ ...item, exit: 7, log: redAlpha })),
        ...overrides,
      });
    const reset = (): void => writeFileSync(file, '');
    const refuse = async (): Promise<void> => {
      await expect(requireGreenReceipt(repo, head, 'leaf')).rejects.toThrow(`No green leaf verify receipt for ${head}`);
    };

    reset();
    headRun({ commands: cmds.map((item) => ({ ...item, exit: 7, log: noNames })) });
    baseRun(records(f).at(-1)!.run);
    await refuse();

    reset();
    headRun({ commands: cmds.map((item) => ({ ...item, exit: 7, log: gone })) });
    baseRun(records(f).at(-1)!.run);
    await refuse();

    reset();
    headRun();
    baseRun(records(f).at(-1)!.run, {
      commands: cmds.map((item) => ({ ...item, exit: 7, log: noNames })),
    });
    await refuse();

    reset();
    headRun();
    baseRun(records(f).at(-1)!.run, {
      commands: cmds.map((item) => ({ ...item, exit: 7, log: gone })),
    });
    await refuse();

    reset();
    headRun();
    baseRun(records(f).at(-1)!.run, {
      commands: cmds.map((item) => ({ name: item.name, command: `${item.command} --old`, exit: 7, log: redAlpha })),
    });
    await refuse();

    reset();
    headRun();
    baseRun(records(f).at(-1)!.run, { end: undefined });
    await refuse();

    reset();
    const unended: VerifyRun = headRun({ end: undefined });
    baseRun(unended.run);
    await refuse();

    reset();
    headRun();
    baseRun(records(f).at(-1)!.run, { setup: 3 });
    await refuse();

    reset();
    headRun();
    baseRun(records(f).at(-1)!.run, {
      commands: cmds.map((item) => ({ ...item, exit: 0, log: noNames })),
    });
    await refuse();

    reset();
    headRun();
    baseRun(records(f).at(-1)!.run);
    await requireGreenReceipt(repo, head, 'leaf');
  } finally {
    f.clean();
  }
});

// The merge gate's main-red cover: a completed red run on the head tree whose
// every failing unit is a named title that an unresolved red on main already
// holds, observed in a completed base run at or before the head's merge-base.
test('requireGreenReceipt accepts a covered merge head and refuses uncovered and resolved ones', async () => {
  const f: Fixture = await fixture();
  try {
    const older: string = await command(['git', 'rev-parse', 'origin/main'], f.root);
    await commitIn(f.root, 'main2.ts');
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const mergeBase: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${mergeBase}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const cmds: { name: string; command: string }[] = verifyCommands(repo.config, 'merge');
    const file: string = resolve(f.root, 'issues/verify-runs.jsonl');
    const later: string = '2999-01-01T00:00:00.000Z';
    const reset = (): void => writeFileSync(file, '');
    const headRun = (failures: string[], extra: Partial<VerifyRun> = {}): VerifyRun =>
      seedRun(f, {
        sha: head,
        tree,
        scope: 'merge',
        commands: cmds.map((item) => ({ ...item, exit: 7, log: resolve(f.home, 'head.log'), failures })),
        ...extra,
      });
    const baseRun = (failures: string[], extra: Partial<VerifyRun> = {}): VerifyRun =>
      seedRun(f, {
        sha: mergeBase,
        tree: baseTree,
        scope: 'merge',
        compares: 'older-head',
        commands: cmds.map((item) => ({ ...item, exit: 7, log: resolve(f.home, 'base.log'), failures })),
        ...extra,
      });
    const refuse = async (): Promise<void> => {
      await expect(requireGreenReceipt(repo, head, 'merge')).rejects.toThrow(
        `No green merge verify receipt for ${head}`,
      );
    };

    // Named unit, stored failures on both sides, base at the merge-base.
    headRun(['alpha']);
    baseRun(['alpha']);
    await requireGreenReceipt(repo, head, 'merge');

    // The same cover reads red names from the log when failures are not stored.
    reset();
    writeFileSync(resolve(f.home, 'head.log'), '(fail) alpha\n');
    seedRun(f, {
      sha: head,
      tree,
      scope: 'merge',
      commands: cmds.map((item) => ({ ...item, exit: 7, log: resolve(f.home, 'head.log') })),
    });
    writeFileSync(resolve(f.home, 'base.log'), '(fail) alpha\n');
    seedRun(f, {
      sha: mergeBase,
      tree: baseTree,
      scope: 'merge',
      compares: 'older-head',
      commands: cmds.map((item) => ({ ...item, exit: 7, log: resolve(f.home, 'base.log') })),
    });
    await requireGreenReceipt(repo, head, 'merge');

    // An older completed base run also covers.
    reset();
    headRun(['alpha']);
    baseRun(['alpha'], { sha: older, tree: await command(['git', 'rev-parse', `${older}^{tree}`], f.root) });
    await requireGreenReceipt(repo, head, 'merge');

    // A nameless unit is never covered.
    for (const nameless of ['(unnamed) check.sh', '(script) check.sh', '(no test name)']) {
      reset();
      headRun([nameless]);
      baseRun([nameless]);
      await refuse();
    }

    // A base run after the merge-base is not main-red evidence for this head.
    const after: string = await commitIn(f.root, 'later.ts');
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    reset();
    headRun(['alpha']);
    baseRun(['alpha'], { sha: after, tree: await command(['git', 'rev-parse', `${after}^{tree}`], f.root) });
    await refuse();

    // A base run whose names differ leaves the unit uncovered.
    reset();
    headRun(['alpha']);
    baseRun(['beta']);
    await refuse();

    // One uncovered unit among covered ones uncovers the run.
    reset();
    seedRun(f, {
      sha: head,
      tree,
      scope: 'merge',
      commands: cmds.map((item) => ({
        ...item,
        exit: 7,
        log: resolve(f.home, 'head.log'),
        failures: ['alpha', 'beta'],
      })),
    });
    baseRun(['alpha']);
    await refuse();

    // An incomplete or setup-failed base run never covers.
    reset();
    headRun(['alpha']);
    baseRun(['alpha'], { end: undefined });
    await refuse();
    reset();
    headRun(['alpha']);
    baseRun(['alpha'], { setup: 9 });
    await refuse();

    // Leaf scope has no ledger cover.
    reset();
    seedRun(f, {
      sha: head,
      tree,
      scope: 'leaf',
      commands: verifyCommands(repo.config, 'leaf').map((item) => ({
        ...item,
        exit: 7,
        log: resolve(f.home, 'head.log'),
        failures: ['alpha'],
      })),
    });
    baseRun(['alpha']);
    await expect(requireGreenReceipt(repo, head, 'leaf')).rejects.toThrow('No green leaf verify receipt');

    // A landed run that ends after the base run and passes the command resolves
    // the red: the head is no longer covered.
    const afterTree: string = await command(['git', 'rev-parse', `${after}^{tree}`], f.root);
    const landed = (entry: { exit: number; failures?: string[] }, extra: Partial<VerifyRun> = {}): VerifyRun =>
      seedRun(f, {
        sha: after,
        tree: afterTree,
        scope: 'merge',
        start: later,
        end: later,
        commands: cmds.map((item) => ({
          ...item,
          exit: entry.exit,
          log: resolve(f.home, 'landed.log'),
          ...(entry.failures === undefined ? {} : { failures: entry.failures }),
        })),
        ...extra,
      });
    for (const entry of [{ exit: 0 }, { exit: 1, failures: ['beta'] }]) {
      reset();
      headRun(['alpha']);
      baseRun(['alpha']);
      landed(entry);
      await refuse();
    }

    // A landed run still red on the unit, one red only on a nameless unit, one
    // ending before the base run and one whose sha is not on landed main each
    // resolve nothing: the cover still stands.
    for (const extra of [
      { exit: 1, failures: ['alpha', 'beta'] },
      { exit: 1, failures: ['(script) check.sh'] },
    ]) {
      reset();
      headRun(['alpha']);
      baseRun(['alpha']);
      landed(extra);
      await requireGreenReceipt(repo, head, 'merge');
    }
    reset();
    headRun(['alpha']);
    baseRun(['alpha'], { end: later });
    landed({ exit: 0 }, { start: '2000-01-01T00:00:00.000Z', end: '2000-01-01T00:00:00.000Z' });
    await requireGreenReceipt(repo, head, 'merge');
    reset();
    headRun(['alpha']);
    baseRun(['alpha']);
    // A green run whose sha never landed resolves nothing; a foreign tree also
    // keeps it out of the green-run shortcut.
    seedRun(f, {
      sha: head,
      tree: 'x',
      scope: 'merge',
      start: later,
      end: later,
      commands: cmds.map((item) => ({
        ...item,
        exit: 0,
        log: resolve(f.home, 'landed.log'),
      })),
    });
    await requireGreenReceipt(repo, head, 'merge');
  } finally {
    f.clean();
  }
});

test('a landed run that drops the unit and fails only named tests resolves the main-red incident', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const env: NodeJS.ProcessEnv = core.env;
    const repo: Repo = readRepo(f.repo, f.root);
    const cmds: { name: string; command: string }[] = verifyCommands(repo.config, 'merge');
    const base: string = await command(['git', 'rev-parse', 'origin/main'], f.root);
    const baseTree: string = await command(['git', 'rev-parse', `${base}^{tree}`], f.root);
    // The first incident: alpha red on main, noticed.
    const { worktree: w1 } = await callerWorktree(f, 'one');
    await commitIn(w1, 'a.ts');
    expect((await cli(f, ['verify', '--known-red'], w1, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(1);
    const first: VerifyRun = baseRecord(
      f,
      records(f).find((run) => run.sha !== base)!,
    );
    // A later landed run that fails only a different named unit resolves it.
    seedRun(f, {
      sha: base,
      tree: baseTree,
      scope: 'merge',
      start: '2999-01-01T00:00:00.000Z',
      end: '2999-01-01T00:00:00.000Z',
      commands: cmds.map((item) => ({
        ...item,
        exit: 7,
        log: resolve(f.home, 'landed.log'),
        failures: ['beta'],
      })),
    });
    const { worktree: w2 } = await callerWorktree(f, 'two');
    await commitIn(w2, 'b.ts');
    expect((await cli(f, ['verify', '--known-red'], w2, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(2);
    const second: VerifyRun = baseRecord(
      f,
      records(f).findLast((run) => run.compares === undefined && run.sha !== base)!,
    );
    expect(second.run).not.toBe(first.run);
    expect(second.notice).toBe('pending');
  } finally {
    await core.stop();
    f.clean();
  }
});

test('plain verify on a red head writes only its own run', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    const result: Result = await verify(f, [], worktree);
    expect(result.code).toBe(1);
    const runs: VerifyRun[] = records(f);
    expect(runs).toHaveLength(1);
    expect(runs[0].compares).toBeUndefined();
  } finally {
    f.clean();
  }
});

function noticeEnv(f: Fixture): NodeJS.ProcessEnv {
  const proc: { env: NodeJS.ProcessEnv } = procFixture(f);
  return { ...proc.env, PATH: `${resolve(f.home, 'bin')}:${unitBin(f)}:${process.env.PATH}` };
}

function baseRecord(f: Fixture, head: VerifyRun): VerifyRun {
  const found: VerifyRun | undefined = records(f).find((run) => run.compares === head.run);
  if (found === undefined) throw new Error(`no base run for ${head.run}`);
  return found;
}

// Main-red notices are files in the repo session's herdr-app home, so these cases run a fixture core.
function noticesOf(core: HcCore): { title: string; body: string; attention: boolean }[] {
  return noticeFiles(core).map(({ title, body, attention }) => ({ title, body, attention }));
}

test('a fresh red base run writes one main-red notice and records it pending', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    const result: Result = await cli(f, ['verify', '--known-red'], worktree, core.env);
    expect(result.code).toBe(0);
    const runs: VerifyRun[] = records(f);
    const head: VerifyRun = runs.find((run) => run.compares === undefined)!;
    const baseRun: VerifyRun = baseRecord(f, head);
    expect(noticesOf(core)).toEqual([
      {
        title: `${f.repo} main red`,
        body: `1 new red on main: alpha; receipt ${baseRun.run}; chart a repair`,
        attention: false,
      },
    ]);
    expect(baseRun.notice).toBe('pending');
    expect(head.notice).toBeUndefined();
  } finally {
    await core.stop();
    f.clean();
  }
});

test('a later base run red on the same unresolved unit sends nothing, while pending and once shown', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const { worktree: first } = await callerWorktree(f, 'one');
    const { worktree: second } = await callerWorktree(f, 'two');
    await commitIn(first, 'a.ts');
    await commitIn(second, 'b.ts');
    expect((await cli(f, ['verify', '--known-red'], first, core.env)).code).toBe(0);
    expect((await cli(f, ['verify', '--known-red'], second, core.env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(1);
    const bases = (): (string | undefined)[] =>
      records(f)
        .filter((run) => run.compares !== undefined)
        .map((run) => run.notice);
    expect(bases()).toEqual(['pending', undefined]);
    // The handler shows it; the next base run reads the deleted file as shown and still sends nothing.
    rmSync(noticeFiles(core)[0].path);
    await commitIn(second, 'c.ts');
    expect((await cli(f, ['verify', '--known-red'], second, core.env)).code).toBe(0);
    expect(noticeFiles(core)).toEqual([]);
    expect(bases()).toEqual(['shown', undefined, undefined]);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('the incident resolves only on green evidence at or after the red on landed main', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const env: NodeJS.ProcessEnv = core.env;
    const { worktree: w1 } = await callerWorktree(f, 'one');
    await commitIn(w1, 'a.ts');
    expect((await cli(f, ['verify', '--known-red'], w1, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(1);

    // A green leaf-head run does not resolve: the unit stays covered by the first notice.
    const { worktree: wOk } = await callerWorktree(f, 'fixer');
    writeFileSync(resolve(wOk, 'check.sh'), 'echo ok; exit 0\n');
    await command(['git', 'add', 'check.sh'], wOk);
    await command(['git', 'commit', '-m', 'fix the check'], wOk);
    expect((await cli(f, ['verify'], wOk, env)).code).toBe(0);
    await commitIn(w1, 'more.ts');
    expect((await cli(f, ['verify', '--known-red'], w1, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(1);

    // Once that green head is main it resolves the incident; a new red re-notifies.
    await command(['git', 'push', 'origin', 'HEAD:main'], wOk);
    await command(['git', 'merge', '--ff-only', 'origin/main'], f.root);
    writeFileSync(resolve(f.root, 'check.sh'), 'name=$(cat failure); echo "(fail) $name"; exit 7\n');
    await command(['git', 'add', 'check.sh'], f.root);
    await command(['git', 'commit', '-m', 'break alpha again'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const { worktree: w3 } = await callerWorktree(f, 'after');
    const head3: string = await commitIn(w3, 'new.ts');
    expect((await cli(f, ['verify', '--known-red'], w3, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(2);
    const second: VerifyRun | undefined = records(f).find((run) => run.sha === head3);
    expect(baseRecord(f, second!).notice).toBe('pending');

    // A green on an older revision finishing later never clears the newer red.
    const s1: string = await command(['git', 'rev-parse', 'origin/main~1'], f.root);
    greenReceipt(f, s1, 'leaf');
    const { worktree: w4 } = await callerWorktree(f, 'later');
    await commitIn(w4, 'yet.ts');
    expect((await cli(f, ['verify', '--known-red'], w4, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(2);
    expect(records(f).filter((run) => run.notice === 'pending')).toHaveLength(2);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('a failed notice write is recorded as error and retried by the next base run', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const unblock: () => void = blockNotices(core);
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    const first: Result = await cli(f, ['verify', '--known-red'], worktree, core.env);
    expect(first.code).toBe(0);
    expect(first.stderr).toContain('notice: ');
    const base1: VerifyRun | undefined = records(f).find((run) => run.compares !== undefined);
    expect(base1?.notice).toBe('error');
    unblock();
    await commitIn(worktree, 'more.ts');
    const second: Result = await cli(f, ['verify', '--known-red'], worktree, core.env);
    expect(second.code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(1);
    const bases: VerifyRun[] = records(f).filter((run) => run.compares !== undefined);
    expect(bases.map((run) => run.notice)).toEqual(['error', 'pending']);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('an unreachable hc session is recorded as error and verify keeps its result', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    const bin: string = resolve(f.home, 'nohc');
    mkdirSync(bin);
    symlinkSync(process.execPath, resolve(bin, 'bun'));
    symlinkSync(entry, resolve(bin, 'akrogon'));
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    const result: Result = await cli(f, ['verify', '--known-red'], worktree, {
      PATH: `${bin}:${unitBin(f)}:/usr/bin:/bin`,
    });
    expect(result.code).toBe(0);
    expect(result.stderr).toContain('notice: ');
    expect(records(f).find((run) => run.compares !== undefined)?.notice).toBe('error');
  } finally {
    f.clean();
  }
});

test('two simultaneous base runs produce one notice file', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const env: NodeJS.ProcessEnv = core.env;
    const { worktree: w1 } = await callerWorktree(f, 'one');
    const { worktree: w2 } = await callerWorktree(f, 'two');
    await commitIn(w1, 'a.ts');
    await commitIn(w2, 'b.ts');
    const [first, second]: Result[] = await Promise.all([
      cli(f, ['verify', '--known-red'], w1, env),
      cli(f, ['verify', '--known-red'], w2, env),
    ]);
    expect([first.code, second.code]).toEqual([0, 0]);
    expect(noticeFiles(core)).toHaveLength(1);
    const bases: VerifyRun[] = records(f).filter((run) => run.compares !== undefined);
    expect(bases).toHaveLength(2);
    expect(bases.filter((run) => run.notice === 'pending')).toHaveLength(1);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('a pending notice whose file outlives its sending process still covers the unit', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const { leafPath, worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${base}^{tree}`], f.root);
    const log: string = resolve(leafPath, 'red.log');
    writeFileSync(log, '(fail) alpha\n');
    const repo: Repo = readRepo(f.repo, f.root);
    // Written by a process that is gone, on another boot; its file still waits for the window.
    const seeded: VerifyRun = seedRun(f, {
      sha: base,
      tree: baseTree,
      scope: 'leaf',
      compares: 'dead-head',
      notice: 'pending',
      pid: 2 ** 22 + 12345,
      boot_id: 'older-boot',
      commands: verifyCommands(repo.config, 'leaf').map((item) => ({ ...item, exit: 7, log })),
    });
    mkdirSync(noticeFolder(core), { recursive: true });
    writeFileSync(
      resolve(noticeFolder(core), `${noticeId(f.repo, 'main-red', seeded.run)}.json`),
      JSON.stringify({ title: `${f.repo} main red`, body: 'seeded', attention: false }),
    );
    const result: Result = await cli(f, ['verify', '--known-red'], worktree, core.env);
    expect(result.code).toBe(0);
    expect(noticesOf(core)).toEqual([{ title: `${f.repo} main red`, body: 'seeded', attention: false }]);
    const runs: VerifyRun[] = records(f);
    expect(runs.find((run) => run.run === seeded.run)?.notice).toBe('pending');
    expect(runs.filter((run) => run.run !== seeded.run && run.notice !== undefined)).toEqual([]);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('a green on the same revision clears only the earlier main-red incident', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const env: NodeJS.ProcessEnv = core.env;
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'one.ts');
    expect((await cli(f, ['verify', '--known-red'], worktree, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(1);

    const base: string = await command(['git', 'rev-parse', 'origin/main'], f.root);
    greenReceipt(f, base, 'leaf');
    // A fresh red base needs a merge-base past the seeded green row.
    await commitIn(f.root, 'main2.ts');
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const { worktree: w2 } = await callerWorktree(f, 'after');
    await commitIn(w2, 'two.ts');
    expect((await cli(f, ['verify', '--known-red'], w2, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(2);

    await commitIn(w2, 'three.ts');
    expect((await cli(f, ['verify', '--known-red'], w2, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(2);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('a failed base setup does not send a main-red test notice', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    config(f, { setup: 'echo dependency-install-failed; exit 9', checks: { test: 'sh check.sh' } });
    const env: NodeJS.ProcessEnv = core.env;
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    expect((await cli(f, ['verify', '--known-red'], worktree, env)).code).toBe(1);
    const run: VerifyRun = baseRecord(
      f,
      records(f).find((record) => record.sha === head)!,
    );
    expect(run.setup).toBe(9);
    expect(run.end).toBeDefined();
    expect(noticeFiles(core)).toHaveLength(0);
    expect(run.notice).toBeUndefined();
  } finally {
    await core.stop();
    f.clean();
  }
});

// A pass started while the flag-hold file sits in the repo git dir waits in setup, which every
// verify checkout shares; backdating its start inside the record lock gives it a real wall time.
const FLAG_HOLD_SETUP: string =
  'while test -f "$(git rev-parse --git-common-dir)/flag-hold"; do sleep 0.02; done; mkdir -p node_modules';

function flagHoldFile(f: Fixture): string {
  return resolve(f.root, '.git', 'flag-hold');
}

function rawRows(f: Fixture): Record<string, unknown>[] {
  const file: string = resolve(f.root, 'issues/verify-runs.jsonl');
  if (!existsSync(file)) return [];
  const text: string = readFileSync(file, 'utf8').trim();
  return text === ''
    ? []
    : text.split('\n').map((line): Record<string, unknown> => JSON.parse(line) as Record<string, unknown>);
}

function appendRawRow(f: Fixture, row: object): void {
  appendFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), JSON.stringify(row) + '\n');
}

function coreMergeEnv(f: Fixture, core: HcCore): NodeJS.ProcessEnv {
  return { ...core.env, ...fakeAkrogon(f).env, PATH: `${resolve(f.home, 'bin')}:${core.env.PATH}` };
}

async function backdateFlagged(f: Fixture, ms: number): Promise<string> {
  const file: string = resolve(f.root, 'issues/verify-runs.jsonl');
  const lock: string = await recordLock(readRepo(f.repo, f.root));
  const deadline: number = Date.now() + WAIT_MS;
  while (Date.now() < deadline) {
    const run: string | undefined = await withLock(lock, async () => {
      const lines: string[] = existsSync(file)
        ? readFileSync(file, 'utf8')
            .split('\n')
            .filter((line) => line.trim() !== '')
        : [];
      const index: number = lines.findIndex((line) => {
        const row: { scope: string; end?: string } = JSON.parse(line) as { scope: string; end?: string };
        return row.scope === 'merge' && row.end === undefined;
      });
      if (index === -1) return undefined;
      const row = JSON.parse(lines[index]) as { run: string; start: string };
      if (Date.parse(row.start) > Date.now() - ms) row.start = new Date(Date.now() - ms).toISOString();
      lines[index] = JSON.stringify(row);
      writeFileSync(file, lines.join('\n') + '\n');
      return row.run;
    });
    if (run !== undefined) {
      rmSync(flagHoldFile(f), { force: true });
      return run;
    }
    await Bun.sleep(10);
  }
  throw new Error('no open merge run to backdate');
}

test('a flagged merge verify stamps, prints and notifies nothing', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      setup: FLAG_HOLD_SETUP,
      checks: { unit: 'echo unit' },
      grounding: 'none',
    });
    mkdirSync(noticeFolder(core), { recursive: true });
    const seededLog: string = resolve(f.home, 'seeded.log');
    writeFileSync(seededLog, 'x\n');
    const seedRow = (run: string, start: string, end: string, stamp: object): object => ({
      run,
      repo: f.repo,
      leaf: 'seeded',
      sha: 'x',
      tree: 'x',
      scope: 'merge',
      path: '/w',
      pid: 1,
      boot_id: 'b',
      setup: 0,
      commands: [{ name: 'unit', command: 'echo unit', exit: 0, log: seededLog }],
      start,
      end,
      slow: stamp,
    });
    appendRawRow(
      f,
      seedRow('accepted-close', '2026-11-01T00:00:00.000Z', '2026-11-01T00:10:00.000Z', {
        ms: 600000,
        normal_ms: 300000,
        first: { run: 'acc-first', leaf: 'firstleaf' },
        close: 'accepted',
        accepted_notice: 'error',
      }),
    );
    appendRawRow(
      f,
      seedRow('episode-first', '2026-11-02T00:00:00.000Z', '2026-11-02T00:10:00.000Z', {
        ms: 600000,
        normal_ms: 300000,
        first: { run: 'episode-first', leaf: 'firstleaf' },
        notice: 'error',
      }),
    );
    const before: Record<string, unknown>[] = rawRows(f);
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    writeFileSync(flagHoldFile(f), '');
    const pending: Promise<Result> = cli(f, ['verify', '--holder', directHolder(f)], direct, coreMergeEnv(f, core));
    const rowId: string = await backdateFlagged(f, 600000);
    const result: Result = await pending;
    expect(result.code).toBe(0);
    expect(result.stdout).not.toContain('verify slow:');
    expect(noticeFiles(core)).toEqual([]);
    const rows: Record<string, unknown>[] = rawRows(f);
    const fresh: Record<string, unknown> = rows.find((row) => row.run === rowId)!;
    expect('slow' in fresh).toBe(false);
    expect(Object.keys(fresh).sort()).toEqual([
      'boot_id',
      'commands',
      'end',
      'leaf',
      'patch_base',
      'patch_id',
      'path',
      'pid',
      'repo',
      'run',
      'scope',
      'setup',
      'sha',
      'start',
      'test_files',
      'test_lines',
      'tree',
    ]);
    for (const old of before) expect(rows.find((row) => row.run === old.run)).toEqual(old);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('a merge verify with no comparison folds a consumed main-red pending row to shown', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const repo: Repo = readRepo(f.repo, f.root);
    const seededLog: string = resolve(f.home, 'seeded.log');
    writeFileSync(seededLog, 'x\n');
    const seeded: VerifyRun = seedRun(f, {
      scope: 'leaf',
      compares: 'dead-head',
      notice: 'pending',
      commands: verifyCommands(repo.config, 'leaf').map((item) => ({ ...item, exit: 7, log: seededLog })),
    });
    mkdirSync(noticeFolder(core), { recursive: true });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const result: Result = await cli(f, ['verify', '--holder', directHolder(f)], direct, coreMergeEnv(f, core));
    expect(result.code).toBe(0);
    expect(records(f).find((run) => run.run === seeded.run)).toEqual({ ...seeded, notice: 'shown' });
    expect(noticeFiles(core)).toEqual([]);
    const fresh: VerifyRun = records(f).at(-1)!;
    expect(fresh.run).not.toBe(seeded.run);
    expect(fresh.notice).toBeUndefined();
  } finally {
    await core.stop();
    f.clean();
  }
});

// Member receipts: merge_checks members run at the same time in one worktree
// and a red sequential entry records each member blocked without running it.

function directHolder(f: Fixture): string {
  const holder: string = resolve(f.home, 'chart/direct');
  mkdirSync(holder, { recursive: true });
  return holder;
}

async function seen(path: string, ms: number): Promise<boolean> {
  const deadline: number = Date.now() + ms;
  while (Date.now() < deadline) {
    if (existsSync(path)) return true;
    await Bun.sleep(50);
  }
  return existsSync(path);
}

test('merge_checks members start before any ends: a member observes its sibling running', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'overlap');
    mkdirSync(dir);
    const wait = (name: string): string =>
      `for i in $(seq 1 100); do test -e ${dir}/${name}.start && break; sleep 0.05; done;`;
    config(f, {
      checks: { unit: 'echo unit' },
      merge_checks: {
        // m1 starts, sleeps, then sees m2's start before its own end. m2 sees no m1 end.
        m1: `touch ${dir}/m1.start; sleep 0.8; test -e ${dir}/m2.start && touch ${dir}/m1.done`,
        m2: `touch ${dir}/m2.start; test ! -e ${dir}/m1.done`,
      },
    });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const result: Result = await verify(f, ['--holder', directHolder(f)], direct);
    expect(result.code).toBe(0);
    const run: VerifyRun = records(f)[0];
    expect(run.commands.map((item) => [item.name, item.exit])).toEqual([
      ['unit', 0],
      ['m1', 0],
      ['m2', 0],
    ]);
    expect(existsSync(`${dir}/m1.done`)).toBe(true);
    expect(run.commands[1].log).not.toBe(run.commands[2].log);
  } finally {
    f.clean();
  }
});

test('a red merge_checks member does not stop its siblings and every member keeps its own exit and log', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'siblings');
    mkdirSync(dir);
    const wait = (name: string): string =>
      `for i in $(seq 1 100); do test -e ${dir}/${name}.start && break; sleep 0.05; done;`;
    config(f, {
      checks: { unit: 'echo unit' },
      merge_checks: {
        bad: `touch ${dir}/bad.start; echo went-red; exit 4`,
        m1: `touch ${dir}/m1.start; sleep 0.8; touch ${dir}/m1.done; echo m1-done`,
        // m2 exits green only while m1 is still running, so siblings ran at the same time.
        m2: `touch ${dir}/m2.start; ${wait('bad')} test ! -e ${dir}/m1.done && echo m2-done`,
      },
    });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const result: Result = await verify(f, ['--holder', directHolder(f)], direct);
    expect(result.code).toBe(1);
    const run: VerifyRun = records(f)[0];
    expect(run.commands.map((item) => [item.name, item.exit])).toEqual([
      ['unit', 0],
      ['bad', 4],
      ['m1', 0],
      ['m2', 0],
    ]);
    expect(readFileSync(run.commands[2].log, 'utf8')).toContain('m1-done');
    expect(readFileSync(run.commands[3].log, 'utf8')).toContain('m2-done');
    expect(run.commands[1].log).not.toBe(run.commands[2].log);
    expect(typeof run.end).toBe('string');
  } finally {
    f.clean();
  }
});

test('a red checks command blocks every merge_checks member, which is recorded never run and never green', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'blocked');
    mkdirSync(dir);
    config(f, {
      checks: { ok: 'echo ok', bad: 'echo blocked-stage; exit 5' },
      merge_checks: {
        m1: `touch ${dir}/m1.ran; echo m1`,
        m2: `touch ${dir}/m2.ran; echo m2`,
      },
    });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const result: Result = await verify(f, ['--holder', directHolder(f)], direct);
    expect(result.code).toBe(1);
    const run: VerifyRun = records(f)[0];
    expect(run.commands.map((item) => [item.name, item.exit])).toEqual([
      ['ok', 0],
      ['bad', 5],
      ['m1', 5],
      ['m2', 5],
    ]);
    for (const item of run.commands.slice(2)) {
      expect(item.exit).not.toBe(0);
      expect(item.log).toBe(run.commands[1].log);
    }
    expect(readFileSync(run.commands[1].log, 'utf8')).toContain('blocked-stage');
    expect(existsSync(`${dir}/m1.ran`)).toBe(false);
    expect(existsSync(`${dir}/m2.ran`)).toBe(false);
  } finally {
    f.clean();
  }
});

test('a red check outside full blocks every full check, and the fixed tree runs it green past the gate', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'fullskip');
    mkdirSync(dir);
    config(f, {
      checks: {
        suite: `touch ${dir}/suite.ran`,
        quick1: `touch ${dir}/quick1.ran`,
        bad: 'test ! -f broken',
        quick2: `touch ${dir}/quick2.ran`,
      },
      full: ['suite'],
    });
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'broken');
    const result: Result = await verify(f, [], worktree);
    expect(result.code).toBe(1);
    const run: VerifyRun = records(f)[0];
    expect(run.commands.map((item) => item.name)).toEqual(['quick1', 'bad', 'quick2', 'suite']);
    expect(run.commands[0]).toMatchObject({ name: 'quick1', exit: 0 });
    expect(run.commands[1]).toMatchObject({ name: 'bad', exit: 1 });
    expect(run.commands[2]).toMatchObject({ name: 'quick2', exit: 0 });
    expect(run.commands[3]).toMatchObject({ name: 'suite', exit: 1, blocked: 'bad' });
    expect(run.commands[3].log).toBe(run.commands[1].log);
    expect(existsSync(`${dir}/quick1.ran`)).toBe(true);
    expect(existsSync(`${dir}/quick2.ran`)).toBe(true);
    expect(existsSync(`${dir}/suite.ran`)).toBe(false);
    const repo: Repo = readRepo(f.repo, f.root);
    await expect(requireGreenReceipt(repo, head, 'leaf')).rejects.toThrow(`No green leaf verify receipt for ${head}`);

    await command(['git', 'rm', 'broken'], worktree);
    await command(['git', 'commit', '-m', 'fix'], worktree);
    const fixed: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    expect((await verify(f, [], worktree)).code).toBe(0);
    const green: VerifyRun = records(f)[1];
    expect(green.commands.map((item) => [item.name, item.exit])).toEqual([
      ['quick1', 0],
      ['bad', 0],
      ['quick2', 0],
      ['suite', 0],
    ]);
    for (const item of green.commands) expect(item.blocked).toBeUndefined();
    expect(existsSync(`${dir}/suite.ran`)).toBe(true);
    await requireGreenReceipt(repo, fixed, 'leaf');
  } finally {
    f.clean();
  }
});

test('full checks and merge members share the first failing quick check as their blocker', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'first-blocker');
    mkdirSync(dir);
    config(f, {
      checks: {
        suite: `touch ${dir}/suite.ran`,
        quick1: 'exit 4',
        quick2: 'exit 7',
      },
      merge_checks: { member: `touch ${dir}/member.ran` },
      full: ['suite'],
    });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    expect((await verify(f, ['--holder', directHolder(f)], direct)).code).toBe(1);
    const run: VerifyRun = records(f)[0];
    expect(run.commands.map((item) => [item.name, item.exit])).toEqual([
      ['quick1', 4],
      ['quick2', 7],
      ['suite', 4],
      ['member', 4],
    ]);
    for (const item of run.commands.slice(2)) {
      expect(item.blocked).toBe('quick1');
      expect(item.log).toBe(run.commands[0].log);
    }
    expect(existsSync(`${dir}/suite.ran`)).toBe(false);
    expect(existsSync(`${dir}/member.ran`)).toBe(false);
  } finally {
    f.clean();
  }
});

test('a failed setup blocks full checks while other checks record the setup result unblocked', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'setupskip');
    mkdirSync(dir);
    config(f, {
      setup: 'exit 9',
      checks: { quick: 'echo quick', suite: `touch ${dir}/suite.ran` },
      full: ['suite'],
    });
    const { worktree } = await callerWorktree(f);
    const sha: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    expect((await verify(f, [], worktree)).code).toBe(1);
    const run: VerifyRun = records(f)[0];
    expect(run.setup).toBe(9);
    expect(run.commands).toHaveLength(2);
    expect(run.commands[0]).toMatchObject({ name: 'quick', exit: 9 });
    expect(run.commands[0].blocked).toBeUndefined();
    expect(run.commands[1]).toMatchObject({ name: 'suite', exit: 9, blocked: 'setup' });
    expect(run.commands[1].log).toBe(run.commands[0].log);
    expect(existsSync(`${dir}/suite.ran`)).toBe(false);
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), sha, 'leaf')).rejects.toThrow(
      `No green leaf verify receipt for ${sha}`,
    );
  } finally {
    f.clean();
  }
});

test('a red full check never blocks a later full check, while the merge members stay blocked', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'fullpair');
    mkdirSync(dir);
    config(f, {
      checks: {
        quick: `touch ${dir}/quick.ran`,
        suite1: `touch ${dir}/s1.ran; exit 4`,
        suite2: `touch ${dir}/s2.ran`,
      },
      merge_checks: { member: `touch ${dir}/member.ran; echo member` },
      full: ['suite1', 'suite2'],
    });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    const sha: string = await commitIn(direct, 'code.ts');
    const result: Result = await verify(f, ['--holder', directHolder(f)], direct);
    expect(result.code).toBe(1);
    const run: VerifyRun = records(f)[0];
    expect(run.commands.map((item) => [item.name, item.exit])).toEqual([
      ['quick', 0],
      ['suite1', 4],
      ['suite2', 0],
      ['member', 4],
    ]);
    expect(run.commands[3]).toMatchObject({ blocked: 'suite1' });
    expect(run.commands[3].log).toBe(run.commands[1].log);
    expect(run.commands[2].blocked).toBeUndefined();
    expect(existsSync(`${dir}/s2.ran`)).toBe(true);
    expect(existsSync(`${dir}/member.ran`)).toBe(false);
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), sha, 'merge')).rejects.toThrow(
      `No green merge verify receipt for ${sha}`,
    );
  } finally {
    f.clean();
  }
});

test('a thrown member leaves the run incomplete and the worktree stands until every sibling settles', async () => {
  const f: Fixture = await fixture();
  let child: Bun.Subprocess | undefined;
  try {
    const dir: string = resolve(f.home, 'thrown');
    mkdirSync(dir);
    config(f, {
      checks: {},
      merge_checks: {
        m1: `touch ${dir}/m1.start; sleep 1.0; touch ${dir}/m1.done`,
        m2: `touch ${dir}/m2.start; sleep 2.5; git rev-parse --git-dir >/dev/null && touch ${dir}/m2.done`,
      },
    });
    const { worktree } = await callerWorktree(f, 'caller', {
      phase: 'merge',
      batch: {
        attempt: 'att-throw',
        built_on: await command(['git', 'rev-parse', 'HEAD'], f.root),
        holder: { base: 'x', head: 'x' },
        applied: true,
      },
    });
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      ...fakeAkrogon(f).env,
      HOME: f.home,
      AKROGON_HOME: f.home,
      AKROGON_RUN: '',
      HERDR_PANE_ID: '',
    };
    const spawned = spawnFiles([process.execPath, entry, 'verify', '--attempt', 'att-throw'], {
      cwd: worktree,
      env,
    });
    child = spawned.child;
    const captured = spawned.captured;
    expect(await seen(`${dir}/m1.start`, WAIT_MS)).toBe(true);
    // A concurrent m2 starts while m1 still sleeps; a sequential m2 starts only after m1 ends.
    const overlapped: boolean = await seen(`${dir}/m2.start`, 300);
    if (!overlapped && child !== undefined) killTree(child);
    expect(overlapped).toBe(true);
    rmSync(resolve(f.root, 'issues/open/issue'), { recursive: true, force: true });
    const done: SpawnResult = await finishCaptured(child, captured);
    expect(done.code ?? 1).not.toBe(0);
    const run: VerifyRun = records(f)[0];
    expect(run.end).toBeUndefined();
    expect(existsSync(`${dir}/m1.done`)).toBe(true);
    expect(await seen(`${dir}/m2.done`, WAIT_MS)).toBe(true);
    expect(existsSync(run.path)).toBe(false);
  } finally {
    if (child !== undefined && child.exitCode === null) killTree(child);
    f.clean();
  }
});

test('a same-tree retry re-executes every unblocked command and writes no reused entry', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'rerun');
    mkdirSync(dir);
    config(f, {
      checks: { first: `echo x >> ${dir}/first.count`, bad: 'echo bad; exit 7', after: `echo x >> ${dir}/after.count` },
      merge_checks: { member: `touch ${dir}/member.ran` },
    });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const holder: string = directHolder(f);
    expect((await verify(f, ['--holder', holder], direct)).code).toBe(1);
    expect((await verify(f, ['--holder', holder], direct)).code).toBe(1);
    const second: VerifyRun = records(f)[1];
    expect(second.commands.map((item) => [item.name, item.exit])).toEqual([
      ['first', 0],
      ['bad', 7],
      ['after', 0],
      ['member', 7],
    ]);
    for (const item of second.commands) expect(item).not.toHaveProperty('reused');
    expect(second.commands[3]).toMatchObject({ blocked: 'bad' });
    expect(second.commands[3].log).toBe(second.commands[1].log);
    expect(readFileSync(`${dir}/first.count`, 'utf8').trim().split('\n')).toHaveLength(2);
    expect(readFileSync(`${dir}/after.count`, 'utf8').trim().split('\n')).toHaveLength(2);
    expect(existsSync(`${dir}/member.ran`)).toBe(false);
  } finally {
    f.clean();
  }
});

test('a same-tree retry re-executes every merge member and writes no reused entry', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'partial');
    mkdirSync(dir);
    config(f, {
      checks: { unit: `echo x >> ${dir}/unit.count` },
      merge_checks: {
        m1: `echo x >> ${dir}/m1.count; exit 7`,
        m2: `echo x >> ${dir}/m2.count`,
      },
    });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const holder: string = directHolder(f);
    expect((await verify(f, ['--holder', holder], direct)).code).toBe(1);
    expect((await verify(f, ['--holder', holder], direct)).code).toBe(1);
    const second: VerifyRun = records(f)[1];
    expect(second.commands.map((item) => item.exit)).toEqual([0, 7, 0]);
    for (const item of second.commands) expect(item).not.toHaveProperty('reused');
    expect(readFileSync(`${dir}/unit.count`, 'utf8').trim().split('\n')).toHaveLength(2);
    expect(readFileSync(`${dir}/m1.count`, 'utf8').trim().split('\n')).toHaveLength(2);
    expect(readFileSync(`${dir}/m2.count`, 'utf8').trim().split('\n')).toHaveLength(2);
  } finally {
    f.clean();
  }
});

test('an incomplete or failed-setup run never satisfies the receipt, which a fresh pass records without reused entries', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'incomplete');
    mkdirSync(dir);
    config(f, { checks: { unit: `echo x >> ${dir}/unit.count` } });
    const { worktree } = await callerWorktree(f);
    const sha: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const holderLog: string = resolve(f.root, 'issues/open/issue/caller/seeded.log');
    mkdirSync(dirname(holderLog), { recursive: true });
    writeFileSync(holderLog, 'seeded\n');
    seedRun(f, {
      sha,
      tree,
      scope: 'leaf',
      end: undefined,
      commands: verifyCommands(readRepo(f.repo, f.root).config, 'leaf').map((item) => ({
        ...item,
        exit: 0,
        log: holderLog,
      })),
    });
    seedRun(f, {
      sha,
      tree,
      scope: 'leaf',
      setup: 3,
      commands: verifyCommands(readRepo(f.repo, f.root).config, 'leaf').map((item) => ({
        ...item,
        exit: 0,
        log: holderLog,
      })),
    });
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), sha, 'leaf')).rejects.toThrow(
      `No green leaf verify receipt for ${sha}`,
    );
    expect((await verify(f, [], worktree)).code).toBe(0);
    const run: VerifyRun = records(f)[2];
    for (const item of run.commands) expect(item).not.toHaveProperty('reused');
    expect(readFileSync(`${dir}/unit.count`, 'utf8').trim().split('\n')).toHaveLength(1);
  } finally {
    f.clean();
  }
});

test('changing one command text reruns every command in the next pass', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = resolve(f.home, 'texts');
    mkdirSync(dir);
    config(f, {
      checks: { one: `echo x >> ${dir}/one.count`, two: `echo x >> ${dir}/two.count` },
    });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(0);
    config(f, {
      checks: { one: `echo changed >> ${dir}/one.count`, two: `echo x >> ${dir}/two.count` },
    });
    expect((await verify(f, [], worktree)).code).toBe(0);
    const second: VerifyRun = records(f)[1];
    expect(second.commands.map((item) => item.exit)).toEqual([0, 0]);
    for (const item of second.commands) expect(item).not.toHaveProperty('reused');
    expect(readFileSync(`${dir}/one.count`, 'utf8').trim().split('\n')).toHaveLength(2);
    expect(readFileSync(`${dir}/two.count`, 'utf8').trim().split('\n')).toHaveLength(2);
  } finally {
    f.clean();
  }
});

test('the receipt schema accepts both old entries and entries carrying a reused source run', async () => {
  const f: Fixture = await fixture();
  try {
    const { worktree } = await callerWorktree(f);
    const sha: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const log: string = resolve(f.root, 'issues/open/issue/caller/seeded.log');
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, 'seeded\n');
    const old: VerifyRun = seedRun(f, {
      sha,
      tree,
      scope: 'leaf',
      commands: [{ name: 'old', command: 'old', exit: 0, log }],
    });
    seedRun(f, {
      sha,
      tree,
      scope: 'leaf',
      commands: [{ name: 'new', command: 'new', exit: 0, log, reused: old.run } as VerifyRun['commands'][number]],
    });
    expect(readFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), 'utf8').trim().split('\n')).toHaveLength(2);
    expect(records(f)[1].commands[0]).toMatchObject({ reused: old.run });
  } finally {
    f.clean();
  }
});

test('requireGreenReceipt refuses rows green only across different runs on one tree', async () => {
  const f: Fixture = await fixture();
  try {
    const { worktree } = await callerWorktree(f);
    const sha: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const log: string = resolve(f.root, 'issues/open/issue/caller/seeded.log');
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, 'seeded\n');
    config(f, { checks: { c1: 'echo c1' }, merge_checks: { m1: 'echo m1' } });
    const repo: Repo = readRepo(f.repo, f.root);
    const rowA: VerifyRun = seedRun(f, {
      sha,
      tree,
      scope: 'merge',
      end: '2026-10-24T21:00:00.000Z',
      commands: [
        { name: 'c1', command: 'echo c1', exit: 0, log },
        { name: 'm1', command: 'echo m1', exit: 7, log },
      ],
    });
    const rowB: VerifyRun = seedRun(f, {
      sha,
      tree,
      scope: 'merge',
      end: '2026-10-24T22:00:00.000Z',
      commands: [
        { name: 'c1', command: 'echo c1', exit: 7, log },
        { name: 'm1', command: 'echo m1', exit: 0, log },
      ],
    });
    await expect(requireGreenReceipt(repo, sha, 'merge')).rejects.toThrow(`No green merge verify receipt for ${sha}`);
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], worktree);
    const result: Result = await cli(f, ['verify', '--holder', directHolder(f)], direct, fakeAkrogon(f).env);
    expect(result.code).toBe(0);
    const fresh: VerifyRun = records(f).find((run) => run.run !== rowA.run && run.run !== rowB.run)!;
    for (const item of fresh.commands) expect(item.reused).toBeUndefined();
    await requireGreenReceipt(repo, sha, 'merge');
  } finally {
    f.clean();
  }
});

// Members fail through a script whose fail names ride the shared `failure`
// file, so the base tree fails the same member the head does.
async function memberFailureScript(f: Fixture): Promise<void> {
  writeFileSync(resolve(f.root, 'check.sh'), 'name=$(cat failure); echo "(fail) $name"; exit 7\n');
  writeFileSync(resolve(f.root, 'failure'), 'alpha\n');
  yaml(resolve(f.root, 'issues/config.yaml'), {
    checks: { unit: 'echo unit' },
    merge_checks: { member: 'sh check.sh' },
    grounding: 'none',
  });
  await command(['git', 'add', '.'], f.root);
  await command(['git', 'commit', '-m', 'add failing member'], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
}

// A nameless merge member fails through a script with no `(fail)` line, so the
// base tree fails the same member the head does.
async function namelessMemberFailureScript(f: Fixture): Promise<void> {
  writeFileSync(resolve(f.root, 'check.sh'), 'echo member-exploded; exit 7\n');
  yaml(resolve(f.root, 'issues/config.yaml'), {
    checks: { unit: 'echo unit' },
    merge_checks: { member: 'sh check.sh' },
    grounding: 'none',
  });
  await command(['git', 'add', '.'], f.root);
  await command(['git', 'commit', '-m', 'add nameless failing member'], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
}

test('known-red passes when the red head member is covered by a fresh base run that fails the same names', async () => {
  const f: Fixture = await fixture();
  try {
    await memberFailureScript(f);
    const { leafPath, worktree } = await callerWorktree(f, 'caller', {
      phase: 'merge',
      batch: { attempt: 'att-kr', built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
    });
    const head: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const holderLog: string = resolve(leafPath, 'implementation/seeded.log');
    mkdirSync(dirname(holderLog), { recursive: true });
    writeFileSync(holderLog, '(fail) alpha\n');
    const blocked: string = resolve(leafPath, 'implementation/blocked.log');
    writeFileSync(blocked, 'blocked\n');
    // unit is green on the head in its own earlier run; the red member is held by the newest red run.
    seedRun(f, {
      sha: head,
      tree,
      scope: 'merge',
      end: '2026-10-24T21:00:00.000Z',
      commands: [
        { name: 'unit', command: 'echo unit', exit: 0, log: holderLog },
        { name: 'member', command: 'sh check.sh', exit: 5, log: blocked },
      ],
    });
    const redHead: VerifyRun = seedRun(f, {
      sha: head,
      tree,
      scope: 'merge',
      end: '2026-10-24T22:00:00.000Z',
      commands: [
        { name: 'unit', command: 'echo unit', exit: 0, log: holderLog },
        { name: 'member', command: 'sh check.sh', exit: 7, log: holderLog },
      ],
    });
    const result: Result = await verify(f, ['--attempt', 'att-kr', '--known-red'], worktree);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`verify known-red ${head}: pass`);
    const baseRun: VerifyRun | undefined = records(f).find((run) => run.compares === redHead.run);
    expect(baseRun).toBeDefined();
    expect(baseRun!.sha).toBe(base);
    const unit: VerifyRun['commands'][number] = baseRun!.commands.find((item) => item.name === 'unit')!;
    expect(unit).toMatchObject({ exit: 0 });
    expect(unit).not.toHaveProperty('reused');
    const member: VerifyRun['commands'][number] = baseRun!.commands.find((item) => item.name === 'member')!;
    expect(member).toMatchObject({ exit: 7 });
    expect(member).not.toHaveProperty('reused');
    expect(readFileSync(member.log, 'utf8')).toContain('(fail) alpha');
    await requireGreenReceipt(readRepo(f.repo, f.root), head, 'merge');
  } finally {
    f.clean();
  }
});

test('known-red covers a red merge member naming no test when its base run also names none', async () => {
  const f: Fixture = await fixture();
  try {
    await namelessMemberFailureScript(f);
    const { worktree } = await callerWorktree(f, 'caller', {
      phase: 'merge',
      batch: { attempt: 'att-knr', built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
    });
    const head: string = await commitIn(worktree, 'code.ts');
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const result: Result = await verify(f, ['--attempt', 'att-knr', '--known-red'], worktree);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`verify known-red ${head}: pass`);
    const runs: VerifyRun[] = records(f);
    const headRun: VerifyRun | undefined = runs.find((run) => run.sha === head && run.compares === undefined);
    const baseRun: VerifyRun | undefined = runs.find((run) => run.compares === headRun?.run);
    expect(baseRun?.sha).toBe(base);
    expect(baseRun?.commands.find((item) => item.name === 'member')).toMatchObject({ exit: 7 });
    await requireGreenReceipt(readRepo(f.repo, f.root), head, 'merge');
  } finally {
    f.clean();
  }
});

test('verify --known-red runs no base pass when the base tree holds a whole-green row and refuses the red head', async () => {
  const f: Fixture = await fixture();
  try {
    await memberFailureScript(f);
    const { leafPath, worktree } = await callerWorktree(f, 'caller', {
      phase: 'merge',
      batch: { attempt: 'att-kref', built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
    });
    const head: string = await commitIn(worktree, 'code.ts');
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${base}^{tree}`], f.root);
    const holderLog: string = resolve(leafPath, 'implementation/seeded.log');
    mkdirSync(dirname(holderLog), { recursive: true });
    writeFileSync(holderLog, '(fail) alpha\n');
    seedRun(f, {
      sha: base,
      tree: baseTree,
      scope: 'merge',
      commands: verifyCommands(readRepo(f.repo, f.root).config, 'merge').map((item) => ({
        ...item,
        exit: 0,
        log: holderLog,
      })),
    });
    const result: Result = await verify(f, ['--attempt', 'att-kref', '--known-red'], worktree);
    expect(result.code).toBe(1);
    expect(result.stdout).toContain('fail');
    expect(records(f).some((run) => run.compares !== undefined)).toBe(false);
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), head, 'merge')).rejects.toThrow(
      'No green merge verify receipt',
    );
  } finally {
    f.clean();
  }
});

test('verify --known-red runs no base pass on a whole-green base and fails like the gate', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    greenReceipt(f, base, 'leaf');
    const result: Result = await verify(f, ['--known-red'], worktree);
    expect(result.code).toBe(1);
    expect(result.stdout).toContain(`verify known-red ${head}: fail`);
    const runs: VerifyRun[] = records(f);
    expect(runs).toHaveLength(2);
    expect(runs.filter((run) => run.compares !== undefined)).toHaveLength(0);
    expect(runs.find((run) => run.sha === head)?.commands[0].exit).toBe(7);
    await expect(requireGreenReceipt(readRepo(f.repo, f.root), head, 'leaf')).rejects.toThrow(
      `No green leaf verify receipt for ${head}`,
    );
  } finally {
    f.clean();
  }
});

test('a blocked merge member needs no known-red cover and gives no flaky observation', async () => {
  const f: Fixture = await fixture();
  try {
    const marker: string = resolve(f.home, 'member.ran');
    const member: string = `touch ${marker}`;
    config(f, {
      checks: { cheap: 'echo "(fail) alpha"; exit 1' },
      merge_checks: { member },
    });
    const { worktree } = await callerWorktree(f, 'caller', {
      phase: 'merge',
      batch: { attempt: 'att-blocked', built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
    });
    const head: string = await commitIn(worktree, 'code.ts');
    const env: NodeJS.ProcessEnv = { ...noticeEnv(f), ...fakeAkrogon(f).env };
    const result: Result = await cli(f, ['verify', '--attempt', 'att-blocked', '--known-red'], worktree, env);
    expect(existsSync(marker)).toBe(false);
    expect(result.code).toBe(0);
    await requireGreenReceipt(readRepo(f.repo, f.root), head, 'merge');
    config(f, { checks: { cheap: 'echo cheap' }, merge_checks: { member } });
    expect((await cli(f, ['verify', '--attempt', 'att-blocked'], worktree, env)).code).toBe(0);
    expect(existsSync(marker)).toBe(true);
    expect(await flakyLines(readRepo(f.repo, f.root), records(f))).toEqual([]);
  } finally {
    f.clean();
  }
});

test('merge verification accepts same-tree receipts and links a cross-scope known-red pair', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], worktree);
    const holder: string = resolve(f.root, 'issues/chart/demo/direct');
    mkdirSync(holder, { recursive: true });
    const env: NodeJS.ProcessEnv = { ...noticeEnv(f), ...fakeAkrogon(f).env };
    expect((await cli(f, ['verify'], worktree, env)).code).toBe(0);
    const leaf: VerifyRun = records(f)[0];
    const reused: Result = await cli(f, ['verify', '--holder', holder], direct, env);
    expect(reused.code).toBe(0);
    const tree: string = await command(['git', 'rev-parse', `${head}^{tree}`], f.root);
    expect(reused.stdout).toContain(`reuse receipt ${leaf.run} tree=${tree}`);
    expect(records(f)).toHaveLength(1);
    await requireGreenReceipt(readRepo(f.repo, f.root), head, 'merge');

    config(f, { checks: { unit: 'echo "(fail) alpha"; exit 1' } });
    expect((await cli(f, ['verify'], worktree, env)).code).toBe(1);
    const redLeaf: VerifyRun = records(f)[1];
    const knownRed: Result = await cli(f, ['verify', '--holder', holder, '--known-red'], direct, env);
    expect(knownRed.code).toBe(0);
    expect(knownRed.stdout).toContain(`verify known-red ${head}: pass`);
    const runs: VerifyRun[] = records(f);
    expect(runs).toHaveLength(3);
    expect(runs[2].compares).toBe(redLeaf.run);
    expect(runs.filter((run) => run.compares === undefined).map((run) => run.run)).toEqual([leaf.run, redLeaf.run]);
    await requireGreenReceipt(readRepo(f.repo, f.root), head, 'merge');
  } finally {
    f.clean();
  }
});

test('a merge-only command the leaf row lacks runs at merge verify and the gate needs the resulting row', async () => {
  const f: Fixture = await fixture();
  try {
    const marker: string = resolve(f.home, 'member.ran');
    config(f, { checks: { unit: 'echo unit' }, merge_checks: { member: `touch ${marker}` } });
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const repo: Repo = readRepo(f.repo, f.root);
    expect((await verify(f, [], worktree)).code).toBe(0);
    const leafRow: VerifyRun = records(f)[0];
    expect(leafRow.commands.map((item) => item.name)).toEqual(['unit']);
    await expect(requireGreenReceipt(repo, head, 'merge')).rejects.toThrow(`No green merge verify receipt for ${head}`);
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], worktree);
    const result: Result = await verify(f, ['--holder', directHolder(f)], direct);
    expect(result.code).toBe(0);
    expect(existsSync(marker)).toBe(true);
    const runs: VerifyRun[] = records(f);
    expect(runs).toHaveLength(2);
    const mergeRow: VerifyRun = runs[1];
    expect(mergeRow.commands.find((item) => item.name === 'member')).toMatchObject({ exit: 0 });
    expect(mergeRow.commands.find((item) => item.name === 'member')).not.toHaveProperty('reused');
    const unit: VerifyRun['commands'][number] = mergeRow.commands.find((item) => item.name === 'unit')!;
    expect(unit).toMatchObject({ exit: 0 });
    expect(unit).not.toHaveProperty('reused');
    await requireGreenReceipt(repo, head, 'merge');
  } finally {
    f.clean();
  }
});

test('a leaf-scope green on main resolves a merge-scope main-red unit and re-notifies on recurrence', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const env: NodeJS.ProcessEnv = core.env;
    const { worktree: w1 } = await callerWorktree(f, 'one', {
      phase: 'merge',
      batch: { attempt: 'att-1', built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
    });
    await commitIn(w1, 'a.ts');
    expect((await cli(f, ['verify', '--attempt', 'att-1', '--known-red'], w1, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(1);

    // The fix lands on main through a leaf-scope green on the landed commit.
    const { worktree: wOk } = await callerWorktree(f, 'fixer');
    writeFileSync(resolve(wOk, 'check.sh'), 'echo ok; exit 0\n');
    await command(['git', 'add', 'check.sh'], wOk);
    await command(['git', 'commit', '-m', 'fix the check'], wOk);
    expect((await cli(f, ['verify'], wOk, env)).code).toBe(0);
    await command(['git', 'push', 'origin', 'HEAD:main'], wOk);
    await command(['git', 'merge', '--ff-only', 'origin/main'], f.root);
    writeFileSync(resolve(f.root, 'check.sh'), 'name=$(cat failure); echo "(fail) $name"; exit 7\n');
    await command(['git', 'add', 'check.sh'], f.root);
    await command(['git', 'commit', '-m', 'break alpha again'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);

    const { worktree: w3 } = await callerWorktree(f, 'after', {
      phase: 'merge',
      batch: { attempt: 'att-2', built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
    });
    const head3: string = await commitIn(w3, 'new.ts');
    expect((await cli(f, ['verify', '--attempt', 'att-2', '--known-red'], w3, env)).code).toBe(0);
    expect(noticeFiles(core)).toHaveLength(2);
    const second: VerifyRun | undefined = records(f).find((run) => run.sha === head3);
    expect(baseRecord(f, second!).notice).toBe('pending');
  } finally {
    await core.stop();
    f.clean();
  }
});

// The entry's stored list, absent until the field lands; reads through the parsed row only.
function failuresOf(item: VerifyRun['commands'][number]): string[] | undefined {
  return (item as { failures?: string[] }).failures;
}

// A red command entry stores its log's names at write time; setup-copied, blocked and green
// entries store none.
test('a red check stores its failure names while green, blocked and setup-failed entries store none', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    // Setup failed: every entry copies the setup exit and log, none is a checked run.
    config(f, {
      setup: 'exit 9',
      checks: { red: 'sh check.sh', ok: 'echo ok', full1: 'echo full' },
      full: ['full1'],
    });
    const { worktree } = await callerWorktree(f);
    expect((await verify(f, [], worktree)).code).toBe(1);
    const setupRow: VerifyRun = records(f).at(-1)!;
    expect(setupRow.setup).toBe(9);
    expect(setupRow.commands.map((item) => [item.name, item.exit])).toEqual([
      ['red', 9],
      ['ok', 9],
      ['full1', 9],
    ]);
    for (const item of setupRow.commands) expect(item).not.toHaveProperty('failures');

    // The red check's own run stores its names; the green check and the blocked full check store none.
    config(f, {
      checks: { red: 'sh check.sh', ok: 'echo ok', full1: 'echo full' },
      full: ['full1'],
    });
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(1);
    const run: VerifyRun = records(f).at(-1)!;
    const [red, ok, blocked] = run.commands;
    expect([red.name, red.exit]).toEqual(['red', 7]);
    expect(failuresOf(red)).toEqual(['alpha']);
    expect(ok).toMatchObject({ name: 'ok', exit: 0 });
    expect(ok).not.toHaveProperty('failures');
    expect(blocked).toMatchObject({ name: 'full1', exit: 7, blocked: 'red' });
    expect(blocked).not.toHaveProperty('failures');
    for (const item of run.commands) expect(failuresOf(item) ?? []).not.toContain('(log gone)');
  } finally {
    f.clean();
  }
});

test('a red merge_checks member stores its script name while blocked members store none', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, {
      checks: { cheap: 'echo cheap' },
      merge_checks: {
        member: 'name=$(cat failure); echo "wrap | $name | Exited with code 7"; exit 7',
        later: 'echo later; exit 8',
      },
    });
    writeFileSync(resolve(f.root, 'failure'), 't:m\n');
    await command(['git', 'add', 'failure'], f.root);
    await command(['git', 'commit', '-m', 'add member name'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const { worktree } = await callerWorktree(f, 'caller', {
      phase: 'merge',
      batch: { attempt: 'att-store', built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
    });
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-store'], worktree)).code).toBe(1);
    const run: VerifyRun = records(f).at(-1)!;
    const member: VerifyRun['commands'][number] = run.commands.find((item) => item.name === 'member')!;
    expect(member).toMatchObject({ exit: 7 });
    expect(failuresOf(member)).toEqual(['(script) t:m']);
    expect(member).not.toHaveProperty('blocked');
    const later: VerifyRun['commands'][number] = run.commands.find((item) => item.name === 'later')!;
    expect(later).toMatchObject({ exit: 8 });
    expect(failuresOf(later)).toEqual(['(no test name)']);
    // A red sequential check blocks every member: the copies store none.
    config(f, {
      checks: { cheap: 'echo blocked', red: 'echo "(fail) gamma"; exit 7' },
      merge_checks: { member: 'echo member' },
    });
    await commitIn(worktree, 'other.ts');
    expect((await verify(f, ['--attempt', 'att-store'], worktree)).code).toBe(1);
    const second: VerifyRun = records(f).at(-1)!;
    const redMember: VerifyRun['commands'][number] | undefined = second.commands.find((item) => item.name === 'red');
    expect(redMember).toMatchObject({ exit: 7 });
    expect(failuresOf(redMember!)).toEqual(['gamma']);
    const copiedMember: VerifyRun['commands'][number] = second.commands.find((item) => item.name === 'member')!;
    expect(copiedMember).toMatchObject({ exit: 7, blocked: 'red' });
    expect(copiedMember).not.toHaveProperty('failures');
  } finally {
    f.clean();
  }
});

test('the receipt schema rejects an empty or duplicated failures list while accepting a stored list', async () => {
  const command = {
    name: 'test',
    command: 'bun test',
    exit: 7,
    log: '/tmp/x.log',
  };
  const row = (list: string[] | undefined): object => ({
    run: 'r1',
    repo: 'repo',
    leaf: 'leaf',
    sha: 's',
    tree: 't',
    scope: 'leaf',
    path: '/tmp/x',
    pid: 1,
    boot_id: 'b',
    setup: 0,
    commands: [{ ...command, ...(list === undefined ? {} : { failures: list }) }],
    start: '2026-11-11T00:00:00.000Z',
    end: '2026-11-11T01:00:00.000Z',
  });
  expect(verifyRunSchema.safeParse(row(['alpha', 'beta'])).success).toBe(true);
  expect(verifyRunSchema.safeParse(row(undefined)).success).toBe(true);
  expect(verifyRunSchema.safeParse(row([])).success).toBe(false);
  expect(verifyRunSchema.safeParse(row(['alpha', 'alpha'])).success).toBe(false);
});

// Stored names answer for an earlier red row whose log is gone: the same unit stays covered by its
// unresolved notice, a different name still reports.
test('a stored name keeps an unresolved main-red covered after its log is gone while a different name reports', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    await failureScript(f, 'alpha');
    const { leafPath, worktree } = await callerWorktree(f);
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${base}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const goneLog: string = resolve(leafPath, 'red-gone.log');
    const seeded: VerifyRun = seedRun(f, {
      sha: base,
      tree: baseTree,
      scope: 'leaf',
      compares: 'earlier-head',
      notice: 'pending',
      start: '2026-11-01T00:00:00.000Z',
      end: '2026-11-01T01:00:00.000Z',
      commands: verifyCommands(repo.config, 'leaf').map((item) => ({
        ...item,
        exit: 7,
        log: goneLog,
        failures: ['alpha'],
      })),
    });
    mkdirSync(noticeFolder(core), { recursive: true });
    writeFileSync(
      resolve(noticeFolder(core), `${noticeId(f.repo, 'main-red', seeded.run)}.json`),
      JSON.stringify({ title: `${f.repo} main red`, body: 'seeded alpha', attention: false }),
    );
    await commitIn(worktree, 'code.ts');
    // The fresh base run fails alpha too; the seeded row's stored name covers it, log or not.
    const first: Result = await cli(f, ['verify', '--known-red'], worktree, core.env);
    expect(first.code).toBe(0);
    expect(noticesOf(core)).toHaveLength(1);
    expect(noticesOf(core)[0].body).toBe('seeded alpha');
    const freshBase: VerifyRun[] = records(f).filter((run) => run.compares !== undefined && run.run !== seeded.run);
    expect(freshBase).toHaveLength(1);
    expect(freshBase[0].notice).toBeUndefined();

    // A different name on main reports a new red; the stored alpha is no cover for beta.
    // The base run checks out the head's merge-base, so only a head branched after the beta
    // push makes a base run print beta.
    writeFileSync(resolve(f.root, 'failure'), 'beta\n');
    await command(['git', 'add', 'failure'], f.root);
    await command(['git', 'commit', '-m', 'beta on main'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const { worktree: afterBeta } = await callerWorktree(f, 'after-beta');
    await commitIn(afterBeta, 'later.ts');
    const second: Result = await cli(f, ['verify', '--known-red'], afterBeta, core.env);
    expect(second.code).toBe(0);
    expect(noticesOf(core)).toHaveLength(2);
    const fresh: { title: string; body: string; attention: boolean } | undefined = noticesOf(core).find(
      (notice) => notice.body !== 'seeded alpha',
    );
    expect(fresh?.body).toContain('beta');
    const betaBase: VerifyRun[] = records(f).filter(
      (run) => run.compares !== undefined && run.run !== seeded.run && run.notice === 'pending',
    );
    expect(betaBase).toHaveLength(1);
  } finally {
    await core.stop();
    f.clean();
  }
});

// The receipt gate reads stored names before any log: a closed leaf's deleted head or base log
// still satisfies it when both rows store the same names.
test('stored names satisfy the receipt when a linked head or base log is gone', async () => {
  const f: Fixture = await fixture();
  try {
    const { leafPath, worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const base: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${base}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const cmds: { name: string; command: string }[] = verifyCommands(repo.config, 'leaf');
    const headLog: string = resolve(leafPath, 'check-test-head.log');
    const baseLog: string = resolve(leafPath, 'check-test-base.log');
    writeFileSync(headLog, '(fail) alpha\n');
    writeFileSync(baseLog, '(fail) alpha\n');
    const headRun: VerifyRun = seedRun(f, {
      sha: head,
      tree,
      scope: 'leaf',
      commands: cmds.map((item) => ({ ...item, exit: 7, log: headLog, failures: ['alpha'] })),
    });
    seedRun(f, {
      sha: base,
      tree: baseTree,
      scope: 'leaf',
      compares: headRun.run,
      commands: cmds.map((item) => ({ ...item, exit: 7, log: baseLog, failures: ['alpha'] })),
    });
    const size: number = records(f).length;
    // Both logs present: the stored-equal pair satisfies the gate exactly as its logs do.
    await requireGreenReceipt(repo, head, 'leaf');
    rmSync(headLog);
    await requireGreenReceipt(repo, head, 'leaf');
    rmSync(baseLog);
    await requireGreenReceipt(repo, head, 'leaf');
    expect(records(f)).toHaveLength(size);
  } finally {
    f.clean();
  }
});

// `verify --known-red` passes on a gone head log when the recorded pair stores equal names.
test('verify --known-red passes a gone head log whose row stores the same names as its base', async () => {
  const f: Fixture = await fixture();
  try {
    await failureScript(f, 'alpha');
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const pass: Result = await verify(f, ['--known-red'], worktree);
    expect(pass.code).toBe(0);
    const headRun: VerifyRun = records(f).find((run) => run.compares === undefined)!;
    const baseRun: VerifyRun = baseRecord(f, headRun);
    expect(failuresOf(headRun.commands[0])).toEqual(['alpha']);
    expect(failuresOf(baseRun.commands[0])).toEqual(['alpha']);
    rmSync(headRun.commands[0].log);
    const size: number = records(f).length;
    const result: Result = await verify(f, ['--known-red'], worktree);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`verify known-red ${head}: pass`);
    expect(records(f).length).toBeGreaterThan(size);
  } finally {
    f.clean();
  }
});

// The chained scenario criterion 2 names: a verify-written red run flips to green on the same
// tree, its log is gone, and `akrogon flaky` still reports the stored name.
test('a verify-written red run flips to green on the same tree and flaky reports the stored name after its log is gone', async () => {
  const f: Fixture = await fixture();
  try {
    const flip: string = resolve(f.home, 'pass');
    writeFileSync(resolve(f.root, 'check.sh'), `test -e ${flip} || { echo "(fail) alpha"; exit 7; }\n`);
    config(f, { checks: { test: 'sh check.sh' } });
    await command(['git', 'add', 'check.sh', 'issues/config.yaml'], f.root);
    await command(['git', 'commit', '-m', 'add flip check'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    const redResult: Result = await verify(f, [], worktree);
    expect(redResult.code).toBe(1);
    const redRun: VerifyRun = records(f).at(-1)!;
    expect(redRun.commands[0].exit).toBe(7);
    writeFileSync(flip, '\n');
    const greenResult: Result = await verify(f, [], worktree);
    expect(greenResult.code).toBe(0);
    const runs: VerifyRun[] = records(f);
    const greenRun: VerifyRun = runs.at(-1)!;
    expect(greenRun.tree).toBe(redRun.tree);
    expect(greenRun.commands[0].exit).toBe(0);
    rmSync(redRun.commands[0].log);
    const repo: Repo = readRepo(f.repo, f.root);
    expect(await flakyLines(repo, runs)).toEqual([{ name: 'test', test: 'alpha', count: 1, last: greenRun.end! }]);
    const result: Result = await cli(f, ['flaky']);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('alpha');
    expect(result.stdout).not.toContain('(log gone)');
  } finally {
    f.clean();
  }
});

test('verify refuses its stages for a failed leaf, starts no check command and leaves an incomplete receipt', async () => {
  const f: Fixture = await fixture();
  try {
    const marker: string = resolve(f.home, 'verify-probe-ran');
    config(f, { checks: { probe: `touch ${marker}` } });
    const { leafPath, worktree } = await callerWorktree(f);
    saveState(leafPath, {
      ...readState(leafPath),
      phase: 'failed',
      failure: { cause: 'attempts', phase: 'implement', slot: 'A', reason: 'seat A ended 3 turns without reporting' },
    });
    const result: Result = await verify(f, [], worktree);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain(
      `Refusing run-check setup for leaf ${f.repo}/caller: the leaf is failed (seat A ended 3 turns without reporting)`,
    );
    expect(existsSync(marker)).toBe(false);
    const runs: VerifyRun[] = records(f);
    expect(runs).toHaveLength(1);
    expect(runs[0].setup).toBeUndefined();
    expect(runs[0].end).toBeUndefined();
    expect(
      readTimings(f.root).some(
        (event) => event.kind === 'check_refused' && event.name === 'setup' && event.slug === 'caller',
      ),
    ).toBe(true);
  } finally {
    f.clean();
  }
});

test('verify --holder is not refused for a failed leaf phase', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'failed-elsewhere', 'failed', {
      failure: { cause: 'attempts', phase: 'implement', slot: 'A', reason: 'ended' },
    });
    config(f, { checks: { unit: 'echo unit' }, merge_checks: { full: 'echo full' } });
    const direct: string = resolve(storeDir(f), 'direct');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct'], f.root);
    await commitIn(direct, 'code.ts');
    const holder: string = resolve(f.home, 'chart/direct');
    const result: Result = await verify(f, ['--holder', holder], direct);
    expect(result.code).toBe(0);
    const run: VerifyRun = records(f)[0];
    expect(run).toMatchObject({ leaf: 'checkout', scope: 'merge' });
    expect(run.end).not.toBeUndefined();
    expect(readTimings(f.root).some((event) => event.kind === 'check_refused')).toBe(false);
  } finally {
    f.clean();
  }
});

test('verify reusing a green receipt on a failed leaf starts no child', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { probe: 'echo probe' } });
    const { leafPath, worktree } = await callerWorktree(f);
    const sha: string = await commitIn(worktree, 'code.ts');
    greenReceipt(f, sha, 'leaf');
    saveState(leafPath, { ...readState(leafPath), phase: 'failed' });
    const result: Result = await verify(f, [], worktree);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('reuse receipt');
    expect(records(f)).toHaveLength(1);
    expect(readTimings(f.root).some((event) => event.kind === 'check_refused')).toBe(false);
  } finally {
    f.clean();
  }
});

test('verify joining a live pass on a failed leaf starts no child', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { probe: 'echo probe' } });
    const { leafPath, worktree } = await callerWorktree(f);
    const sha: string = await commitIn(worktree, 'code.ts');
    saveState(leafPath, { ...readState(leafPath), phase: 'failed' });
    const repo: Repo = readRepo(f.repo, f.root);
    const dir: string = resolve(f.home, 'verify-passes', 'jointest');
    mkdirSync(dir, { recursive: true });
    writePassRecord(dir, {
      run: 'jointest',
      repo: f.repo,
      root: f.root,
      unit_name: `akrogon-verify-jointest`,
      caller: {
        slug: 'caller',
        target: resolve(leafPath, 'implementation'),
        scope: 'leaf',
        phase: 'failed',
      },
      caller_scope: 'jointest-scope',
      sha,
      tree: await command(['git', 'rev-parse', `${sha}^{tree}`], worktree),
      scope: 'leaf',
      commands: verifyCommands(repo.config, 'leaf'),
      member_count: 0,
      setup: setupCommand(repo.config, 'true'),
      akrogon_base: 'x',
      pid: 1,
      boot_id: bootId(),
      pending: false,
      created: new Date().toISOString(),
    });
    writeFileSync(resolve(dir, 'status'), '0\n');
    const spawned = spawnFiles([process.execPath, entry, 'verify'], {
      cwd: worktree,
      env: {
        ...process.env,
        AKROGON_HOME: f.home,
        HOME: f.home,
        AKROGON_LEAF_TEMP_ROOT: leafTempRoot(f),
        AKROGON_RETIRED_TEMP_ROOT: resolve(f.home, 'retired-temp'),
        AKROGON_RUN: '',
        AKROGON_SCOPE: 'jointest-scope',
        PATH: `${unitBin(f)}:${process.env.PATH}`,
      },
    });
    const deadline: number = Date.now() + WAIT_MS;
    while (
      !existsSync(spawned.captured.errPath) ||
      !readFileSync(spawned.captured.errPath, 'utf8').includes('run jointest')
    ) {
      if (Date.now() > deadline) throw new Error('verify never printed run jointest');
      await Bun.sleep(50);
    }
    rmSync(resolve(dir, 'record.yaml'), { force: true });
    const result: SpawnResult = await finishCaptured(spawned.child, spawned.captured);
    expect(result.code).toBe(0);
    expect(result.stderr).toContain('run jointest');
    expect(records(f)).toEqual([]);
    expect(readTimings(f.root).some((event) => event.kind === 'check_refused')).toBe(false);
  } finally {
    f.clean();
  }
});

// The fixture's own state home is real-shaped: AKROGON_HOME = HOME/.akrogon,
// with the machine config copied there, so AKROGON_RUN_SLICE hits the refusal.
function realHome(f: Fixture): void {
  mkdirSync(resolve(f.home, '.akrogon'), { recursive: true });
  writeFileSync(resolve(f.home, '.akrogon', 'config.yaml'), readFileSync(resolve(f.home, 'config.yaml'), 'utf8'));
}

async function akEnvOf(f: Fixture): Promise<NodeJS.ProcessEnv> {
  let env: NodeJS.ProcessEnv | undefined = akEnv.get(f);
  if (env === undefined) {
    env = fakeAkrogon(f).env;
    akEnv.set(f, env);
  }
  return env;
}

const realHomeEnv = async (f: Fixture, extra: NodeJS.ProcessEnv = {}): Promise<NodeJS.ProcessEnv> => ({
  ...(await akEnvOf(f)),
  AKROGON_HOME: resolve(f.home, '.akrogon'),
  ...extra,
});

function passDirs(f: Fixture): string[] {
  const root: string = resolve(f.home, 'verify-passes');
  return existsSync(root) ? readdirSync(root) : [];
}

test('verify refuses a set AKROGON_RUN_SLICE on the real state home before any pass, join or receipt reuse', async () => {
  const f: Fixture = await fixture();
  try {
    realHome(f);
    config(f, { checks: { ok: 'true' } });
    // The worktree sits outside the fixture .akrogon: the honoured arm removes
    // that folder, and a deleted cwd would fail the verify process itself.
    const worktree: string = resolve(f.home, 'outside', 'caller');
    await command(['git', 'worktree', 'add', worktree, '-b', 'caller'], f.root);
    leaf(f, 'caller', 'implement', { worktree });
    const sha: string = await commitIn(worktree, 'code.ts');
    const repo: Repo = readRepo(f.repo, f.root);
    const env: NodeJS.ProcessEnv = await realHomeEnv(f, { AKROGON_RUN_SLICE: 'akrogon-test-fence.slice' });
    // A reusable green receipt waits: the refusal must come before reuse.
    greenReceipt(f, sha, 'leaf');
    const reused: Result = await cli(f, ['verify'], worktree, env);
    expect(reused.code).not.toBe(0);
    expect(reused.stderr).toContain('AKROGON_RUN_SLICE');
    expect(reused.stdout).not.toContain('reuse receipt');
    expect(passDirs(f)).toEqual([]);
    expect(records(f).filter((run) => run.leaf !== 'seeded')).toEqual([]);
    // A live joinable pass waits: the refusal must come before joining it.
    const dir: string = resolve(f.home, 'verify-passes', 'jointest');
    mkdirSync(dir, { recursive: true });
    writePassRecord(dir, {
      run: 'jointest',
      repo: f.repo,
      root: f.root,
      unit_name: 'akrogon-verify-jointest',
      caller: {
        slug: 'caller',
        target: resolve(f.root, 'issues/open/issue/caller/implementation'),
        scope: 'leaf',
        phase: 'implement',
      },
      caller_scope: 'jointest-scope',
      sha,
      tree: await command(['git', 'rev-parse', `${sha}^{tree}`], worktree),
      scope: 'leaf',
      commands: verifyCommands(repo.config, 'leaf'),
      member_count: 0,
      setup: setupCommand(repo.config, 'true'),
      akrogon_base: 'x',
      pid: 1,
      boot_id: bootId(),
      pending: false,
      created: new Date().toISOString(),
    });
    writeFileSync(resolve(dir, 'status'), '0\n');
    const passesBefore: string[] = passDirs(f);
    const spawned = spawnFiles([process.execPath, entry, 'verify'], {
      cwd: worktree,
      env: {
        ...process.env,
        ...env,
        HOME: f.home,
        AKROGON_SCOPE: 'jointest-scope',
        PATH: `${unitBin(f)}:${process.env.PATH}`,
      },
    });
    const deadline: number = Date.now() + WAIT_MS;
    let joined: boolean = false;
    while (spawned.child.exitCode === null) {
      if (
        existsSync(spawned.captured.errPath) &&
        readFileSync(spawned.captured.errPath, 'utf8').includes('run jointest')
      ) {
        joined = true;
        break;
      }
      if (Date.now() > deadline) throw new Error('verify neither exited nor joined');
      await Bun.sleep(50);
    }
    if (spawned.child.exitCode === null) {
      // The pre-fix join: unlive the pass so the waiter settles and the child exits.
      rmSync(resolve(dir, 'record.yaml'), { force: true });
    }
    const result: SpawnResult = await finishCaptured(spawned.child, spawned.captured);
    expect(joined).toBe(false);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain('AKROGON_RUN_SLICE');
    expect(result.stderr).not.toContain('run jointest');
    expect(passDirs(f)).toEqual(passesBefore);
    // Off the real home the override stays honoured, even with no .akrogon
    // folder under the process home: the pass launch carries the override slice.
    // The new commit's tree matches no seeded receipt, so the run must pass.
    rmSync(resolve(f.home, '.akrogon'), { recursive: true, force: true });
    rmSync(dir, { recursive: true, force: true });
    await commitIn(worktree, 'more.ts');
    const log: string = resolve(f.home, 'systemd-run.log');
    const honoured: Result = await cli(f, ['verify'], worktree, {
      ...(await akEnvOf(f)),
      AKROGON_RUN_SLICE: 'akrogon-test-fence.slice',
      FAKE_SYSTEMD_RUN_LOG: log,
    });
    expect(honoured.code, honoured.stderr).toBe(0);
    const calls: string[] = readFileSync(log, 'utf8').split('\n');
    expect(calls.some((line) => line.includes('--slice=akrogon-test-fence.slice'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('a nested run-check inside a verify-merge pass exports AKROGON_CHECK_CALLER=run-check', async () => {
  const f: Fixture = await fixture();
  try {
    const leafPath: string = leaf(f, 'nestprobe', 'implement');
    const probeOut: string = resolve(f.home, 'probe-out');
    writeFileSync(
      resolve(f.root, 'probe.sh'),
      [
        '#!/bin/sh',
        'printf "outer=%s\\n" "${AKROGON_CHECK_CALLER-missing}" > "' + probeOut + '"',
        'akrogon run-check --leaf ' +
          leafPath +
          ' --name inner -- sh -c \'printf "inner=%s" "${AKROGON_CHECK_CALLER-missing}" >> "' +
          probeOut +
          '"\'',
        '',
      ].join('\n'),
    );
    await command(['git', 'add', 'probe.sh'], f.root);
    await command(['git', 'commit', '-m', 'probe'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    config(f, { checks: { probe: 'sh probe.sh' } });
    const direct: string = resolve(storeDir(f), 'direct-nest');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct-nest'], f.root);
    await commitIn(direct, 'code.ts');
    const holder: string = resolve(f.home, 'chart/direct');
    const result: Result = await verify(f, ['--holder', holder], direct);
    expect(result.code, result.stderr).toBe(0);
    expect(readFileSync(probeOut, 'utf8')).toBe('outer=verify-merge\ninner=run-check');
  } finally {
    f.clean();
  }
});

test('verify checks echo verify-leaf and verify-merge as AKROGON_CHECK_CALLER', async () => {
  const f: Fixture = await fixture();
  try {
    const leafOut: string = resolve(f.home, 'leaf-out');
    const mergeOut: string = resolve(f.home, 'merge-out');
    writeFileSync(
      resolve(f.root, 'leafprobe.sh'),
      '#!/bin/sh\nprintf %s "${AKROGON_CHECK_CALLER-missing}" > "' + leafOut + '"\n',
    );
    writeFileSync(
      resolve(f.root, 'mergeprobe.sh'),
      '#!/bin/sh\nprintf %s "${AKROGON_CHECK_CALLER-missing}" > "' + mergeOut + '"\n',
    );
    await command(['git', 'add', 'leafprobe.sh', 'mergeprobe.sh'], f.root);
    await command(['git', 'commit', '-m', 'probes'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    config(f, { checks: { leafprobe: 'sh leafprobe.sh', mergeprobe: 'sh mergeprobe.sh' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    const leafResult: Result = await verify(f, [], worktree);
    expect(leafResult.code, leafResult.stderr).toBe(0);
    expect(readFileSync(leafOut, 'utf8')).toBe('verify-leaf');
    const direct: string = resolve(storeDir(f), 'direct-probe');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct-probe'], f.root);
    await commitIn(direct, 'code2.ts');
    const holder: string = resolve(f.home, 'chart/direct');
    const mergeResult: Result = await verify(f, ['--holder', holder], direct);
    expect(mergeResult.code, mergeResult.stderr).toBe(0);
    expect(readFileSync(mergeOut, 'utf8')).toBe('verify-merge');
  } finally {
    f.clean();
  }
});

test('a verify pass and scope stay outside akrogon-land.slice with no override set', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { ok: 'true' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code3.ts');
    const direct: string = resolve(storeDir(f), 'direct-slices');
    await command(['git', 'worktree', 'add', direct, '-b', 'direct-slices'], f.root);
    await commitIn(direct, 'code4.ts');
    const plainLog: string = resolve(f.home, 'plain-run.log');
    const plain: Result = await cli(f, ['verify'], worktree, {
      ...(await akEnvOf(f)),
      AKROGON_RUN_SLICE: undefined,
      FAKE_SYSTEMD_RUN_LOG: plainLog,
    });
    expect(plain.code, plain.stderr).toBe(0);
    const plainLines: string[] = readFileSync(plainLog, 'utf8').split('\n');
    expect(plainLines.some((line) => line.includes('--unit=akrogon-verify-'))).toBe(true);
    expect(plainLines.every((line) => !line.includes('--slice=akrogon-land.slice'))).toBe(true);
    const holderLog: string = resolve(f.home, 'holder-run.log');
    const holder: Result = await cli(f, ['verify', '--holder', resolve(f.home, 'chart/direct')], direct, {
      ...(await akEnvOf(f)),
      AKROGON_RUN_SLICE: undefined,
      FAKE_SYSTEMD_RUN_LOG: holderLog,
    });
    expect(holder.code, holder.stderr).toBe(0);
    const holderLines: string[] = readFileSync(holderLog, 'utf8').split('\n');
    expect(holderLines.some((line) => line.includes('--unit=akrogon-verify-'))).toBe(true);
    expect(holderLines.every((line) => !line.includes('--slice=akrogon-land.slice'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('a receipt command row may carry the first run of a rerun', () => {
  const row = {
    run: 'r',
    repo: 'repo',
    leaf: 'leaf',
    sha: 'sha',
    tree: 'tree',
    scope: 'merge',
    path: '/w',
    pid: 1,
    boot_id: 'b',
    start: 's',
    commands: [
      {
        name: 'suite',
        command: 'true',
        exit: 0,
        log: '/second.log',
        rerun: { exit: 1, log: '/first.log', failures: ['a > flips'] },
      },
    ],
  };
  expect(verifyRunSchema.parse(row).commands[0].rerun).toEqual({
    exit: 1,
    log: '/first.log',
    failures: ['a > flips'],
  });
});

const mergeLeaf = (attempt: string): object => ({
  phase: 'merge',
  batch: { attempt, built_on: 'x', holder: { base: 'x', head: 'x' }, applied: true },
});

test('a red merge check with a rerun entry reruns its named failures once and a saved check blocks nothing', async () => {
  const f: Fixture = await fixture();
  try {
    const names: string = resolve(f.home, 'names');
    const fullMarker: string = resolve(f.home, 'full.ran');
    config(f, {
      checks: { unit: 'echo "(fail) alpha"; echo "(fail) beta"; exit 1', whole: `touch ${fullMarker}` },
      full: ['whole'],
      merge_checks: { member: 'echo "(fail) gamma"; exit 1' },
      rerun: {
        unit: `cp "$AKROGON_RERUN_NAMES" ${names}; echo "names at $AKROGON_RERUN_NAMES"`,
        member: 'echo member rerun',
      },
    });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-rerun'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-rerun'], worktree)).code).toBe(0);
    const run: VerifyRun = records(f).at(-1)!;
    const unit: VerifyRun['commands'][number] = run.commands.find((item) => item.name === 'unit')!;
    expect(unit).toMatchObject({ exit: 0, rerun: { exit: 1, failures: ['alpha', 'beta'] } });
    expect(unit).not.toHaveProperty('failures');
    expect(readFileSync(unit.rerun!.log, 'utf8')).toContain('(fail) alpha');
    expect(readFileSync(unit.log, 'utf8')).toContain(`/verify-passes/${run.run}/`);
    expect(readFileSync(names, 'utf8')).toBe('alpha\nbeta\n');
    expect(existsSync(fullMarker)).toBe(true);
    const member: VerifyRun['commands'][number] = run.commands.find((item) => item.name === 'member')!;
    expect(member).toMatchObject({ exit: 0, rerun: { exit: 1, failures: ['gamma'] } });
    expect(readFileSync(member.log, 'utf8')).toContain('member rerun');
    expect(run.commands.every((item) => item.blocked === undefined)).toBe(true);
  } finally {
    f.clean();
  }
});

test('a red rerun fails the first-run names it reports again, or all of them when it names none', async () => {
  const f: Fixture = await fixture();
  try {
    const checks = { unit: 'echo "(fail) alpha"; echo "(fail) beta"; exit 1', whole: 'echo whole' };
    config(f, {
      checks,
      full: ['whole'],
      merge_checks: { member: 'echo member' },
      rerun: { unit: 'echo "(fail) beta"; exit 1' },
    });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-red'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-red'], worktree)).code).toBe(1);
    const run: VerifyRun = records(f).at(-1)!;
    expect(run.commands.find((item) => item.name === 'unit')).toMatchObject({
      exit: 1,
      failures: ['beta'],
      rerun: { exit: 1, failures: ['alpha', 'beta'] },
    });
    expect(run.commands.find((item) => item.name === 'whole')).toMatchObject({ blocked: 'unit' });
    expect(run.commands.find((item) => item.name === 'member')).toMatchObject({ blocked: 'unit' });
    config(f, { checks, full: ['whole'], merge_checks: { member: 'echo member' }, rerun: { unit: 'exit 1' } });
    await commitIn(worktree, 'other.ts');
    expect((await verify(f, ['--attempt', 'att-red'], worktree)).code).toBe(1);
    expect(
      records(f)
        .at(-1)!
        .commands.find((item) => item.name === 'unit'),
    ).toMatchObject({
      exit: 1,
      failures: ['alpha', 'beta'],
      rerun: { exit: 1, failures: ['alpha', 'beta'] },
    });
  } finally {
    f.clean();
  }
});

test('no rerun runs for more than 3 names, a nameless red, a leaf verify or a base pass', async () => {
  const f: Fixture = await fixture();
  try {
    const calls: string = resolve(f.home, 'rerun-calls');
    const rerun = { unit: `echo "$AKROGON_RERUN_NAMES" >> ${calls}; echo "(fail) alpha"; exit 1` };
    const env: NodeJS.ProcessEnv = { ...noticeEnv(f), ...fakeAkrogon(f).env };
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-none'));
    for (const unit of ['for n in a b c d; do echo "(fail) $n"; done; exit 1', 'echo boom; exit 1']) {
      config(f, { checks: { unit }, rerun });
      await commitIn(worktree, `${records(f).length}.ts`);
      expect((await cli(f, ['verify', '--attempt', 'att-none'], worktree, env)).code).toBe(1);
      expect(records(f).at(-1)!.commands[0]).not.toHaveProperty('rerun');
    }
    config(f, { checks: { unit: 'echo "(fail) alpha"; exit 1' }, rerun });
    const { worktree: plain } = await callerWorktree(f, 'plain');
    await commitIn(plain, 'plain.ts');
    expect((await cli(f, ['verify'], plain, env)).code).toBe(1);
    expect(records(f).at(-1)!.commands[0]).not.toHaveProperty('rerun');
    expect(existsSync(calls)).toBe(false);
    await commitIn(worktree, 'known.ts');
    expect((await cli(f, ['verify', '--attempt', 'att-none', '--known-red'], worktree, env)).code).toBe(0);
    const head: VerifyRun = records(f).findLast((run) => run.compares === undefined)!;
    const base: VerifyRun = baseRecord(f, head);
    expect(head.commands[0]).toMatchObject({ failures: ['alpha'], rerun: { failures: ['alpha'] } });
    expect(base.commands[0]).not.toHaveProperty('rerun');
    const lines: string[] = readFileSync(calls, 'utf8').trim().split('\n');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`/verify-passes/${head.run}/`);
  } finally {
    f.clean();
  }
});

// Failure titles whose last ` > ` segment is `(unnamed)` are projected into the rerun names file
// as `(unnamed) <last chain token>` once per script, beside the failure's real title when the same
// title also failed on an unchained line; `rerun.failures` keeps the unchanged first-leg names.
test('the rerun names file projects chained describe-unnamed failures into script selectors', async () => {
  const f: Fixture = await fixture();
  try {
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-selector'));
    const keep = async (label: string, unit: string): Promise<{ path: string; run: VerifyRun }> => {
      config(f, { checks: { unit }, rerun: { unit: `cp "$AKROGON_RERUN_NAMES" ${resolve(f.home, label)}` } });
      await commitIn(worktree, `${label}.ts`);
      expect((await verify(f, ['--attempt', 'att-selector'], worktree)).code).toBe(0);
      return { path: resolve(f.home, label), run: records(f).at(-1)! };
    };
    const firstLeg = (run: VerifyRun): VerifyRun['commands'][number] =>
      run.commands.find((item) => item.name === 'unit')!;

    // C1: a chained `some describe > (unnamed)` failure is written as its script selector.
    const c1 = await keep('c1', `echo 'test:x | (fail) some describe > (unnamed) [100.00ms]'; exit 1`);
    expect(readFileSync(c1.path, 'utf8')).toBe('(unnamed) test:x\n');
    expect(firstLeg(c1.run)).toMatchObject({ exit: 0, rerun: { exit: 1, failures: ['some describe > (unnamed)'] } });
    expect(firstLeg(c1.run)).not.toHaveProperty('failures');

    // C2: one script's bare `(unnamed)` and `a > (unnamed)` collapse to one line beside the named
    // failure, and `a > (unnamed)` plus `b > (unnamed)` under one script write one line.
    const c2a = await keep(
      'c2a',
      `echo 'test:x | (fail) a > (unnamed) [100.00ms]'; echo 'test:x | (fail) (unnamed) [100.00ms]'; echo 'test:x | (fail) named one [100.00ms]'; exit 1`,
    );
    expect(readFileSync(c2a.path, 'utf8')).toBe('(unnamed) test:x\nnamed one\n');
    expect(firstLeg(c2a.run).rerun!.failures).toEqual(['a > (unnamed)', '(unnamed) test:x', 'named one']);
    const c2b = await keep(
      'c2b',
      `echo 'test:x | (fail) a > (unnamed) [100.00ms]'; echo 'test:x | (fail) b > (unnamed) [100.00ms]'; exit 1`,
    );
    expect(readFileSync(c2b.path, 'utf8')).toBe('(unnamed) test:x\n');

    // C3: one shared title failing under two scripts writes one selector per script.
    const c3 = await keep(
      'c3',
      `echo 'test:x | (fail) shared > (unnamed) [100.00ms]'; echo 'test:y | (fail) shared > (unnamed) [100.00ms]'; exit 1`,
    );
    expect(readFileSync(c3.path, 'utf8')).toBe('(unnamed) test:x\n(unnamed) test:y\n');
    expect(firstLeg(c3.run).rerun!.failures).toEqual(['shared > (unnamed)']);

    // C4: an unchained `mixed > (unnamed)` failure keeps its title, and the same title failing on a
    // chained line in the same run adds its script selector beside the title.
    const c4a = await keep('c4a', `echo '(fail) mixed > (unnamed) [100.00ms]'; exit 1`);
    expect(readFileSync(c4a.path, 'utf8')).toBe('mixed > (unnamed)\n');
    const c4b = await keep(
      'c4b',
      `echo '(fail) mixed > (unnamed) [100.00ms]'; echo 'test:x | (fail) mixed > (unnamed) [100.00ms]'; exit 1`,
    );
    expect(readFileSync(c4b.path, 'utf8')).toBe('(unnamed) test:x\nmixed > (unnamed)\n');
  } finally {
    f.clean();
  }
});

test('a landed row that saved a unit by rerun does not resolve its main red', async () => {
  const f: Fixture = await fixture();
  try {
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const mergeBase: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${mergeBase}^{tree}`], f.root);
    const after: string = await commitIn(f.root, 'later.ts');
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const afterTree: string = await command(['git', 'rev-parse', `${after}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const cmds: { name: string; command: string }[] = verifyCommands(repo.config, 'merge');
    const log: string = resolve(f.home, 'x.log');
    const red = { exit: 7, log, failures: ['alpha'] };
    seedRun(f, { sha: head, tree, scope: 'merge', commands: cmds.map((item) => ({ ...item, ...red })) });
    seedRun(f, {
      sha: mergeBase,
      tree: baseTree,
      scope: 'merge',
      compares: 'older-head',
      commands: cmds.map((item) => ({ ...item, ...red })),
    });
    seedRun(f, {
      sha: after,
      tree: afterTree,
      scope: 'merge',
      start: '2999-01-01T00:00:00.000Z',
      end: '2999-01-01T00:00:00.000Z',
      commands: cmds.map((item) => ({ ...item, exit: 0, log, rerun: red })),
    });
    await requireGreenReceipt(repo, head, 'merge');
  } finally {
    f.clean();
  }
});

// verify-test-facts done-criterion proofs. Every shell script line below copies the Bun output
// shapes observed in forks/test-facts.md P1/P2 and the 2026-11-25 probe on bun 1.4.5: chained
// `wrap | sh <script> | ` prefixes, `[<n>ms]` bracket suffixes, unbracketed passes, the caret
// timeout line `  ^ this test timed out after <n>ms.`, and a thrown error carrying the same words.

async function commitScript(f: Fixture, name: string, body: string): Promise<void> {
  writeFileSync(resolve(f.root, name), body);
  await command(['git', 'add', name], f.root);
  await command(['git', 'commit', '-m', `add ${name}`], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
}

test('a merge row records the 20 slowest durations plus every timed failure and keeps them after the log is gone', async () => {
  const f: Fixture = await fixture();
  try {
    const chain: string = 'wrap | sh check-durations.sh | ';
    const lines: string[] = [chain + '(pass) untimed'];
    lines.push(chain + '(pass) dupe [1550.00ms]', chain + '(pass) dupe [1450.00ms]');
    for (let i = 1; i <= 24; i += 1)
      lines.push(`${chain}(pass) t${String(i).padStart(2, '0')} [${2000 - (i - 1) * 80}.00ms]`);
    lines.push(
      chain + '(pass) theta [96.00ms]',
      chain + '(fail) zeta [5.00ms]',
      chain + '(fail) zeta [7.00ms]',
      chain + '(fail) (unnamed) [60.00ms]',
      '(fail) plain-fail [3.50ms]',
      'PASS x (pass) [9ms]',
      chain + '(pass) eta',
    );
    await commitScript(f, 'check-durations.sh', lines.map((line) => `echo '${line}'`).join('\n') + '\nexit 7\n');
    config(f, { checks: { timed: 'sh check-durations.sh', ok: 'echo ok' } });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-durations'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-durations'], worktree)).code).toBe(1);
    const entry: VerifyRun['commands'][number] = records(f)
      .at(-1)!
      .commands.find((item) => item.name === 'timed')!;
    expect(entry.exit).toBe(7);
    expect(entry.failures).toEqual(['zeta', '(unnamed) sh check-durations.sh', 'plain-fail']);
    const expected: { name: string; ms: number }[] = [];
    const table: [string, number][] = [
      ['t01', 2000],
      ['t02', 1920],
      ['t03', 1840],
      ['t04', 1760],
      ['t05', 1680],
      ['t06', 1600],
      ['dupe', 1550],
      ['t07', 1520],
      ['t08', 1440],
      ['t09', 1360],
      ['t10', 1280],
      ['t11', 1200],
      ['t12', 1120],
      ['t13', 1040],
      ['t14', 960],
      ['t15', 880],
      ['t16', 800],
      ['t17', 720],
      ['t18', 640],
      ['t19', 560],
    ];
    for (const [name, ms] of table) expected.push({ name, ms });
    expected.push(
      { name: '(unnamed) sh check-durations.sh', ms: 60 },
      { name: 'zeta', ms: 7 },
      { name: 'plain-fail', ms: 4 },
    );
    expect(entry.durations).toEqual(expected);
    expect(entry.durations!.every((item) => Number.isInteger(item.ms) && item.ms >= 0)).toBe(true);
    const names: string[] = entry.durations!.map((item) => item.name);
    expect(new Set(names).size).toBe(names.length);
    for (const absent of ['t20', 't21', 't22', 't23', 't24', 'theta', 'untimed', 'eta', 'PASS x (pass)'])
      expect(names).not.toContain(absent);
    expect(
      records(f)
        .at(-1)!
        .commands.find((item) => item.name === 'ok'),
    ).not.toHaveProperty('durations');
    rmSync(entry.log, { force: true });
    const after: VerifyRun[] = records(f);
    expect(after.at(-1)!.commands.find((item) => item.name === 'timed')!.durations).toEqual(expected);
  } finally {
    f.clean();
  }
});

test('a red row records only stream-attached timeouts at leaf and merge scope with failures unchanged', async () => {
  const f: Fixture = await fixture();
  try {
    const b: string = 'wrap | sh other.sh | ';
    const a: string = 'wrap | sh check-timeouts.sh | ';
    await commitScript(
      f,
      'check-timeouts.sh',
      [
        `echo '${a}(fail) alpha-timeout [50.06ms]'`,
        `echo '${b}(pass) b-ok [3.00ms]'`,
        `echo '${b}  ^ this test timed out after 100ms.'`,
        `echo '${b}(fail) beta-assert [0.13ms]'`,
        `echo '${a}  ^ this test timed out after 50ms.'`,
        `echo 'error: this test timed out after 50ms.'`,
        `echo '(fail) gamma-thrower [0.06ms]'`,
        'exit 7',
      ].join('\n') + '\n',
    );
    await commitScript(f, 'check-plain.sh', 'echo "(fail) delta"\nexit 1\n');
    config(f, { checks: { timed: 'sh check-timeouts.sh', ok: 'echo ok', plain: 'sh check-plain.sh' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(1);
    const leafRun: VerifyRun = records(f).at(-1)!;
    const leafTimed: VerifyRun['commands'][number] = leafRun.commands.find((item) => item.name === 'timed')!;
    expect(leafTimed.failures).toEqual(['alpha-timeout', 'beta-assert', 'gamma-thrower']);
    expect(leafTimed.timeouts).toEqual(['alpha-timeout']);
    expect(leafTimed).not.toHaveProperty('durations');
    expect(leafRun.commands.find((item) => item.name === 'ok')).not.toHaveProperty('timeouts');
    const leafPlain: VerifyRun['commands'][number] = leafRun.commands.find((item) => item.name === 'plain')!;
    expect(leafPlain.failures).toEqual(['delta']);
    expect(leafPlain).not.toHaveProperty('timeouts');

    const { worktree: merging } = await callerWorktree(f, 'merging', mergeLeaf('att-timeouts'));
    await commitIn(merging, 'mergecode.ts');
    expect((await verify(f, ['--attempt', 'att-timeouts'], merging)).code).toBe(1);
    const mergeTimed: VerifyRun['commands'][number] = records(f)
      .at(-1)!
      .commands.find((item) => item.name === 'timed')!;
    expect(mergeTimed.failures).toEqual(['alpha-timeout', 'beta-assert', 'gamma-thrower']);
    expect(mergeTimed.timeouts).toEqual(['alpha-timeout']);
  } finally {
    f.clean();
  }
});

test('a merge rerun row keeps per-leg durations and timeouts with top-level timeouts a subset of failures', async () => {
  const f: Fixture = await fixture();
  try {
    const a: string = 'wrap | sh first-leg.sh | ';
    const r: string = 'wrap | sh second-leg.sh | ';
    await commitScript(
      f,
      'first-leg.sh',
      [
        `echo '${a}(pass) first-pass [800.00ms]'`,
        `echo '${a}(fail) alpha [400.00ms]'`,
        `echo '${a}  ^ this test timed out after 400ms.'`,
        `echo '${a}(fail) beta [200.00ms]'`,
        `echo '${a}Ran 42 tests across 9 files. [2.90s]'`,
        `echo '${a}Ran 3 tests across 1 file. [50.00ms]'`,
        `echo '${a}Done in 950ms'`,
        `echo '${a}Done in 1.5s'`,
        'exit 1',
      ].join('\n') + '\n',
    );
    await commitScript(
      f,
      'second-leg.sh',
      [
        `echo '${r}(pass) rerun-pass [100.00ms]'`,
        `echo '${r}(fail) alpha [300.00ms]'`,
        `echo '${r}  ^ this test timed out after 300ms.'`,
        `echo '${r}Ran 2 tests across 1 file. [100.00ms]'`,
        `echo '${r}Done in 220ms'`,
        'exit 1',
      ].join('\n') + '\n',
    );
    config(f, {
      checks: { unit: 'sh first-leg.sh', whole: 'echo whole' },
      full: ['whole'],
      merge_checks: { member: 'echo member' },
      rerun: { unit: 'sh second-leg.sh' },
    });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-leg'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-leg'], worktree)).code).toBe(1);
    const unit: VerifyRun['commands'][number] = records(f)
      .at(-1)!
      .commands.find((item) => item.name === 'unit')!;
    expect(unit.failures).toEqual(['alpha']);
    expect(unit.rerun).toMatchObject({ exit: 1, failures: ['alpha', 'beta'] });
    expect(unit.rerun!.timeouts).toEqual(['alpha']);
    expect(unit.rerun!.durations).toEqual([
      { name: 'first-pass', ms: 800 },
      { name: 'alpha', ms: 400 },
      { name: 'beta', ms: 200 },
    ]);
    expect(unit.timeouts).toEqual(['alpha']);
    expect(unit.durations).toEqual([
      { name: 'alpha', ms: 300 },
      { name: 'rerun-pass', ms: 100 },
    ]);
    for (const name of unit.timeouts!) expect(unit.failures).toContain(name);
    // The rescued row's first leg (inside rerun) holds the full suite's facts; the rerun leg its own.
    expect(unit.rerun!.tests_run).toBe(45);
    expect(unit.rerun!.script_count).toBe(2);
    expect(unit.rerun!.scripts).toEqual([
      { name: 'wrap | sh first-leg.sh', ms: 1500 },
      { name: 'wrap | sh first-leg.sh', ms: 950 },
    ]);
    expect(unit.rerun!.ms).toBeGreaterThan(0);
    expect(unit.tests_run).toBe(2);
    expect(unit.script_count).toBe(1);
    expect(unit.scripts).toEqual([{ name: 'wrap | sh second-leg.sh', ms: 220 }]);
    expect(unit.ms).toBeGreaterThan(0);
    const blocked: VerifyRun['commands'][number][] = records(f)
      .at(-1)!
      .commands.filter((item) => item.name === 'whole' || item.name === 'member');
    for (const item of blocked) {
      expect(item).not.toHaveProperty('ms');
      expect(item).not.toHaveProperty('scripts');
      expect(item).not.toHaveProperty('tests_run');
      expect(item).not.toHaveProperty('script_count');
    }

    // A rerun timing out a test the first leg never failed: the subset invariant drops it.
    writeFileSync(
      resolve(worktree, 'second-leg.sh'),
      [`echo '${r}(fail) gamma-new [150.00ms]'`, `echo '${r}  ^ this test timed out after 150ms.'`, 'exit 1'].join(
        '\n',
      ) + '\n',
    );
    await command(['git', 'add', 'second-leg.sh'], worktree);
    await command(['git', 'commit', '-m', 'rerun times out a new test'], worktree);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    expect((await verify(f, ['--attempt', 'att-leg'], worktree)).code).toBe(1);
    const second: VerifyRun['commands'][number] = records(f)
      .at(-1)!
      .commands.find((item) => item.name === 'unit')!;
    expect(second.failures).toEqual(['alpha', 'beta']);
    expect(second).not.toHaveProperty('timeouts');
    expect(second.durations).toEqual([{ name: 'gamma-new', ms: 150 }]);
    expect(second.rerun!.timeouts).toEqual(['alpha']);
  } finally {
    f.clean();
  }
});

test('leaf rows carry no durations, merge and base comparison rows do, blocked rows neither', async () => {
  const f: Fixture = await fixture();
  try {
    const a: string = 'wrap | sh red-timed.sh | ';
    await commitScript(
      f,
      'red-timed.sh',
      [
        `echo '${a}(pass) slow-pass [700.00ms]'`,
        `echo '${a}(fail) alpha [400.00ms]'`,
        `echo '${a}  ^ this test timed out after 400ms.'`,
        'exit 7',
      ].join('\n') + '\n',
    );
    config(f, {
      checks: { red: 'sh red-timed.sh', ok: 'echo ok' },
      merge_checks: { member: 'echo member' },
    });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'leafcode.ts');
    expect((await verify(f, [], worktree)).code).toBe(1);
    const leafRun: VerifyRun = records(f).at(-1)!;
    for (const item of leafRun.commands) {
      expect(item).not.toHaveProperty('durations');
    }
    expect(leafRun.commands.find((item) => item.name === 'red')!.timeouts).toEqual(['alpha']);
    // Leaf-scope rows never record the suite-count fields, per command leg or on the run.
    expect(leafRun).not.toHaveProperty('test_files');
    expect(leafRun).not.toHaveProperty('test_lines');
    for (const item of leafRun.commands) {
      expect(item).not.toHaveProperty('ms');
      expect(item).not.toHaveProperty('tests_run');
      expect(item).not.toHaveProperty('scripts');
      expect(item).not.toHaveProperty('script_count');
    }

    const { worktree: merging } = await callerWorktree(f, 'merging', mergeLeaf('att-scope'));
    await commitIn(merging, 'mergecode.ts');
    expect((await verify(f, ['--attempt', 'att-scope'], merging)).code).toBe(1);
    const mergeRun: VerifyRun = records(f).at(-1)!;
    const mergeRed: VerifyRun['commands'][number] = mergeRun.commands.find((item) => item.name === 'red')!;
    expect(mergeRed.durations).toEqual([
      { name: 'slow-pass', ms: 700 },
      { name: 'alpha', ms: 400 },
    ]);
    expect(mergeRed.timeouts).toEqual(['alpha']);
    const member: VerifyRun['commands'][number] = mergeRun.commands.find((item) => item.name === 'member')!;
    expect(member.blocked).toBe('red');
    expect(member.log).toBe(mergeRed.log);
    expect(member).not.toHaveProperty('durations');
    expect(member).not.toHaveProperty('timeouts');
    expect(member).not.toHaveProperty('failures');

    expect((await verify(f, ['--attempt', 'att-scope', '--known-red'], merging)).code).toBe(0);
    const head: VerifyRun = records(f).findLast((run) => run.compares === undefined)!;
    const base: VerifyRun = baseRecord(f, head);
    expect(base.scope).toBe('merge');
    const baseRed: VerifyRun['commands'][number] = base.commands.find((item) => item.name === 'red')!;
    expect(baseRed.durations).toEqual([
      { name: 'slow-pass', ms: 700 },
      { name: 'alpha', ms: 400 },
    ]);
    expect(baseRed.timeouts).toEqual(['alpha']);
    // Merge rows and base comparison rows record the suite-count fields; this tree holds no test files.
    for (const run of [mergeRun, head, base]) {
      expect(run.test_files).toBe(0);
      expect(run.test_lines).toBe(0);
    }
    expect(mergeRed.ms).toBeGreaterThan(0);
    expect(baseRed.ms).toBeGreaterThan(0);
    expect(mergeRun.commands.find((item) => item.name === 'red')).not.toHaveProperty('tests_run');
    expect(baseRed).not.toHaveProperty('tests_run');
    expect(baseRed).not.toHaveProperty('scripts');
    expect(baseRed).not.toHaveProperty('script_count');
  } finally {
    f.clean();
  }
});

test('verify --attempt stamps the attempt on its run row and a verify without an attempt writes none', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(0);
    const { worktree: merging } = await callerWorktree(f, 'merging', mergeLeaf('att-facts'));
    await commitIn(merging, 'mergecode.ts');
    expect((await verify(f, ['--attempt', 'att-facts'], merging)).code).toBe(0);
    const mergeRun: VerifyRun = records(f).at(-1)!;
    expect(mergeRun.attempt).toBe('att-facts');
    expect(mergeRun.scope).toBe('merge');
    const lines: string[] = readFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), 'utf8').trim().split('\n');
    const leafLine: string = lines.find((line) => JSON.parse(line).scope === 'leaf')!;
    expect(leafLine).not.toContain('"attempt"');
    expect(records(f).find((run) => run.scope === 'leaf')).not.toHaveProperty('attempt');
  } finally {
    f.clean();
  }
});

test('a legacy verify-runs ledger without the new fields parses unchanged', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    copyFileSync(
      resolve(import.meta.dir, 'fixtures/verify-runs-legacy.jsonl'),
      resolve(f.root, 'issues/verify-runs.jsonl'),
    );
    const repo: Repo = readRepo(f.repo, f.root);
    const rows: VerifyRun[] = readVerifyRuns(repo);
    const raw: string[] = readFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), 'utf8').trim().split('\n');
    expect(rows).toHaveLength(raw.length);
    rows.forEach((row: VerifyRun, index: number) => {
      expect(row).toEqual(JSON.parse(raw[index]));
    });
    expect(rows.some((row) => row.commands.some((item) => item.failures !== undefined))).toBe(true);
    expect(rows.some((row) => row.commands.some((item) => item.rerun !== undefined))).toBe(true);
    expect(rows.some((row) => row.compares !== undefined)).toBe(true);
    expect(rows.some((row) => row.commands.some((item) => item.blocked !== undefined))).toBe(true);
    for (const row of rows)
      for (const item of row.commands) {
        expect(item).not.toHaveProperty('timeouts');
        expect(item).not.toHaveProperty('durations');
      }
  } finally {
    f.clean();
  }
});

test('the receipt schema pins timeouts and durations invariants', () => {
  const row = (entry: object): object => ({
    run: 'r1',
    repo: 'repo',
    leaf: 'leaf',
    sha: 's',
    tree: 't',
    scope: 'merge',
    path: '/tmp/x',
    pid: 1,
    boot_id: 'b',
    setup: 0,
    commands: [{ name: 'test', command: 'bun test', exit: 1, log: '/tmp/x.log', failures: ['alpha'], ...entry }],
    start: '2026-11-11T00:00:00.000Z',
    end: '2026-11-11T01:00:00.000Z',
  });
  expect(verifyRunSchema.safeParse(row({ timeouts: ['alpha'] })).success).toBe(true);
  expect(verifyRunSchema.safeParse(row({ timeouts: [] })).success).toBe(false);
  expect(verifyRunSchema.safeParse(row({ timeouts: ['alpha', 'alpha'] })).success).toBe(false);
  expect(verifyRunSchema.safeParse(row({ timeouts: ['beta'] })).success).toBe(false);
  expect(verifyRunSchema.safeParse(row({ durations: [{ name: 'alpha', ms: 4 }] })).success).toBe(true);
  expect(verifyRunSchema.safeParse(row({ durations: [] })).success).toBe(false);
  expect(verifyRunSchema.safeParse(row({ durations: [{ name: 'alpha', ms: 1.5 }] })).success).toBe(false);
  expect(verifyRunSchema.safeParse(row({ durations: [{ name: 'alpha', ms: -1 }] })).success).toBe(false);
  expect(
    verifyRunSchema.safeParse(
      row({
        durations: [
          { name: 'alpha', ms: 4 },
          { name: 'alpha', ms: 7 },
        ],
      }),
    ).success,
  ).toBe(false);
  const runRow: object = { ...row({}), attempt: 'att-1' };
  expect(verifyRunSchema.safeParse(runRow).success).toBe(true);
  const rerunEntry: object = {
    rerun: {
      exit: 1,
      log: '/tmp/first.log',
      failures: ['alpha'],
      timeouts: ['alpha'],
      durations: [{ name: 'alpha', ms: 4 }],
    },
  };
  expect(verifyRunSchema.safeParse(row(rerunEntry)).success).toBe(true);
});

// check.fix reproduction tests for review-B F1-F4, each proven on real Bun 1.4.5 output in
// implementation/check-review-b-bun-streams-1795578777102-2337248.log and
// implementation/check-review-b-timeout-adjacency-1795578823379-2362062.log.

test('repro F1: legacy failure names survive a U+2028 title and CRLF-wrapped output', async () => {
  const f: Fixture = await fixture();
  try {
    const u2028: string = String.fromCharCode(0x2028);
    await commitScript(
      f,
      'check-cr.sh',
      "printf '%s\\r\\n' '(fail) assertion [0.04ms]' '  ^ this test timed out after 50ms.'\nexit 7\n",
    );
    await commitScript(f, 'check-u2028.sh', `echo '(fail) first${u2028}second [0.01ms]'\nexit 7\n`);
    config(f, { checks: { crlf: 'sh check-cr.sh', wide: 'sh check-u2028.sh' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(1);
    const run: VerifyRun = records(f).at(-1)!;
    const crlf: VerifyRun['commands'][number] = run.commands.find((item) => item.name === 'crlf')!;
    expect(crlf.failures).toEqual(['assertion']);
    expect(crlf.timeouts).toEqual(['assertion']);
    const wide: VerifyRun['commands'][number] = run.commands.find((item) => item.name === 'wide')!;
    expect(wide.failures).toEqual(['first']);
  } finally {
    f.clean();
  }
});

test('repro F2: a caret separated from its failure by other lines of its stream attaches nowhere', async () => {
  const f: Fixture = await fixture();
  try {
    await commitScript(
      f,
      'check-adjacency.sh',
      [
        `echo '(fail) ordinary assertion failure [0.04ms]'`,
        `echo '(pass) intervening pass'`,
        `echo 'example timeout diagnostic:'`,
        `echo '  ^ this test timed out after 50ms.'`,
        `echo '(pass) prints an example diagnostic [0.01ms]'`,
        `echo '(fail) direct-timeout [50.06ms]'`,
        `echo '  ^ this test timed out after 50ms.'`,
        'exit 7',
      ].join('\n') + '\n',
    );
    config(f, { checks: { adjacency: 'sh check-adjacency.sh' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(1);
    const entry: VerifyRun['commands'][number] = records(f).at(-1)!.commands[0];
    expect(entry.failures).toEqual(['ordinary assertion failure', 'direct-timeout']);
    expect(entry.timeouts).toEqual(['direct-timeout']);
  } finally {
    f.clean();
  }
});

test('repro F3: an untimed bracketed pass title stores no duration and the ledger keeps parsing', async () => {
  const f: Fixture = await fixture();
  try {
    await commitScript(
      f,
      'check-untimed-bracket.sh',
      `echo '(pass) understands the output form [...ms]'\necho '(pass) real [10.50ms]'\nexit 0\n`,
    );
    config(f, { checks: { untimed: 'sh check-untimed-bracket.sh' } });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-untimed'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-untimed'], worktree)).code).toBe(0);
    const entry: VerifyRun['commands'][number] = records(f).at(-1)!.commands[0];
    expect(entry.durations).toEqual([{ name: 'real', ms: 11 }]);
    expect(entry.durations!.every((item) => Number.isInteger(item.ms))).toBe(true);
  } finally {
    f.clean();
  }
});

test('repro F4: a pass title containing failure-like text keeps its full timed title', async () => {
  const f: Fixture = await fixture();
  try {
    await commitScript(f, 'check-piped-title.sh', `echo '(pass) keeps text | (fail) in a title [10.09ms]'\nexit 0\n`);
    config(f, { checks: { piped: 'sh check-piped-title.sh' } });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-piped'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-piped'], worktree)).code).toBe(0);
    const entry: VerifyRun['commands'][number] = records(f).at(-1)!.commands[0];
    expect(entry.durations).toEqual([{ name: 'keeps text | (fail) in a title', ms: 10 }]);
  } finally {
    f.clean();
  }
});

// check.fix round 2 reproductions for review-B F2/F4, proven on real Bun 1.4.5 output in
// implementation/check-recheck-b-bun-streams-1795581072649-3786828.log.

test('repro F2 round 2: a real blank line expires the timeout candidate', async () => {
  const f: Fixture = await fixture();
  try {
    await commitScript(
      f,
      'check-blank-adjacency.sh',
      [
        `echo '(fail) assertion failure [0.04ms]'`,
        `echo ''`,
        `echo '  ^ this test timed out after 50ms.'`,
        `echo '(pass) prints an example diagnostic after a blank line [0.01ms]'`,
        `echo '(fail) direct-timeout [50.06ms]'`,
        `echo '  ^ this test timed out after 50ms.'`,
        'exit 7',
      ].join('\n') + '\n',
    );
    config(f, { checks: { blank: 'sh check-blank-adjacency.sh' } });
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(1);
    const entry: VerifyRun['commands'][number] = records(f).at(-1)!.commands[0];
    expect(entry.failures).toEqual(['assertion failure', 'direct-timeout']);
    expect(entry.timeouts).toEqual(['direct-timeout']);
  } finally {
    f.clean();
  }
});

test('repro F4 round 2: a wrapped pass title holding failure-like text keeps its full timed title', async () => {
  const f: Fixture = await fixture();
  try {
    await commitScript(
      f,
      'check-wrapped-piped.sh',
      `echo 'wrap | sh run-tests.sh | (pass) keeps text | (fail) in a title [10.12ms]'\nexit 0\n`,
    );
    config(f, { checks: { wrapped: 'sh check-wrapped-piped.sh' } });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-wrapped'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-wrapped'], worktree)).code).toBe(0);
    const entry: VerifyRun['commands'][number] = records(f).at(-1)!.commands[0];
    expect(entry.durations).toEqual([{ name: 'keeps text | (fail) in a title', ms: 10 }]);
  } finally {
    f.clean();
  }
});

// Expected line count of file bytes: newline count plus one when the last line has no newline.
function lineCount(content: string): number {
  if (content === '') return 0;
  const breaks: number = (content.match(/\n/g) ?? []).length;
  return content.endsWith('\n') ? breaks : breaks + 1;
}

test('suite counts: a merge verify records tree counts and per-leg runner facts with wrapper chains dropped', async () => {
  const f: Fixture = await fixture();
  try {
    const leafTest: string = `import { test, expect } from 'bun:test';\ntest('leaf-one', () => { expect(1).toBe(1); });\ntest('leaf-two', () => { expect(2).toBe(2); });\n`;
    const specNoNewline: string = `spec content\nno trailing newline`;
    writeFileSync(resolve(f.root, 'leaf.test.ts'), leafTest);
    writeFileSync(resolve(f.root, 'empty.test.ts'), '');
    writeFileSync(resolve(f.root, 'deep_spec.cts'), specNoNewline);
    writeFileSync(resolve(f.root, 'x.test.yaml'), 'not: discovered\n');
    mkdirSync(resolve(f.root, 'fixtures'), { recursive: true });
    writeFileSync(resolve(f.root, 'fixtures/deep.test.ts'), 'fixture segment\n');
    mkdirSync(resolve(f.root, 'issues'), { recursive: true });
    writeFileSync(resolve(f.root, 'issues/in-issues.test.ts'), 'issues excluded\n');
    writeFileSync(
      resolve(f.root, 'package.json'),
      `{
  "name": "counts-fixture",
  "scripts": {
    "outer": "bun run --parallel inner leaf-tool leaf-fail",
    "inner": "bun run --parallel leaf-test",
    "leaf-test": "bun test ./leaf.test.ts",
    "leaf-tool": "echo tool-ran",
    "leaf-fail": "bun test ./fail.test.ts"
  }
}
`,
    );
    writeFileSync(
      resolve(f.root, 'fail.test.ts'),
      `import { test, expect } from 'bun:test';\ntest('fail-one', async () => { await Bun.sleep(1000); expect(1).toBe(2); });\n`,
    );
    await command(['git', 'add', '.'], f.root);
    await command(['git', 'commit', '-m', 'add counts fixture'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    config(f, { checks: { suite: 'bun run outer' } });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-counts'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-counts'], worktree)).code).toBe(1);
    const run: VerifyRun = records(f).at(-1)!;
    expect(run.scope).toBe('merge');
    const failTest: string = readFileSync(resolve(f.root, 'fail.test.ts'), 'utf8');
    expect(run.test_files).toBe(4);
    expect(run.test_lines).toBe(lineCount(leafTest) + 0 + lineCount(specNoNewline) + lineCount(failTest));
    const row: VerifyRun['commands'][number] = run.commands.find((item) => item.name === 'suite')!;
    expect(row.ms).toBeGreaterThan(0);
    expect(Number.isInteger(row.ms)).toBe(true);
    expect(row.tests_run).toBe(3);
    expect(row.script_count).toBe(2);
    expect(row.scripts!.map((item) => item.name)).toEqual(['inner | leaf-test', 'leaf-tool']);
    for (const item of row.scripts!) {
      expect(Number.isInteger(item.ms)).toBe(true);
      expect(item.ms).toBeGreaterThanOrEqual(0);
    }
    expect(row.scripts![0].ms).toBeGreaterThanOrEqual(row.scripts![1].ms);
    for (const absent of ['leaf-fail', 'inner', 'outer'])
      expect(row.scripts!.map((item) => item.name)).not.toContain(absent);
  } finally {
    f.clean();
  }
});

test('suite counts: a verify pass preserves unknown keys at every nested level of a ledger row', async () => {
  const f: Fixture = await fixture();
  try {
    config(f, { checks: { unit: 'echo unit' } });
    copyFileSync(
      resolve(import.meta.dir, 'fixtures/verify-runs-legacy.jsonl'),
      resolve(f.root, 'issues/verify-runs.jsonl'),
    );
    const unknown: object = {
      run: 'seeded-unknown',
      repo: f.repo,
      leaf: 'seeded',
      sha: 'x',
      tree: 'x',
      scope: 'merge',
      path: '/w',
      pid: 1,
      boot_id: 'b',
      setup: 0,
      start: '2026-12-01T00:00:00.000Z',
      end: '2026-12-01T00:10:00.000Z',
      futureRun: { nested: [1, 'two'] },
      slow: {
        ms: 100,
        normal_ms: 4,
        futureSlow: true,
        first: { run: 'r', leaf: 'l', futureFirst: 1 },
      },
      commands: [
        {
          name: 'unit',
          command: 'echo unit',
          exit: 0,
          log: '/x.log',
          futureCommand: 'kept',
          durations: [{ name: 't', ms: 1, futureDuration: [true] }],
          scripts: [{ name: 's', ms: 2, futureScript: { deep: null } }],
          rerun: { exit: 1, log: '/y.log', futureRerun: 3.5 },
        },
      ],
    };
    appendFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), JSON.stringify(unknown) + '\n');
    const { worktree } = await callerWorktree(f);
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, [], worktree)).code).toBe(0);
    const rows: VerifyRun[] = records(f);
    expect(rows.at(-1)!.end).not.toBeUndefined();
    const seeded: unknown = readFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), 'utf8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line))
      .find((row) => row.run === 'seeded-unknown');
    expect(seeded).toEqual(unknown);
  } finally {
    f.clean();
  }
});

test('suite counts: a merge verify on a tree with doubled test files passes with the same exit', async () => {
  const f: Fixture = await fixture();
  try {
    writeFileSync(resolve(f.root, 'one.test.ts'), 'import { test } from ' + "'bun:test';\ntest('one', () => {});\n");
    await command(['git', 'add', '.'], f.root);
    await command(['git', 'commit', '-m', 'one test file'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    config(f, { checks: { unit: 'echo unit' } });
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-double'));
    await commitIn(worktree, 'code.ts');
    expect((await verify(f, ['--attempt', 'att-double'], worktree)).code).toBe(0);
    expect(records(f).at(-1)!.test_files).toBe(1);
    writeFileSync(resolve(worktree, 'two.test.ts'), 'import { test } from ' + "'bun:test';\ntest('two', () => {});\n");
    await command(['git', 'add', 'two.test.ts'], worktree);
    await command(['git', 'commit', '-m', 'double the test files'], worktree);
    expect((await verify(f, ['--attempt', 'att-double'], worktree)).code).toBe(0);
    expect(records(f).at(-1)!.test_files).toBe(2);
  } finally {
    f.clean();
  }
});

// Rescue-seed filing: a merge-scope verify pass that rescues named tests files GitHub seeds
// through its filer child, against the `tests/fake-gh-issues.ts` issue store on PATH.

function ghIssues(f: Fixture): { store: string; bin: string; env: NodeJS.ProcessEnv } {
  const bin: string = resolve(f.home, 'gh-issues-bin');
  mkdirSync(bin, { recursive: true });
  symlinkSync(resolve(import.meta.dir, 'fake-gh-issues.ts'), resolve(bin, 'gh'));
  const store: string = resolve(f.home, 'gh-issues.json');
  writeFileSync(store, JSON.stringify({ issues: [], next: 1, config: {} }));
  return { store, bin, env: { PATH: `${bin}:${process.env.PATH}`, FAKE_GH_ISSUES: store } };
}

type GhCall = { args: string[]; title?: string; body?: string };

function ghCalls(f: Fixture, store: string): GhCall[] {
  const file: string = `${store}.calls`;
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .trim()
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => JSON.parse(line) as GhCall);
}

function createsOf(f: Fixture, store: string): { title: string; body: string; repo: string }[] {
  return ghCalls(f, store)
    .filter((call) => call.args[0] === 'issue' && call.args[1] === 'create')
    .map((call) => ({ title: call.title!, body: call.body!, repo: call.args[call.args.indexOf('-R') + 1] }));
}

function listsOf(f: Fixture, store: string): GhCall[] {
  return ghCalls(f, store).filter((call) => call.args[0] === 'api');
}

function writeGhStore(
  store: string,
  change: (draft: { issues: { state: string }[]; config: Record<string, unknown> }) => void,
): void {
  const parsed: { issues: { state: string }[]; next: number; config: Record<string, unknown> } = JSON.parse(
    readFileSync(store, 'utf8'),
  );
  change(parsed);
  writeFileSync(store, JSON.stringify(parsed));
}

function markerOf(name: string): string {
  return `<!-- akrogon-rescued-test: ${JSON.stringify(name).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')} -->`;
}

function rescueConfig(f: Fixture, rerunExit: string): void {
  config(f, {
    checks: {
      unit: `echo '(fail) alpha'\necho '(fail) beta'\necho 'z| (fail) (unnamed)'\nexit 7\n`,
    },
    rerun: { unit: `echo rescued\n${rerunExit}` },
  });
}

function rescueEnv(f: Fixture, extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  let base: NodeJS.ProcessEnv | undefined = akEnv.get(f);
  if (base === undefined) {
    base = fakeAkrogon(f).env;
    akEnv.set(f, base);
  }
  return {
    ...base,
    PATH: `${resolve(f.home, 'gh-issues-bin')}:${base.PATH}`,
    FAKE_GH_ISSUES: resolve(f.home, 'gh-issues.json'),
    ...extra,
  };
}

test('rescue filing: a merge pass rescuing named tests files one seed each and skips nameless and open duplicates', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: { store: string; bin: string; env: NodeJS.ProcessEnv } = ghIssues(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    rescueConfig(f, 'exit 0');
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-rescue'));
    await commitIn(worktree, 'code.ts');
    const env: NodeJS.ProcessEnv = rescueEnv(f);
    const first: Result = await cli(f, ['verify', '--attempt', 'att-rescue'], worktree, env);
    expect(first.code).toBe(0);
    expect(first.stdout + first.stderr).not.toContain('killed past');
    expect(first.stdout + first.stderr).not.toMatch(/filer exited/);
    const creates: { title: string; body: string; repo: string }[] = createsOf(f, gh.store);
    expect(creates.map((create) => create.title).sort()).toEqual([
      'Test rescued by rerun: alpha',
      'Test rescued by rerun: beta',
    ]);
    expect(creates.every((create) => create.repo === 'acme/project')).toBe(true);
    for (const name of ['alpha', 'beta']) {
      const body: string = creates.find((create) => create.title === `Test rescued by rerun: ${name}`)!.body;
      expect(body).toContain(markerOf(name));
      expect(body).toContain('Unverified intake.');
      expect(body).toContain('Origin repo: acme/project');
      expect(body).toContain('## Observation');
      expect(body).toContain('## Location');
      expect(body).toContain('## Reproduction');
    }
    expect(ghCalls(f, gh.store).some((call) => (call.title ?? '').includes('(unnamed)'))).toBe(false);
    expect(listsOf(f, gh.store)).toHaveLength(1);

    await commitIn(worktree, 'second.ts');
    expect((await cli(f, ['verify', '--attempt', 'att-rescue'], worktree, env)).code).toBe(0);
    expect(createsOf(f, gh.store)).toHaveLength(2);
    expect(listsOf(f, gh.store)).toHaveLength(2);

    writeGhStore(gh.store, (draft) => {
      draft.issues[0].state = 'CLOSED';
    });
    await commitIn(worktree, 'third.ts');
    expect((await cli(f, ['verify', '--attempt', 'att-rescue'], worktree, env)).code).toBe(0);
    const after: { title: string; body: string; repo: string }[] = createsOf(f, gh.store);
    expect(after).toHaveLength(3);
    expect(after.at(-1)!.title).toBe('Test rescued by rerun: alpha');
  } finally {
    f.clean();
  }
});

test('rescue filing: two concurrent filers under the seeds lock create one issue', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: { store: string; bin: string; env: NodeJS.ProcessEnv } = ghIssues(f);
    writeGhStore(gh.store, (draft) => {
      draft.config.delayMs = 300;
    });
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    seedRun(f, {
      scope: 'merge',
      sha: 'rescued',
      tree: 'rescued-tree',
      commands: [
        {
          name: 'unit',
          command: 'sh check.sh',
          exit: 0,
          log: resolve(f.home, 'rerun.log'),
          rerun: { exit: 7, log: resolve(f.home, 'first.log'), failures: ['alpha'] },
        },
      ],
    });
    const runId: string = readVerifyRuns(readRepo(f.repo, f.root)).at(-1)!.run;
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      AKROGON_HOME: f.home,
      HOME: f.home,
      PATH: `${gh.bin}:${process.env.PATH}`,
      FAKE_GH_ISSUES: gh.store,
    };
    const module: string[] = [process.execPath, resolve(import.meta.dir, '../src/rescue-seeds.ts'), f.root, runId];
    const results: SpawnResult[] = await Promise.all([
      spawnCaptured(module, { cwd: f.root, env, timeout: WAIT_MS }),
      spawnCaptured(module, { cwd: f.root, env, timeout: WAIT_MS }),
    ]);
    expect(results.some((result) => result.code === 0)).toBe(true);
    expect(createsOf(f, gh.store)).toHaveLength(1);
    expect(listsOf(f, gh.store)).toHaveLength(2);
  } finally {
    f.clean();
  }
});

test('rescue filing: a failing gh never changes the pass verdict and prints the failure', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: { store: string; bin: string; env: NodeJS.ProcessEnv } = ghIssues(f);
    writeGhStore(gh.store, (draft) => {
      draft.config.listCode = 1;
    });
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    rescueConfig(f, 'exit 0');
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-rescue-fail'));
    await commitIn(worktree, 'code.ts');
    const env: NodeJS.ProcessEnv = rescueEnv(f);
    const green: Result = await cli(f, ['verify', '--attempt', 'att-rescue-fail'], worktree, env);
    expect(green.code).toBe(0);
    expect(green.stderr).toMatch(/verify rescue/);
    expect(createsOf(f, gh.store)).toHaveLength(0);

    rescueConfig(f, 'echo "(fail) alpha"\nexit 7');
    await commitIn(worktree, 'red.ts');
    const red: Result = await cli(f, ['verify', '--attempt', 'att-rescue-fail'], worktree, env);
    expect(red.code).toBe(1);
    expect(createsOf(f, gh.store)).toHaveLength(0);

    writeGhStore(gh.store, (draft) => {
      draft.config.listCode = 0;
      draft.config.createCode = 1;
    });
    rescueConfig(f, 'exit 0');
    await commitIn(worktree, 'create-fail.ts');
    const createFail: Result = await cli(f, ['verify', '--attempt', 'att-rescue-fail'], worktree, env);
    expect(createFail.code).toBe(0);
    expect(createFail.stderr).toMatch(/verify rescue: filing failed/);
    expect(createFail.stderr).toMatch(/filer exited/);
    expect(createFail.stdout + createFail.stderr).not.toContain('killed past');
    expect(createFail.stdout + createFail.stderr).not.toMatch(/verify rescue: filed /);
    expect(listsOf(f, gh.store).length).toBeGreaterThan(0);
  } finally {
    f.clean();
  }
});

test('rescue filing: a hanging gh and a held seeds lock are killed past the bound, verdicts unchanged', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: { store: string; bin: string; env: NodeJS.ProcessEnv } = ghIssues(f);
    writeGhStore(gh.store, (draft) => {
      draft.config.hang = true;
    });
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    rescueConfig(f, 'exit 0');
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-rescue-hang'));
    await commitIn(worktree, 'code.ts');
    const env: NodeJS.ProcessEnv = rescueEnv(f, { AKROGON_RESCUE_DEADLINE_MS: '1500' });
    const hung: Result = await cli(f, ['verify', '--attempt', 'att-rescue-hang'], worktree, env, WAIT_MS);
    expect(hung.code).toBe(0);
    expect(hung.stderr).toMatch(/killed past/);
    expect(createsOf(f, gh.store)).toHaveLength(0);

    rescueConfig(f, 'echo "(fail) alpha"\nexit 7');
    await commitIn(worktree, 'hung-red.ts');
    const hungRed: Result = await cli(f, ['verify', '--attempt', 'att-rescue-hang'], worktree, env, WAIT_MS);
    expect(hungRed.code).toBe(1);
    expect(hungRed.stderr).toMatch(/killed past/);
    expect(createsOf(f, gh.store)).toHaveLength(0);

    writeGhStore(gh.store, (draft) => {
      draft.config.hang = false;
    });
    const lockPath: string = resolve(f.root, '.git', 'akrogon-seeds.lock');
    writeFileSync(lockPath, '');
    const held: Bun.Subprocess<'pipe', 'pipe', 'ignore'> = Bun.spawn(
      ['flock', '-x', lockPath, 'sh', '-c', 'printf locked; cat >/dev/null'],
      {
        stdin: 'pipe',
        stdout: 'pipe',
        stderr: 'ignore',
      },
    );
    const lockReader: ReadableStreamDefaultReader<Uint8Array> = held.stdout.getReader();
    await lockReader.read();
    lockReader.releaseLock();
    try {
      rescueConfig(f, 'exit 0');
      await commitIn(worktree, 'locked-green.ts');
      const lockedGreen: Result = await cli(f, ['verify', '--attempt', 'att-rescue-hang'], worktree, env, WAIT_MS);
      expect(lockedGreen.code).toBe(0);
      expect(lockedGreen.stderr).toMatch(/killed past/);
      expect(createsOf(f, gh.store)).toHaveLength(0);

      rescueConfig(f, 'echo "(fail) alpha"\nexit 7');
      await commitIn(worktree, 'red.ts');
      const red: Result = await cli(f, ['verify', '--attempt', 'att-rescue-hang'], worktree, env, WAIT_MS);
      expect(red.code).toBe(1);
      expect(red.stderr).toMatch(/killed past/);
      expect(createsOf(f, gh.store)).toHaveLength(0);
    } finally {
      held.stdin.end();
      await held.exited;
    }
  } finally {
    f.clean();
  }
}, 30000);

test('rescue filing: issues_repo wins over origin, an invalid file files nothing, a non-GitHub origin prints one skip line', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: { store: string; bin: string; env: NodeJS.ProcessEnv } = ghIssues(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/other.git'], f.root);
    writeFileSync(resolve(f.root, 'akrogon.yaml'), 'issues_repo: acme/dest\n');
    rescueConfig(f, 'exit 0');
    const { worktree } = await callerWorktree(f, 'caller', mergeLeaf('att-rescue-dest'));
    await commitIn(worktree, 'code.ts');
    const env: NodeJS.ProcessEnv = rescueEnv(f);
    expect((await cli(f, ['verify', '--attempt', 'att-rescue-dest'], worktree, env)).code).toBe(0);
    const creates: { title: string; body: string; repo: string }[] = createsOf(f, gh.store);
    expect(creates).toHaveLength(2);
    expect(creates.every((create) => create.repo === 'acme/dest')).toBe(true);
    expect(creates.every((create) => create.body.includes('Origin repo: acme/other'))).toBe(true);

    writeFileSync(resolve(f.root, 'akrogon.yaml'), 'issues_repo: https://github.com/acme/dest\n');
    await commitIn(worktree, 'invalid.ts');
    const invalid: Result = await cli(f, ['verify', '--attempt', 'att-rescue-dest'], worktree, env);
    expect(invalid.code).toBe(0);
    expect(invalid.stdout + invalid.stderr).toMatch(/akrogon\.yaml/);
    expect(createsOf(f, gh.store)).toHaveLength(2);

    writeFileSync(resolve(f.root, 'akrogon.yaml'), 'issues_repo: acme/first\n"issues_repo": acme/second\n');
    await commitIn(worktree, 'quoted-duplicate.ts');
    const quoted: Result = await cli(f, ['verify', '--attempt', 'att-rescue-dest'], worktree, env);
    expect(quoted.code).toBe(0);
    expect(quoted.stdout + quoted.stderr).toMatch(/akrogon\.yaml/);
    expect(createsOf(f, gh.store)).toHaveLength(2);

    rmSync(resolve(f.root, 'akrogon.yaml'));
    await command(['git', 'remote', 'set-url', 'origin', `file://${resolve(f.home, 'remote.git')}`], f.root);
    await commitIn(worktree, 'skip.ts');
    const skipped: Result = await cli(f, ['verify', '--attempt', 'att-rescue-dest'], worktree, env);
    expect(skipped.code).toBe(0);
    expect((skipped.stdout + skipped.stderr).match(/rescue[^\n]*skip|skip[^\n]*rescue/gi)).toHaveLength(1);
    expect(createsOf(f, gh.store)).toHaveLength(2);
    expect(listsOf(f, gh.store)).toHaveLength(1);
  } finally {
    f.clean();
  }
});

test('rescue filing: a long newline name fits the title cap and round-trips in one marker line', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: { store: string; bin: string; env: NodeJS.ProcessEnv } = ghIssues(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    const name: string = `${'n'.repeat(150)}\n-->${'x'.repeat(66)}`;
    expect(name.length).toBe(220);
    seedRun(f, {
      scope: 'merge',
      sha: 'long-name',
      tree: 'long-tree',
      commands: [
        {
          name: 'unit',
          command: 'sh check.sh',
          exit: 0,
          log: resolve(f.home, 'rerun.log'),
          rerun: { exit: 7, log: resolve(f.home, 'first.log'), failures: [name] },
        },
      ],
    });
    const runId: string = readVerifyRuns(readRepo(f.repo, f.root)).at(-1)!.run;
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      AKROGON_HOME: f.home,
      HOME: f.home,
      PATH: `${gh.bin}:${process.env.PATH}`,
      FAKE_GH_ISSUES: gh.store,
    };
    const result: SpawnResult = await spawnCaptured(
      [process.execPath, resolve(import.meta.dir, '../src/rescue-seeds.ts'), f.root, runId],
      { cwd: f.root, env, timeout: WAIT_MS },
    );
    expect(result.code).toBe(0);
    const creates: { title: string; body: string; repo: string }[] = createsOf(f, gh.store);
    expect(creates).toHaveLength(1);
    const [{ title, body }] = creates;
    expect(title.startsWith('Test rescued by rerun: ')).toBe(true);
    expect(title.length).toBeLessThanOrEqual(200);
    expect(title).not.toMatch(/[\n\r\t]/);
    expect(title).toContain(' ');
    const lines: string[] = body.split('\n');
    const markers: string[] = lines.filter((line) => line.includes('akrogon-rescued-test'));
    expect(markers).toHaveLength(1);
    expect(markers[0]).toBe(markerOf(name));
    expect(markers[0]).toMatch(/^<!-- .* -->$/);
    const parsed: string = JSON.parse(
      /^<!-- akrogon-rescued-test: (.*) -->$/
        .exec(markers[0])![1]
        .replace(/\\u003c/g, '<')
        .replace(/\\u003e/g, '>'),
    );
    expect(parsed).toBe(name);
  } finally {
    f.clean();
  }
});

// The per-name leg bound (done-criterion 4 of land-leg-deadline): max(20 min, twice the longest
// exit-0 check_end duration of that name) over every phase of the repo's timings file, 60 min
// when no green row of that name was read, the override replacing either when set.
test('a leg deadline is twice the longest green duration of the name with a 20 minute floor', async () => {
  const f: Fixture = await fixture();
  try {
    const row = (name: string, exit: number, duration_ms: number, extra: object = {}): object => ({
      kind: 'check_end',
      slug: 's',
      run: 'r',
      name,
      scope: 'leaf',
      exit,
      duration_ms,
      log: '/l',
      ts: '2026-12-05T00:00:00.000Z',
      repo: f.repo,
      ...extra,
    });
    appendFileSync(
      resolve(f.root, 'issues/timings.jsonl'),
      [
        JSON.stringify(row('unit', 0, 13 * 60_000)),
        JSON.stringify(row('unit', 0, 26 * 60_000, { phase: 'merge' })),
        JSON.stringify(row('unit', 1, 90 * 60_000)),
        JSON.stringify(row('other', 0, 90 * 60_000)),
      ].join('\n') + '\n',
    );
    delete process.env.AKROGON_CHECK_DEADLINE_MS;
    expect(legDeadline(f.root, 'unit', undefined)).toEqual({ ms: 52 * 60_000, source: 'history' });
    expect(legDeadline(f.root, 'unit', 5000)).toEqual({ ms: 5000, source: 'override' });
    expect(legDeadline(f.root, 'other', undefined)).toEqual({ ms: 180 * 60_000, source: 'history' });
    expect(legDeadline(f.root, 'never-green', undefined)).toEqual({ ms: 60 * 60_000, source: 'default' });
    rmSync(resolve(f.root, 'issues/timings.jsonl'));
    expect(legDeadline(f.root, 'unit', undefined)).toEqual({ ms: 60 * 60_000, source: 'default' });
  } finally {
    f.clean();
  }
});

// The override parses exactly as AKROGON_RESCUE_DEADLINE_MS does: a positive decimal integer
// string or undefined; a blank, malformed or zero value throws.
test('the check deadline override parses exactly as the rescue deadline does', () => {
  expect(parseDeadlineMs(undefined)).toBeUndefined();
  expect(parseDeadlineMs('4000')).toBe(4000);
  expect(parseDeadlineMs('1')).toBe(1);
  for (const bad of ['', 'abc', '0', '12x', '-5', ' 3000']) expect(() => parseDeadlineMs(bad)).toThrow();
});

// A red attempt row whose head or base pass has a command with a stopped final leg, or a stopped
// setup, keeps cause verify_red and lists those check names once each in a timeout field.
test('a red attempt row lists the head and base passes stopped final-leg and setup names once each', () => {
  const leg = (extra: object = {}): object => ({ exit: 1, log: '/l', failures: ['x'], ...extra });
  const cmd = (name: string, extra: object = {}): object => ({
    name,
    command: `run ${name}`,
    exit: 1,
    log: '/l',
    ...extra,
  });
  const pass = (run: string, extra: object = {}): object => ({
    run,
    repo: 'r',
    leaf: 'l',
    sha: 's',
    tree: 't',
    scope: 'merge',
    path: '/p',
    pid: 1,
    boot_id: 'b',
    setup: 0,
    commands: [],
    start: '2026-12-05T00:00:00.000Z',
    end: '2026-12-05T00:01:00.000Z',
    ...extra,
  });
  const runs = (rows: object[]): VerifyRun[] => rows as VerifyRun[];
  expect(
    stoppedCheckNames(
      runs([
        pass('head', {
          commands: [
            cmd('stopped-final', leg({ deadline_ms: 3000 })),
            cmd('stopped-first-leg', leg({ rerun: { ...leg(), deadline_ms: 3000 } })),
            cmd('ordinary-red', leg()),
          ],
        }),
      ]),
      'head',
    ),
  ).toEqual(['stopped-final']);
  expect(
    stoppedCheckNames(
      runs([
        pass('head', { commands: [cmd('both', leg({ deadline_ms: 1 }))], setup_deadline_ms: 2000 }),
        pass('base', {
          compares: 'head',
          commands: [cmd('base-stopped', leg({ deadline_ms: 1 })), cmd('both', leg({ deadline_ms: 1 }))],
        }),
      ]),
      'head',
      'base',
    ),
  ).toEqual(['setup', 'both', 'base-stopped']);
  expect(stoppedCheckNames(runs([pass('head', { commands: [cmd('ordinary-red', leg())] })]), 'head')).toEqual([]);
});

// The previous release's plain z.object attempt row reader strips the timeout field and parses the row.
test('readAttempts at akrogon commit 0e4f8aa9 parses a red row carrying the timeout field', async () => {
  const extract: string = mkdtempSync(resolve(import.meta.dir, '../.legacy-attempts-'));
  try {
    const unwrapped: string = resolve(extract, 'tree');
    mkdirSync(unwrapped, { recursive: true });
    const unpacked: SpawnResult = await spawnCaptured(
      ['sh', '-c', `git archive 0e4f8aa9 src | tar -x -C ${JSON.stringify(unwrapped)}`],
      { cwd: resolve(import.meta.dir, '..') },
    );
    expect(unpacked.code).toBe(0);
    const legacy: { attemptRecordSchema: { parse: (row: unknown) => Record<string, unknown> } } = await import(
      resolve(unwrapped, 'src/attempts.ts')
    );
    const row: Record<string, unknown> = {
      attempt: 'a1',
      repo: 'r',
      holder: 'h',
      built_on: 'b',
      outcome: 'red',
      cause: 'verify_red',
      run: 'run-id',
      timeout: ['unit'],
      start: '2026-12-05T00:00:00.000Z',
      end: '2026-12-05T00:01:00.000Z',
    };
    const parsed: Record<string, unknown> = legacy.attemptRecordSchema.parse({ ...row });
    expect(parsed).toMatchObject({ outcome: 'red', cause: 'verify_red', run: 'run-id' });
    expect('timeout' in parsed).toBe(false);
  } finally {
    rmSync(extract, { recursive: true, force: true });
  }
});

// A head or base command whose final leg was deadline-stopped is never main-red covered: the head's
// own stopped entry stays uncovered and a base entry whose final leg was stopped covers nothing.
test('a deadline-stopped final leg is never main-red covered on head or base', async () => {
  const f: Fixture = await fixture();
  try {
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const mergeBase: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${mergeBase}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const cmds: { name: string; command: string }[] = verifyCommands(repo.config, 'merge');
    const log: string = resolve(f.home, 'x.log');
    writeFileSync(log, '(fail) alpha\n');
    const red = { exit: 7, log, failures: ['alpha'] };

    // Head stopped, base red without a stop: no cover.
    seedRun(f, {
      sha: head,
      tree,
      scope: 'merge',
      commands: cmds.map((item) => ({ ...item, ...red, deadline_ms: 3000 })),
    });
    seedRun(f, {
      sha: mergeBase,
      tree: baseTree,
      scope: 'merge',
      compares: 'older-head',
      commands: cmds.map((item) => ({ ...item, ...red })),
    });
    expect(await mainRedCover(repo, head)).toBe(false);

    // Head stopped only in its first leg, ordinary red final: the stop blocks nothing.
    rmSync(resolve(f.root, 'issues/verify-runs.jsonl'), { force: true });
    seedRun(f, {
      sha: head,
      tree,
      scope: 'merge',
      commands: cmds.map((item) => ({ ...item, ...red, rerun: { ...red, deadline_ms: 3000 } })),
    });
    seedRun(f, {
      sha: mergeBase,
      tree: baseTree,
      scope: 'merge',
      compares: 'older-head',
      commands: cmds.map((item) => ({ ...item, ...red })),
    });
    expect(await mainRedCover(repo, head)).toBe(true);

    // Base final leg stopped: no cover for an ordinary red head.
    rmSync(resolve(f.root, 'issues/verify-runs.jsonl'), { force: true });
    seedRun(f, {
      sha: head,
      tree,
      scope: 'merge',
      commands: cmds.map((item) => ({ ...item, ...red })),
    });
    seedRun(f, {
      sha: mergeBase,
      tree: baseTree,
      scope: 'merge',
      compares: 'older-head',
      commands: cmds.map((item) => ({ ...item, ...red, deadline_ms: 3000 })),
    });
    expect(await mainRedCover(repo, head)).toBe(false);
  } finally {
    f.clean();
  }
});

// A run whose final leg was deadline-stopped never serves as the landed run that resolves a main
// red, and --known-red never reuses it as the head verdict.
test('a landed row with a stopped final leg resolves no main red and a stopped head row is never the known-red verdict', async () => {
  const f: Fixture = await fixture();
  try {
    const { worktree } = await callerWorktree(f);
    const head: string = await commitIn(worktree, 'code.ts');
    const tree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], worktree);
    const mergeBase: string = await command(['git', 'merge-base', 'HEAD', 'origin/main'], worktree);
    const baseTree: string = await command(['git', 'rev-parse', `${mergeBase}^{tree}`], f.root);
    const after: string = await commitIn(f.root, 'later.ts');
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const afterTree: string = await command(['git', 'rev-parse', `${after}^{tree}`], f.root);
    const repo: Repo = readRepo(f.repo, f.root);
    const cmds: { name: string; command: string }[] = verifyCommands(repo.config, 'merge');
    const log: string = resolve(f.home, 'x.log');
    writeFileSync(log, '(fail) alpha\n');
    const red = { exit: 7, log, failures: ['alpha'] };
    seedRun(f, { sha: head, tree, scope: 'merge', commands: cmds.map((item) => ({ ...item, ...red })) });
    seedRun(f, {
      sha: mergeBase,
      tree: baseTree,
      scope: 'merge',
      compares: 'older-head',
      commands: cmds.map((item) => ({ ...item, ...red })),
    });
    // The landed resolution candidate is green but its final leg was stopped: it resolves nothing,
    // so the cover stands.
    seedRun(f, {
      sha: after,
      tree: afterTree,
      scope: 'merge',
      start: '2999-01-01T00:00:00.000Z',
      end: '2999-01-01T00:00:00.000Z',
      commands: cmds.map((item) => ({ ...item, exit: 0, log, rerun: { ...red, deadline_ms: 3000 } })),
    });
    expect(await mainRedCover(repo, head)).toBe(true);

    // The same shape with the stop on the green leg itself: the red stays uncovered.
    rmSync(resolve(f.root, 'issues/verify-runs.jsonl'), { force: true });
    seedRun(f, { sha: head, tree, scope: 'merge', commands: cmds.map((item) => ({ ...item, ...red })) });
    seedRun(f, {
      sha: mergeBase,
      tree: baseTree,
      scope: 'merge',
      compares: 'older-head',
      commands: cmds.map((item) => ({ ...item, ...red })),
    });
    seedRun(f, {
      sha: after,
      tree: afterTree,
      scope: 'merge',
      start: '2999-01-01T00:00:00.000Z',
      end: '2999-01-01T00:00:00.000Z',
      commands: cmds.map((item) => ({ ...item, exit: 0, log, deadline_ms: 3000 })),
    });
    expect(await mainRedCover(repo, head)).toBe(false);

    // A seeded red head row whose final leg was stopped is never reused as the --known-red verdict:
    // the pass runs fresh on the tree.
    await failureScript(f, 'alpha');
    const { worktree: kr } = await callerWorktree(f, 'krcaller');
    const krHead: string = await commitIn(kr, 'kr.ts');
    const krTree: string = await command(['git', 'rev-parse', 'HEAD^{tree}'], kr);
    seedRun(f, {
      sha: krHead,
      tree: krTree,
      scope: 'leaf',
      commands: verifyCommands(repo.config, 'leaf').map((item) => ({
        ...item,
        exit: 7,
        log,
        failures: ['alpha'],
        deadline_ms: 3000,
      })),
    });
    const seededCount: number = records(f).length;
    const result: Result = await verify(f, ['--known-red'], kr);
    expect(records(f).length).toBeGreaterThan(seededCount);
    expect(result.stdout).toContain('verify known-red');
  } finally {
    f.clean();
  }
});
