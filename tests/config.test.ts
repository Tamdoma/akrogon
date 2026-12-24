import { test, expect } from 'bun:test';
import { dirname, isAbsolute, resolve } from 'node:path';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { z } from 'zod';
import { fixture, cli, leaf, yaml, printedChecks, type Fixture } from './helpers';
import { command, quote, run, spawnCaptured, type Result } from '../src/shell';
import {
  SeatIndexError,
  ensureLeafTemp,
  globalSchema,
  leafTemp,
  readGlobal,
  readRepo,
  repoSchema,
  seats,
  type GlobalConfig,
  type Repo,
} from '../src/config';

const guarded = (cmd: string): string => `akrogon guard own-modules && sh -c ${quote(cmd)}`;

const runCheck = (name: string, inner: string): string =>
  `akrogon run-check --name ${quote(name)} -- sh -c ${quote(inner)}`;

test('config combines defaults and repo values, reports none, and recalculates worktree base', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      fix_rounds: 2,
      implement: 'inline',
      remote: 'upstream',
      default_branch: 'trunk',
      grounding: 'none',
    });
    const unset = await cli(f, ['config']);
    expect(unset.code).toBe(0);
    expect(Bun.YAML.parse(unset.stdout)).toMatchObject({ max_active: 3 });
    yaml(resolve(f.root, 'issues/config.yaml'), {
      fix_rounds: 2,
      implement: 'inline',
      remote: 'upstream',
      default_branch: 'trunk',
      grounding: 'none',
    });
    await command(['git', 'update-ref', 'refs/remotes/upstream/trunk', 'HEAD'], f.root);
    const config = await cli(f, ['config']);
    expect(config.code).toBe(0);
    expect(Bun.YAML.parse(config.stdout)).toMatchObject({
      max_active: 3,
      repo: f.repo,
      remote: 'upstream',
    });
    expect(Bun.YAML.parse(config.stdout)).not.toHaveProperty('implement');
    expect(Bun.YAML.parse(config.stdout)).not.toHaveProperty('fix_rounds');
    const outside = Bun.YAML.parse((await cli(f, ['config'], f.home)).stdout);
    expect(outside).toMatchObject({
      repo: 'none',
      grounding: 'none',
    });
    expect(outside).not.toHaveProperty('fix_rounds');
    const worktree: string = resolve(f.home, 'work');
    await command(['git', 'worktree', 'add', '-b', 'leaf', worktree], f.root);
    const first: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    expect(Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout)).toMatchObject({
      AKROGON_BASE: first,
      repo: f.repo,
    });
    writeFileSync(resolve(f.root, 'file'), 'next\n');
    await command(['git', 'commit', '-am', 'next'], f.root);
    await command(['git', 'update-ref', 'refs/remotes/upstream/trunk', 'HEAD'], f.root);
    await command(['git', 'rebase', 'upstream/trunk'], worktree);
    const second: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    expect(second).not.toBe(first);
    expect(Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout)).toMatchObject({ AKROGON_BASE: second });
    yaml(resolve(f.root, 'issues/config.yaml'), { max_active: 0, grounding: 'none' });
    const badRepo = await cli(f, ['config']);
    expect(badRepo.code).not.toBe(0);
    expect(badRepo.stderr).toContain('max_active');
    yaml(resolve(f.root, 'issues/config.yaml'), { batch_limit: 2, grounding: 'none' });
    const retired = await cli(f, ['config']);
    expect(retired.code).not.toBe(0);
    expect(retired.stderr).toContain('batch_limit');
  } finally {
    f.clean();
  }
});

test('commonDirectory spawns git once per call and reports failures with cwd', async () => {
  const f: Fixture = await fixture();
  try {
    const nested: string = resolve(f.root, 'issues/open');
    const linked: string = resolve(f.home, 'linked');
    await command(['git', 'worktree', 'add', '-b', 'linked', linked], f.root);
    const nonRepo: string = resolve(f.home, 'nonrepo');
    mkdirSync(nonRepo);
    const expected: string = realpathSync(resolve(f.root, '.git'));
    const realGit: string = await command(['sh', '-c', 'command -v git']);
    const bin: string = resolve(f.home, 'bin');
    mkdirSync(bin);
    const log: string = resolve(f.home, 'git.log');
    writeFileSync(resolve(bin, 'git'), '#!/bin/sh\necho "$1 $2" >> "' + log + '"\nexec "' + realGit + '" "$@"\n', {
      mode: 0o755,
    });
    const toolRoot: string = resolve(import.meta.dir, '..');
    const script: string =
      'import { commonDirectory } from "./src/config.ts";\nconst out = [];\nfor (const cwd of process.argv.slice(2)) out.push(await commonDirectory(cwd));\nconsole.log(JSON.stringify(out));\n';
    const { stdout, stderr, code }: Result = await spawnCaptured(
      [process.execPath, '-e', script, 'placeholder', f.root, nested, linked, nonRepo],
      {
        cwd: toolRoot,
        env: { ...process.env, PATH: bin + ':' + process.env.PATH },
      },
    );
    expect(code).toBe(0);
    expect(stderr.trim()).toBe('');
    expect(JSON.parse(stdout.trim())).toEqual([expected, expected, expected, null]);
    const lines: string[] = readFileSync(log, 'utf8').trim().split('\n');
    expect(lines).toHaveLength(4);
    expect(lines).toEqual(Array(4).fill('rev-parse --git-common-dir'));
    writeFileSync(resolve(bin, 'git'), '#!/bin/sh\necho "fatal: disk gone" >&2\nexit 128\n', { mode: 0o755 });
    const failing: string =
      'import { commonDirectory } from "./src/config.ts";\nawait commonDirectory(process.argv[2]);\n';
    const {
      stdout: failStdout,
      stderr: failStderr,
      code: failCode,
    }: Result = await spawnCaptured([process.execPath, '-e', failing, 'placeholder', f.root], {
      cwd: toolRoot,
      env: { ...process.env, PATH: bin + ':' + process.env.PATH },
    });
    expect(failCode).not.toBe(0);
    expect(failStderr).toContain(f.root);
    expect(failStderr).toContain('disk gone');
    expect(failStdout.trim()).toBe('');
  } finally {
    f.clean();
  }
});

test('config rejects invalid slots shapes and accepts empty slots', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { consultant: { harness: 'fake', model: 'm', effort: 'e' } },
    });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { a: { harness: 'fake', model: 'x' } },
    });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', slots: { a: null } });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', slots: {} });
    expect((await cli(f, ['config'])).code).toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { a: { harness: 'fake', model: 'x"y', effort: 'low' } },
    });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { a: { harness: 'fake', model: "x'y", effort: 'low' } },
    });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { a: { harness: 'fake', model: '   ', effort: 'low' } },
    });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    yaml(resolve(f.home, 'config.yaml'), {
      slots: {
        a: { harness: 'fake', model: 'x"y', effort: 'high' },
        b: { harness: 'fake', model: 'strong-b', effort: 'medium' },
        consultant: { harness: 'fake', model: 'strong-c', effort: 'low' },
      },
      harnesses: { fake: 'fake --model {model} --effort {effort}' },
      repos: { [f.repo]: f.root },
    });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.home, 'config.yaml'), {
      slots: {
        a: { harness: 'fake', model: 'strong-a', effort: 'high' },
        b: { harness: 'fake', model: ' ', effort: 'medium' },
        consultant: { harness: 'fake', model: 'strong-c', effort: 'low' },
      },
      harnesses: { fake: 'fake --model {model} --effort {effort}' },
      repos: { [f.repo]: f.root },
    });
    expect((await cli(f, ['config'])).code).not.toBe(0);
  } finally {
    f.clean();
  }
});

test('config prints merged slots from root, linked worktree, and global outside', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { a: { harness: 'fake', model: 'repo-a', effort: 'low' } },
    });
    const atRoot = await cli(f, ['config']);
    expect(atRoot.code).toBe(0);
    expect(Bun.YAML.parse(atRoot.stdout)).toMatchObject({
      slots: { a: { model: 'repo-a' }, b: { model: 'strong-b' } },
    });
    const linked: string = resolve(f.home, 'linked-slots');
    await command(['git', 'worktree', 'add', '-b', 'linked-slots', linked], f.root);
    const atLinked = await cli(f, ['config'], linked);
    expect(atLinked.code).toBe(0);
    expect(Bun.YAML.parse(atLinked.stdout)).toMatchObject({
      slots: { a: { model: 'repo-a' }, b: { model: 'strong-b' } },
    });
    const outside = await cli(f, ['config'], f.home);
    expect(outside.code).toBe(0);
    expect(Bun.YAML.parse(outside.stdout)).toMatchObject({
      slots: { a: { model: 'strong-a' }, b: { model: 'strong-b' } },
    });
  } finally {
    f.clean();
  }
});

test('config resolves an optional slots.c from repo, global and front matter, and refuses its bad harness', async () => {
  const f: Fixture = await fixture();
  const previous: string | undefined = process.env.AKROGON_HOME;
  process.env.AKROGON_HOME = f.home;
  try {
    // No c anywhere: config still loads and prints no c, so leaves without the recipe run as today.
    const none = await cli(f, ['config']);
    expect(none.code).toBe(0);
    expect((Bun.YAML.parse(none.stdout) as { slots: Record<string, unknown> }).slots).not.toHaveProperty('c');
    // Repo config layer.
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { c: { harness: 'fake', model: 'repo-c', effort: 'low' } },
    });
    const atRepo = await cli(f, ['config']);
    expect(atRepo.code).toBe(0);
    expect(Bun.YAML.parse(atRepo.stdout)).toMatchObject({ slots: { c: { model: 'repo-c' } } });
    // A c recipe naming a harness no template defines is refused.
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { c: { harness: 'absent', model: 'repo-c', effort: 'low' } },
    });
    const bad = await cli(f, ['config']);
    expect(bad.code).not.toBe(0);
    expect(bad.stderr).toContain('absent');
    // Global layer, when the repo names none.
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    const home: string = resolve(f.home, 'config.yaml');
    const global = z
      .object({ slots: z.record(z.string(), z.unknown()) })
      .passthrough()
      .parse(Bun.YAML.parse(readFileSync(home, 'utf8')));
    yaml(home, { ...global, slots: { ...global.slots, c: { harness: 'fake', model: 'global-c', effort: 'low' } } });
    const atGlobal = await cli(f, ['config']);
    expect(atGlobal.code).toBe(0);
    expect(Bun.YAML.parse(atGlobal.stdout)).toMatchObject({ slots: { c: { model: 'global-c' } } });
    // Front matter layer wins nearest, through the same seats() resolution dispatch uses.
    const owner: string = resolve(f.root, 'issues/open/owner-c');
    const leafPath: string = resolve(owner, 'leaf-c');
    mkdirSync(leafPath, { recursive: true });
    writeFileSync(
      resolve(owner, 'ISSUE.md'),
      '---\nslots:\n  c:\n    harness: fake\n    model: owner-c\n    effort: low\n---\n# Done\n',
    );
    const resolved: unknown = seats(readGlobal(), readRepo(f.repo, f.root), leafPath);
    expect((resolved as { c?: { model: string } }).c?.model).toBe('owner-c');
  } finally {
    if (previous === undefined) delete process.env.AKROGON_HOME;
    else process.env.AKROGON_HOME = previous;
    f.clean();
  }
});

test('config in a closed owner worktree prints its ISSUE.md seats', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = resolve(f.home, 'closed-owner');
    await command(['git', 'worktree', 'add', '-b', 'closed-owner', worktree], f.root);
    const owner: string = resolve(f.root, 'issues/closed/done');
    mkdirSync(resolve(owner, 'own'), { recursive: true });
    writeFileSync(
      resolve(owner, 'ISSUE.md'),
      '---\nslots:\n  a:\n    harness: fake\n    model: owner-a\n    effort: low\n---\n# Done\n',
    );
    yaml(resolve(owner, 'own/state.yaml'), {
      slug: 'own',
      phase: 'merged',
      created: '2026-09-10',
      repo: f.repo,
      'blocked-by': [],
      worktree,
    });
    const result: Result = await cli(f, ['config'], worktree);
    expect(result.code).toBe(0);
    expect(Bun.YAML.parse(result.stdout)).toMatchObject({ slots: { a: { model: 'owner-a' } } });
  } finally {
    f.clean();
  }
});

test('config prints worktree_store matching the leaf path for every root shape and caller', async () => {
  const f: Fixture = await fixture();
  try {
    const root: string = realpathSync(f.root);
    type StoreParsed = { worktree_root?: string | null; worktree_store: string };
    const check = (parsed: StoreParsed, worktreeStore: string): void => {
      expect(parsed.worktree_store).toBe(worktreeStore);
      expect(isAbsolute(parsed.worktree_store)).toBe(true);
    };
    const unset = Bun.YAML.parse((await cli(f, ['config'])).stdout) as StoreParsed;
    expect(unset.worktree_root ?? null).toBeNull();
    check(unset, resolve(f.home, '.akrogon/worktrees', f.repo));
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', worktree_root: '~/custom/trees' });
    const custom = Bun.YAML.parse((await cli(f, ['config'])).stdout) as StoreParsed;
    expect(custom.worktree_root).toBe('~/custom/trees');
    check(custom, resolve(f.home, 'custom/trees'));
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', worktree_root: '~/x' });
    const tilde = Bun.YAML.parse((await cli(f, ['config'])).stdout) as StoreParsed;
    expect(tilde.worktree_root).toBe('~/x');
    check(tilde, resolve(f.home, 'x'));
    const absolute: string = resolve(f.home, 'absolute-trees');
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', worktree_root: absolute });
    const atRoot = Bun.YAML.parse((await cli(f, ['config'])).stdout) as StoreParsed;
    expect(atRoot.worktree_root).toBe(absolute);
    check(atRoot, absolute);
    const sibling: string = `${root}2/trees`;
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', worktree_root: sibling });
    const atSibling = Bun.YAML.parse((await cli(f, ['config'])).stdout) as StoreParsed;
    expect(atSibling.worktree_root).toBe(sibling);
    check(atSibling, sibling);
    const linked: string = resolve(f.home, 'linked-store');
    await command(['git', 'worktree', 'add', '-b', 'linked-store', linked], f.root);
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', worktree_root: absolute });
    const atLinked = Bun.YAML.parse((await cli(f, ['config'], linked)).stdout) as StoreParsed;
    expect(atLinked.worktree_root).toBe(absolute);
    check(atLinked, absolute);
    expect(atLinked.worktree_store).toBe(atRoot.worktree_store);
    const outside = Bun.YAML.parse((await cli(f, ['config'], f.home)).stdout);
    expect(outside).toMatchObject({ repo: 'none' });
    expect(outside).not.toHaveProperty('worktree_store');
  } finally {
    f.clean();
  }
});

const refusedStores: [string, (f: Fixture) => string, (f: Fixture) => string][] = [
  ['relative inside the checkout', () => 'issues/worktrees', (f) => resolve(realpathSync(f.root), 'issues/worktrees')],
  ['absolute inside the checkout', (f) => resolve(f.root, 'worktrees'), (f) => `${realpathSync(f.root)}/worktrees`],
  ['a symlinked alias of the checkout', () => '~/alias/trees', (f) => `${realpathSync(f.root)}/trees`],
];

test.each(refusedStores)(
  'config refuses a worktree store %s naming the key, store and checkout',
  async (_shape, worktreeRoot, resolvedStore) => {
    const f: Fixture = await fixture();
    try {
      symlinkSync(f.root, resolve(f.home, 'alias'));
      yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', worktree_root: worktreeRoot(f) });
      const result: Result = await cli(f, ['config']);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('worktree_root');
      expect(result.stderr).toContain('issues/config.yaml');
      expect(result.stderr).toContain(resolvedStore(f));
      expect(result.stderr).toContain(realpathSync(f.root));
    } finally {
      f.clean();
    }
  },
);

test('config loads and prints a machine slots.consultant recipe', async () => {
  const f: Fixture = await fixture();
  try {
    const file: string = resolve(f.home, 'config.yaml');
    const global = z
      .object({ slots: z.record(z.string(), z.unknown()) })
      .passthrough()
      .parse(Bun.YAML.parse(readFileSync(file, 'utf8')));
    yaml(file, {
      ...global,
      slots: {
        ...global.slots,
        consultant: { harness: 'fake', model: 'recipe-m', effort: 'low' },
      },
    });
    const recipe: object = { consultant: { harness: 'fake', model: 'recipe-m', effort: 'low' } };
    const inside: Result = await cli(f, ['config']);
    expect(inside.code).toBe(0);
    expect(Bun.YAML.parse(inside.stdout)).toMatchObject({ slots: recipe });
    const outside: Result = await cli(f, ['config'], f.home);
    expect(outside.code).toBe(0);
    expect(Bun.YAML.parse(outside.stdout)).toMatchObject({ slots: recipe });
  } finally {
    f.clean();
  }
});

test('config refuses a machine config without slots.consultant, naming the file and the key', async () => {
  const f: Fixture = await fixture();
  try {
    const file: string = resolve(f.home, 'config.yaml');
    const global = z
      .object({ slots: z.record(z.string(), z.unknown()) })
      .passthrough()
      .parse(Bun.YAML.parse(readFileSync(file, 'utf8')));
    const { consultant: _recipe, ...slots } = global.slots;
    yaml(file, { ...global, slots });
    const refused: Result = await cli(f, ['config']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain(file);
    expect(refused.stderr).toContain('consultant');
  } finally {
    f.clean();
  }
});

test('config refuses a machine slots.consultant whose harness is not in harnesses, naming the key', async () => {
  const f: Fixture = await fixture();
  try {
    const file: string = resolve(f.home, 'config.yaml');
    const global = z
      .object({ slots: z.record(z.string(), z.unknown()) })
      .passthrough()
      .parse(Bun.YAML.parse(readFileSync(file, 'utf8')));
    yaml(file, {
      ...global,
      slots: { ...global.slots, consultant: { harness: 'absent', model: 'm', effort: 'low' } },
    });
    const refused: Result = await cli(f, ['config']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('consultant');
    expect(refused.stderr).toContain('absent');
  } finally {
    f.clean();
  }
});

test.each([
  { name: 'a missing model', recipe: { harness: 'fake', effort: 'low' }, field: 'model' },
  { name: 'a missing effort', recipe: { harness: 'fake', model: 'm' }, field: 'effort' },
  { name: 'a blank model', recipe: { harness: 'fake', model: '   ', effort: 'low' }, field: 'model' },
  { name: 'a blank effort', recipe: { harness: 'fake', model: 'm', effort: '' }, field: 'effort' },
])('config refuses a machine slots.consultant with $name, naming the key', async ({ recipe, field }) => {
  const f: Fixture = await fixture();
  try {
    const file: string = resolve(f.home, 'config.yaml');
    const global = z
      .object({ slots: z.record(z.string(), z.unknown()) })
      .passthrough()
      .parse(Bun.YAML.parse(readFileSync(file, 'utf8')));
    yaml(file, { ...global, slots: { ...global.slots, consultant: recipe } });
    const refused: Result = await cli(f, ['config']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('consultant');
    expect(refused.stderr).toContain(field);
  } finally {
    f.clean();
  }
});

test('config refuses slots.consultant in the repo issues/config.yaml', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { consultant: { harness: 'fake', model: 'm', effort: 'e' } },
    });
    const refused: Result = await cli(f, ['config']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('consultant');
  } finally {
    f.clean();
  }
});

test('seats refuses slots.consultant in ISSUE.md front matter naming the file and key', async () => {
  const f: Fixture = await fixture();
  const previous: string | undefined = process.env.AKROGON_HOME;
  process.env.AKROGON_HOME = f.home;
  try {
    const root: string = realpathSync(f.root);
    yaml(resolve(root, 'issues/config.yaml'), { grounding: 'none' });
    const global: GlobalConfig = readGlobal();
    const repo: Repo = readRepo(f.repo, root);
    const owner: string = resolve(root, 'issues/open/issue');
    const leafPath: string = resolve(owner, 'leaf');
    mkdirSync(leafPath, { recursive: true });
    const file: string = resolve(owner, 'ISSUE.md');
    writeFileSync(file, '---\nslots:\n  consultant:\n    harness: fake\n    model: m\n    effort: low\n---\n# t\n');
    try {
      seats(global, repo, leafPath);
      throw new Error('seats did not throw');
    } catch (error) {
      expect(error).toBeInstanceOf(SeatIndexError);
      expect((error as SeatIndexError).file).toBe(file);
      expect((error as Error).message).toContain('consultant');
    }
  } finally {
    if (previous === undefined) delete process.env.AKROGON_HOME;
    else process.env.AKROGON_HOME = previous;
    f.clean();
  }
});

test('config prints per-repo merged slots with two overrides', async () => {
  const f: Fixture = await fixture();
  const g: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { a: { harness: 'fake', model: 'f-a', effort: 'low' } },
    });
    yaml(resolve(g.root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { b: { harness: 'fake', model: 'g-b', effort: 'low' } },
    });
    const global = Bun.YAML.parse(readFileSync(resolve(f.home, 'config.yaml'), 'utf8')) as object;
    yaml(resolve(f.home, 'config.yaml'), { ...global, repos: { [f.repo]: f.root, [g.repo]: g.root } });
    const fConfig = await cli(f, ['config'], f.root);
    expect(fConfig.code).toBe(0);
    expect(Bun.YAML.parse(fConfig.stdout)).toMatchObject({
      repo: f.repo,
      slots: { a: { model: 'f-a' }, b: { model: 'strong-b' } },
    });
    const gConfig = await cli(f, ['config'], g.root);
    expect(gConfig.code).toBe(0);
    expect(Bun.YAML.parse(gConfig.stdout)).toMatchObject({
      repo: g.repo,
      slots: { a: { model: 'strong-a' }, b: { model: 'g-b' } },
    });
  } finally {
    f.clean();
    g.clean();
  }
});

test('config reports merge_checks separately from checks', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    expect(Bun.YAML.parse((await cli(f, ['config'])).stdout)).toMatchObject({ merge_checks: {} });
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { test: 'bun test' },
      merge_checks: { full: 'bun run verify' },
      grounding: 'none',
    });
    const result = await cli(f, ['config']);
    expect(result.code).toBe(0);
    expect(Bun.YAML.parse(result.stdout)).toMatchObject({
      checks: { test: runCheck('test', guarded('bun test')) },
      merge_checks: { full: 'akrogon verify --attempt <id>' },
    });
  } finally {
    f.clean();
  }
});

test('config requires explicit grounding', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'bun test' } });
    expect((await cli(f, ['config'])).code).not.toBe(0);
    yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'bun test' }, grounding: 'none' });
    const result = await cli(f, ['config']);
    expect(result.code).toBe(0);
    expect(Bun.YAML.parse(result.stdout)).toMatchObject({ grounding: 'none' });
  } finally {
    f.clean();
  }
});

async function installFixture(f: Fixture, config: object): Promise<void> {
  mkdirSync(resolve(f.root, 'vendor/widget'), { recursive: true });
  writeFileSync(resolve(f.root, 'vendor/widget/package.json'), JSON.stringify({ name: 'widget', version: '1.0.0' }));
  writeFileSync(resolve(f.root, 'vendor/widget/index.js'), 'module.exports = 1;\n');
  writeFileSync(
    resolve(f.root, 'package.json'),
    JSON.stringify({ name: 'repo', dependencies: { widget: 'file:vendor/widget' } }),
  );
  writeFileSync(resolve(f.root, '.gitignore'), '.env\nnode_modules/\n');
  await command(['bun', 'install'], f.root);
  await command(['git', 'add', '.'], f.root);
  await command(['git', 'commit', '-m', 'fixture install'], f.root);
  yaml(resolve(f.root, 'issues/config.yaml'), config);
}

test('config composes setup into printed checks and advisory; merge_checks print the merge-turn route', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      setup: 'bun install --frozen-lockfile',
      checks: { t: 'bun test' },
      merge_checks: { m: 'bun run verify' },
      advisory: ['bun run lint'],
      grounding: 'none',
    });
    const composed = (cmd: string): string =>
      `flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c 'bun install --frozen-lockfile' && akrogon guard own-modules && sh -c ${quote(cmd)}`;
    type Printed = { checks: Record<string, string>; merge_checks: Record<string, string>; advisory: string[] };
    const atRoot = Bun.YAML.parse((await cli(f, ['config'])).stdout) as Printed;
    expect(atRoot).toMatchObject({
      setup: 'bun install --frozen-lockfile',
      checks: { t: runCheck('t', composed('bun test')) },
      merge_checks: { m: 'akrogon verify --attempt <id>' },
      advisory: [runCheck('advisory-0', composed('bun run lint'))],
    });
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '--detach', worktree, 'HEAD'], f.root);
    const atWorktree = Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout) as Printed;
    expect(atWorktree.checks).toEqual(atRoot.checks);
    expect(atWorktree.merge_checks).toEqual(atRoot.merge_checks);
    expect(atWorktree.advisory).toEqual(atRoot.advisory);
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { t: 'bun test' },
      merge_checks: { m: 'bun run verify' },
      advisory: ['bun run lint'],
      grounding: 'none',
    });
    expect(Bun.YAML.parse((await cli(f, ['config'])).stdout)).toMatchObject({
      checks: { t: runCheck('t', guarded('bun test')) },
      merge_checks: { m: 'akrogon verify --attempt <id>' },
      advisory: [runCheck('advisory-0', guarded('bun run lint'))],
    });
  } finally {
    f.clean();
  }
});

test('config printed check installs into a fresh worktree without a separate install step', async () => {
  const f: Fixture = await fixture();
  try {
    const check: ReturnType<typeof printedChecks> = printedChecks(f);
    await installFixture(f, {
      setup: 'bun install --frozen-lockfile',
      checks: { resolve: `bun -e 'console.log(require.resolve("widget"))'` },
      grounding: 'none',
    });
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '--detach', worktree, 'HEAD'], f.root);
    leaf(f, 'check', 'implement', { worktree });
    const printed: string = (
      Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout) as { checks: Record<string, string> }
    ).checks.resolve;
    const result: Result = await check(printed, worktree);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain(`${worktree}/node_modules/widget/`);
  } finally {
    f.clean();
  }
});

test('config printed check resolves the worktree lockfile version over the root install', async () => {
  const f: Fixture = await fixture();
  try {
    const check: ReturnType<typeof printedChecks> = printedChecks(f);
    await installFixture(f, {
      setup: 'bun install --frozen-lockfile',
      checks: {
        version: `bun -e 'console.log(require("widget/package.json").version); console.log(require.resolve("widget"))'`,
      },
      grounding: 'none',
    });
    mkdirSync(resolve(f.root, 'vendor/widget2'), { recursive: true });
    writeFileSync(resolve(f.root, 'vendor/widget2/package.json'), JSON.stringify({ name: 'widget', version: '2.0.0' }));
    writeFileSync(resolve(f.root, 'vendor/widget2/index.js'), 'module.exports = 2;\n');
    writeFileSync(
      resolve(f.root, 'package.json'),
      JSON.stringify({ name: 'repo', dependencies: { widget: 'file:vendor/widget2' } }),
    );
    await command(['bun', 'install', '--lockfile-only'], f.root);
    await command(['git', 'add', '.'], f.root);
    await command(['git', 'commit', '-m', 'widget2'], f.root);
    expect(JSON.parse(readFileSync(resolve(f.root, 'node_modules/widget/package.json'), 'utf8')).version).toBe('1.0.0');
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '--detach', worktree, 'HEAD'], f.root);
    leaf(f, 'check', 'implement', { worktree });
    const printed: string = (
      Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout) as { checks: Record<string, string> }
    ).checks.version;
    const result: Result = await check(printed, worktree);
    expect(result.code).toBe(0);
    expect(result.stdout.split('\n')).toContain('2.0.0');
    expect(result.stdout).toContain(`${worktree}/node_modules/`);
    expect(result.stdout).not.toContain(`${f.root}/node_modules/`);
  } finally {
    f.clean();
  }
});

test('config printed checks run concurrently in one worktree and leave it clean', async () => {
  const f: Fixture = await fixture();
  try {
    const check: ReturnType<typeof printedChecks> = printedChecks(f);
    await installFixture(f, {
      setup: 'bun install --frozen-lockfile',
      checks: { a: 'true', b: 'true', c: 'true', d: 'true' },
      grounding: 'none',
    });
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '--detach', worktree, 'HEAD'], f.root);
    leaf(f, 'check', 'implement', { worktree });
    const checks: Record<string, string> = (
      Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout) as { checks: Record<string, string> }
    ).checks;
    const results: Result[] = await Promise.all(
      Object.values(checks).map((printed: string) => check(printed, worktree)),
    );
    expect(results.map((result: Result) => result.code)).toEqual([0, 0, 0, 0]);
    expect(await command(['git', 'status', '--porcelain'], worktree)).toBe('');
  } finally {
    f.clean();
  }
});

test('config printed check skips both sides of a || b when the frozen lockfile mismatches', async () => {
  const f: Fixture = await fixture();
  try {
    const check: ReturnType<typeof printedChecks> = printedChecks(f);
    await installFixture(f, {
      setup: 'bun install --frozen-lockfile',
      checks: { either: `touch ${f.home}/a || touch ${f.home}/b` },
      grounding: 'none',
    });
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '--detach', worktree, 'HEAD'], f.root);
    leaf(f, 'check', 'implement', { worktree });
    mkdirSync(resolve(worktree, 'vendor/widget2'), { recursive: true });
    writeFileSync(
      resolve(worktree, 'vendor/widget2/package.json'),
      JSON.stringify({ name: 'widget', version: '2.0.0' }),
    );
    writeFileSync(
      resolve(worktree, 'package.json'),
      JSON.stringify({ name: 'repo', dependencies: { widget: 'file:vendor/widget2' } }),
    );
    const printed: string = (
      Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout) as { checks: Record<string, string> }
    ).checks.either;
    const result: Result = await check(printed, worktree);
    expect(result.code).not.toBe(0);
    expect(result.stderr.toLowerCase()).toContain('lockfile');
    expect(existsSync(resolve(f.home, 'a'))).toBe(false);
    expect(existsSync(resolve(f.home, 'b'))).toBe(false);
  } finally {
    f.clean();
  }
});

test('config runs all of setup inside the install lock', async () => {
  const f: Fixture = await fixture();
  try {
    const check: ReturnType<typeof printedChecks> = printedChecks(f);
    const marker: string = resolve(f.home, 'setup-marker');
    await installFixture(f, {
      setup: `mkdir -p node_modules && touch ${marker} && ! flock -n "$(git rev-parse --git-path akrogon-install.lock)" true`,
      checks: { ok: 'true' },
      grounding: 'none',
    });
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '--detach', worktree, 'HEAD'], f.root);
    leaf(f, 'check', 'implement', { worktree });
    const printed: string = (
      Bun.YAML.parse((await cli(f, ['config'], worktree)).stdout) as { checks: Record<string, string> }
    ).checks.ok;
    const result: Result = await check(printed, worktree);
    expect(result.code).toBe(0);
    expect(existsSync(marker)).toBe(true);
  } finally {
    f.clean();
  }
});

test('seats resolves index seats nearest-first and reports each seat source', async () => {
  const f: Fixture = await fixture();
  const previous: string | undefined = process.env.AKROGON_HOME;
  process.env.AKROGON_HOME = f.home;
  try {
    const root: string = realpathSync(f.root);
    yaml(resolve(root, 'issues/config.yaml'), {
      grounding: 'none',
      slots: { b: { harness: 'fake', model: 'repo-b', effort: 'low' } },
    });
    const global: GlobalConfig = readGlobal();
    const repo: Repo = readRepo(f.repo, root);
    const repoConfig: string = resolve(root, 'issues/config.yaml');
    const machineConfig: string = resolve(f.home, 'config.yaml');
    const owner: string = resolve(root, 'issues/open/issue');
    mkdirSync(resolve(owner, 'depth2'), { recursive: true });
    const issueFile: string = resolve(owner, 'ISSUE.md');
    writeFileSync(
      issueFile,
      '---\nslots:\n  a:\n    harness: fake\n    model: index-a\n    effort: low\n---\n# Title\n',
    );
    const two = seats(global, repo, resolve(owner, 'depth2'));
    expect(two.a).toEqual({ harness: 'fake', model: 'index-a', effort: 'low' });
    expect(two.b).toEqual({ harness: 'fake', model: 'repo-b', effort: 'low' });
    expect(two.source).toEqual({ a: issueFile, b: repoConfig });
    mkdirSync(resolve(root, 'issues/closed/done/leaf3'), { recursive: true });
    const closedFile: string = resolve(root, 'issues/closed/done/ISSUE.md');
    writeFileSync(
      closedFile,
      '---\nslots:\n  b:\n    harness: fake\n    model: closed-b\n    effort: low\n---\n# Done\n',
    );
    const closed = seats(global, repo, resolve(root, 'issues/closed/done/leaf3'));
    expect(closed.b).toEqual({ harness: 'fake', model: 'closed-b', effort: 'low' });
    expect(closed.source).toEqual({ a: machineConfig, b: closedFile });
    const epic: string = resolve(root, 'issues/open/epic');
    mkdirSync(resolve(epic, 'thing/leaf3'), { recursive: true });
    const epicFile: string = resolve(epic, 'EPIC.md');
    writeFileSync(
      epicFile,
      '---\nslots:\n  a:\n    harness: fake\n    model: epic-a\n    effort: low\n  b:\n    harness: fake\n    model: epic-b\n    effort: high\n---\n# Epic\n',
    );
    const issue3File: string = resolve(epic, 'thing/ISSUE.md');
    writeFileSync(
      issue3File,
      '---\nslots:\n  a:\n    harness: fake\n    model: issue-a\n    effort: high\n---\n# Issue\n',
    );
    const three = seats(global, repo, resolve(epic, 'thing/leaf3'));
    expect(three.a).toEqual({ harness: 'fake', model: 'issue-a', effort: 'high' });
    expect(three.b).toEqual({ harness: 'fake', model: 'epic-b', effort: 'high' });
    expect(three.source).toEqual({ a: issue3File, b: epicFile });
    writeFileSync(resolve(owner, 'ISSUE.md'), '# No front matter\n');
    const plain = seats(global, repo, resolve(owner, 'depth2'));
    expect(plain.source).toEqual({ a: machineConfig, b: repoConfig });
    expect(plain.a.model).toBe('strong-a');
    const stray = seats(global, repo, resolve(root, 'elsewhere/leaf'));
    expect(stray.source).toEqual({ a: machineConfig, b: repoConfig });
  } finally {
    if (previous === undefined) delete process.env.AKROGON_HOME;
    else process.env.AKROGON_HOME = previous;
    f.clean();
  }
});

test('seats throws SeatIndexError naming the file and seat for malformed indexes', async () => {
  const f: Fixture = await fixture();
  const previous: string | undefined = process.env.AKROGON_HOME;
  process.env.AKROGON_HOME = f.home;
  try {
    const root: string = realpathSync(f.root);
    yaml(resolve(root, 'issues/config.yaml'), { grounding: 'none' });
    const global: GlobalConfig = readGlobal();
    const repo: Repo = readRepo(f.repo, root);
    const owner: string = resolve(root, 'issues/open/issue');
    const leafPath: string = resolve(owner, 'bad');
    mkdirSync(leafPath, { recursive: true });
    const file: string = resolve(owner, 'ISSUE.md');
    const failure = (body: string, needles: string[]): void => {
      writeFileSync(file, body);
      try {
        seats(global, repo, leafPath);
        throw new Error('seats did not throw');
      } catch (error) {
        expect(error).toBeInstanceOf(SeatIndexError);
        expect((error as SeatIndexError).file).toBe(file);
        for (const needle of needles) expect((error as Error).message).toContain(needle);
      }
    };
    failure('---\nslots:\n\t- x\n---\n# t\n', [file]);
    failure('---\nslots:\n  a:\n    harness: fake\n    model: a\n    effort: low\n', [file]);
    failure('---\nfoo: 1\n---\n# t\n', [file, 'foo']);
    failure('---\n---\n# t\n', [file]);
    failure('---\nslots: 5\n---\n# t\n', [file, 'slots']);
    failure('---\nslots:\n  a:\n    harness: fake\n    model: a\n---\n# t\n', [file, 'slots.a']);
    failure('---\nslots:\n  a:\n    harness: fake\n    model: "   "\n    effort: low\n---\n# t\n', [file, 'slots.a']);
    failure('---\nslots:\n  a:\n    harness: fake\n    model: "x\'y"\n    effort: low\n---\n# t\n', [file, 'slots.a']);
    failure('---\nslots:\n  a:\n    harness: absent\n    model: a\n    effort: low\n---\n# t\n', [file, 'a', 'absent']);
    rmSync(file);
    expect(seats(global, repo, leafPath).source.a).toBe(resolve(f.home, 'config.yaml'));
  } finally {
    if (previous === undefined) delete process.env.AKROGON_HOME;
    else process.env.AKROGON_HOME = previous;
    f.clean();
  }
});

test('config prints leaf-resolved slots in a managed leaf worktree only', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    const worktree: string = resolve(f.root, 'issues/worktrees/managed-leaf');
    await command(['git', 'worktree', 'add', '-b', 'managed-leaf', worktree], f.root);
    leaf(f, 'managed-leaf', 'implement', { worktree }, 'issue');
    const indexFile: string = resolve(f.root, 'issues/open/issue/ISSUE.md');
    writeFileSync(
      indexFile,
      '---\nslots:\n  a:\n    harness: fake\n    model: index-a\n    effort: low\n---\n# Title\n',
    );
    const atWorktree = await cli(f, ['config'], worktree);
    expect(atWorktree.code).toBe(0);
    const parsed = Bun.YAML.parse(atWorktree.stdout) as { slots: Record<string, unknown> };
    expect(parsed.slots).toEqual({
      a: { harness: 'fake', model: 'index-a', effort: 'low' },
      b: { harness: 'fake', model: 'strong-b', effort: 'medium' },
      consultant: { harness: 'fake', model: 'strong-c', effort: 'low' },
    });
    expect(parsed.slots).not.toHaveProperty('source');
    mkdirSync(resolve(worktree, 'sub/dir'), { recursive: true });
    const atSubdir = await cli(f, ['config'], resolve(worktree, 'sub/dir'));
    expect(atSubdir.code).toBe(0);
    expect(Bun.YAML.parse(atSubdir.stdout)).toMatchObject({ slots: { a: { model: 'index-a' } } });
    const atRoot = await cli(f, ['config']);
    expect(Bun.YAML.parse(atRoot.stdout)).toMatchObject({
      slots: { a: { model: 'strong-a' }, b: { model: 'strong-b' } },
    });
    const linked: string = resolve(f.home, 'linked-leaf');
    await command(['git', 'worktree', 'add', '-b', 'linked-leaf', linked], f.root);
    const atLinked = await cli(f, ['config'], linked);
    expect(Bun.YAML.parse(atLinked.stdout)).toMatchObject({ slots: { a: { model: 'strong-a' } } });
    const outside = await cli(f, ['config'], f.home);
    expect(Bun.YAML.parse(outside.stdout)).toMatchObject({ repo: 'none', slots: { a: { model: 'strong-a' } } });
    writeFileSync(indexFile, '# No front matter\n');
    const plain = await cli(f, ['config'], worktree);
    expect(plain.code).toBe(0);
    expect(Bun.YAML.parse(plain.stdout)).toMatchObject({ slots: { a: { model: 'strong-a' } } });
    writeFileSync(indexFile, '---\nfoo: 1\n---\n# t\n');
    const extra = await cli(f, ['config'], worktree);
    expect(extra.code).not.toBe(0);
    expect(extra.stderr).toContain(indexFile);
    writeFileSync(indexFile, '---\nslots: {a: {harness: fake, model: "x"}}\n---\n# t\n');
    const garbage = await cli(f, ['config'], worktree);
    expect(garbage.code).not.toBe(0);
    expect(garbage.stderr).toContain(indexFile);
    writeFileSync(indexFile, '---\nslots:\n  a:\n    harness: absent\n    model: a\n    effort: low\n---\n# t\n');
    const missing = await cli(f, ['config'], worktree);
    expect(missing.code).not.toBe(0);
    expect(missing.stderr).toContain(indexFile);
    expect(missing.stderr).toContain('absent');
  } finally {
    f.clean();
  }
});

test('config defaults merge_covers to empty and prints it', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    const result = await cli(f, ['config']);
    expect(result.code).toBe(0);
    expect(Bun.YAML.parse(result.stdout)).toMatchObject({ merge_covers: [] });
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { keep: 'true', drop: 'true' },
      merge_checks: { full: 'true' },
      merge_covers: ['drop'],
      grounding: 'none',
    });
    const set = await cli(f, ['config']);
    expect(set.code).toBe(0);
    expect(Bun.YAML.parse(set.stdout)).toMatchObject({ merge_covers: ['drop'] });
  } finally {
    f.clean();
  }
});

test('config refuses unknown merge_covers names and empty merge_checks with covers', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { keep: 'true' },
      merge_checks: { full: 'true' },
      merge_covers: ['nope'],
      grounding: 'none',
    });
    const unknown = await cli(f, ['config']);
    expect(unknown.code).not.toBe(0);
    expect(unknown.stderr).toContain(f.repo);
    expect(unknown.stderr).toContain('nope');
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { keep: 'true' },
      merge_covers: ['keep'],
      grounding: 'none',
    });
    const empty = await cli(f, ['config']);
    expect(empty.code).not.toBe(0);
    expect(empty.stderr).toContain(f.repo);
    expect(empty.stderr).toContain('keep');
  } finally {
    f.clean();
  }
});

test('config leaves merge_covers unwrapped when setup is set', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      setup: 'bun install --frozen-lockfile',
      checks: { keep: 'true', drop: 'true' },
      merge_checks: { full: 'true' },
      merge_covers: ['drop'],
      grounding: 'none',
    });
    const result = await cli(f, ['config']);
    expect(result.code).toBe(0);
    const parsed = Bun.YAML.parse(result.stdout) as {
      checks: Record<string, string>;
      merge_covers: string[];
    };
    expect(parsed.merge_covers).toEqual(['drop']);
    expect(parsed.checks.keep).toContain('flock');
  } finally {
    f.clean();
  }
});

test('config accepts env and tools lists and refuses bad and reserved env names', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = resolve(f.root, 'issues/config.yaml');
    yaml(path, { grounding: 'none' });
    expect(Bun.YAML.parse((await cli(f, ['config'])).stdout)).toMatchObject({ env: [], tools: [] });
    yaml(path, { grounding: 'none', env: ['API_KEY', '_TOKEN'], tools: ['ffmpeg'] });
    const set = await cli(f, ['config']);
    expect(set.code).toBe(0);
    expect(Bun.YAML.parse(set.stdout)).toMatchObject({ env: ['API_KEY', '_TOKEN'], tools: ['ffmpeg'] });
    for (const name of ['api_key', '9LIVES', 'HAS-DASH']) {
      yaml(path, { grounding: 'none', env: [name] });
      const bad = await cli(f, ['config']);
      expect(bad.code).not.toBe(0);
      expect(bad.stderr).toContain('env');
      expect(bad.stderr).toContain(name);
    }
    for (const name of [
      'TMPDIR',
      'AKROGON_BASE',
      'NODE_PATH',
      'BUN_OPTIONS',
      'BUN_INSTALL_CACHE_DIR',
      'FFMPEG_BIN',
      'CHROME_PATH',
      'CDP_BROWSER_BINARY',
      'DBUS_SESSION_BUS_ADDRESS',
    ]) {
      yaml(path, { grounding: 'none', env: [name] });
      const reserved = await cli(f, ['config']);
      expect(reserved.code).not.toBe(0);
      expect(reserved.stderr).toContain('env');
      expect(reserved.stderr).toContain(name);
    }
  } finally {
    f.clean();
  }
});

test('config refuses DBUS_SESSION_BUS_ADDRESS in pass_env', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none', pass_env: ['DBUS_SESSION_BUS_ADDRESS'] });
    const reserved = await cli(f, ['config']);
    expect(reserved.code).not.toBe(0);
    expect(reserved.stderr).toContain('pass_env');
    expect(reserved.stderr).toContain('DBUS_SESSION_BUS_ADDRESS');
  } finally {
    f.clean();
  }
});

test('config refuses AKROGON_SESSIONS and AKROGON_SESSION_MINUTES in env and pass_env', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = resolve(f.root, 'issues/config.yaml');
    for (const field of ['env', 'pass_env']) {
      for (const name of ['AKROGON_SESSIONS', 'AKROGON_SESSION_MINUTES']) {
        yaml(path, { grounding: 'none', [field]: [name] });
        const reserved = await cli(f, ['config']);
        expect(reserved.code, `${field} ${name}`).not.toBe(0);
        expect(reserved.stderr, `${field} ${name}`).toContain(field);
        expect(reserved.stderr, `${field} ${name}`).toContain(name);
      }
    }
  } finally {
    f.clean();
  }
});

test('config refuses AKROGON_CHECK_CALLER in env and pass_env', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = resolve(f.root, 'issues/config.yaml');
    for (const field of ['env', 'pass_env']) {
      yaml(path, { grounding: 'none', [field]: ['AKROGON_CHECK_CALLER'] });
      const reserved = await cli(f, ['config']);
      expect(reserved.code, field).not.toBe(0);
      expect(reserved.stderr, field).toContain(field);
      expect(reserved.stderr, field).toContain('AKROGON_CHECK_CALLER');
    }
  } finally {
    f.clean();
  }
});

test('config refuses AKROGON_CHECK_DEADLINE_MS in env and pass_env, and the operator docs name it', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = resolve(f.root, 'issues/config.yaml');
    for (const field of ['env', 'pass_env']) {
      yaml(path, { grounding: 'none', [field]: ['AKROGON_CHECK_DEADLINE_MS'] });
      const reserved = await cli(f, ['config']);
      expect(reserved.code, field).not.toBe(0);
      expect(reserved.stderr, field).toContain(field);
      expect(reserved.stderr, field).toContain('AKROGON_CHECK_DEADLINE_MS');
    }
    const docs: string = ['config.md', 'files.md']
      .map((page) => readFileSync(resolve(import.meta.dir, '../docs/reference', page), 'utf8'))
      .join('\n');
    expect(docs).toContain('AKROGON_CHECK_DEADLINE_MS');
  } finally {
    f.clean();
  }
});

test('ensureLeafTemp creates every level private and refuses a symlinked root', () => {
  const previous: string | undefined = process.env.AKROGON_LEAF_TEMP_ROOT;
  const dir: string = mkdtempSync(resolve(tmpdir(), 'leaf-temp-'));
  const repo: Repo = { name: 'repo', root: '/r', config: repoSchema.parse({ grounding: 'none' }) };
  try {
    process.env.AKROGON_LEAF_TEMP_ROOT = resolve(dir, 'root');
    const leaf: string = ensureLeafTemp(repo, 's');
    for (const path of [resolve(dir, 'root'), dirname(leaf), leaf]) expect(statSync(path).mode & 0o777).toBe(0o700);
    symlinkSync(resolve(dir, 'root'), resolve(dir, 'link'));
    process.env.AKROGON_LEAF_TEMP_ROOT = resolve(dir, 'link');
    expect(() => ensureLeafTemp(repo, 's')).toThrow('Refusing leaf temp path (not a directory)');
  } finally {
    rmSync(dir, { recursive: true, force: true });
    if (previous === undefined) delete process.env.AKROGON_LEAF_TEMP_ROOT;
    else process.env.AKROGON_LEAF_TEMP_ROOT = previous;
  }
});

test('leafTemp defaults to a per-user /var/tmp root with hashed repo and leaf folders and keeps the override', () => {
  const previous: string | undefined = process.env.AKROGON_LEAF_TEMP_ROOT;
  const repo: Repo = { name: 'repo', root: '/r', config: repoSchema.parse({ grounding: 'none' }) };
  try {
    delete process.env.AKROGON_LEAF_TEMP_ROOT;
    const path: string = leafTemp(repo, 'long-slug');
    expect(path).toMatch(new RegExp(`^/var/tmp/akr-${process.getuid!()}/[0-9a-f]{4}/[0-9a-f]{8}$`));
    expect(existsSync(path)).toBe(false);
    expect(dirname(leafTemp(repo, 'other'))).toBe(dirname(path));
    process.env.AKROGON_LEAF_TEMP_ROOT = '/x/leaf-temp';
    expect(leafTemp(repo, 's').startsWith('/x/leaf-temp/')).toBe(true);
  } finally {
    if (previous === undefined) delete process.env.AKROGON_LEAF_TEMP_ROOT;
    else process.env.AKROGON_LEAF_TEMP_ROOT = previous;
  }
});

test('machine config accepts a prefixes map without changing commands and refuses a bad prefix naming its key', async () => {
  const f: Fixture = await fixture();
  try {
    const file: string = resolve(f.home, 'config.yaml');
    const global: object = Bun.YAML.parse(readFileSync(file, 'utf8')) as object;
    const before: Result = await cli(f, ['config']);
    expect(before.code).toBe(0);
    yaml(file, { ...global, prefixes: { [f.repo]: f.prefix } });
    const after: Result = await cli(f, ['config']);
    expect(after.code).toBe(0);
    expect(Bun.YAML.parse(after.stdout)).toEqual({
      ...(Bun.YAML.parse(before.stdout) as object),
      prefixes: { [f.repo]: f.prefix },
    });
    expect((await cli(f, ['init'])).code).toBe(0);
    expect(Bun.YAML.parse(readFileSync(file, 'utf8'))).toMatchObject({ prefixes: { [f.repo]: f.prefix } });
    for (const bad of ['RP', 'r', 'rpx', 'r1']) {
      yaml(file, { ...global, prefixes: { [f.repo]: f.prefix, framework: bad } });
      const refused: Result = await cli(f, ['config']);
      expect(refused.code).not.toBe(0);
      expect(refused.stderr).toContain('prefixes');
      expect(refused.stderr).toContain('framework');
    }
  } finally {
    f.clean();
  }
});

test('repoSchema accepts rerun keys naming a checks or merge_checks entry and reserves AKROGON_RERUN_NAMES', () => {
  const base = { grounding: 'none', checks: { unit: 'true' }, merge_checks: { suite: 'true' } };
  expect(repoSchema.parse({ ...base, rerun: { unit: 'rerun-unit', suite: 'rerun-suite' } }).rerun).toEqual({
    unit: 'rerun-unit',
    suite: 'rerun-suite',
  });
  expect(repoSchema.parse(base).rerun).toBeUndefined();
  const unknown = repoSchema.safeParse({ ...base, rerun: { nope: 'x' } });
  expect(unknown.success).toBe(false);
  expect(unknown.error?.message).toContain('Unknown check name in rerun: nope');
  for (const field of ['env', 'pass_env']) {
    const reserved = repoSchema.safeParse({ ...base, [field]: ['AKROGON_RERUN_NAMES'] });
    expect(reserved.success, field).toBe(false);
    expect(reserved.error?.message, field).toContain('Reserved');
  }
});

test('repoSchema reserves AKROGON_EVIDENCE in env and pass_env', () => {
  for (const field of ['env', 'pass_env']) {
    const reserved = repoSchema.safeParse({ grounding: 'none', [field]: ['AKROGON_EVIDENCE'] });
    expect(reserved.success, field).toBe(false);
    expect(reserved.error?.message, field).toContain('Reserved');
  }
});

// run_root goes into a systemd unit property, where % and quotes are read.
test('globalSchema refuses a run_root holding anything but plain path characters', () => {
  const seat = { harness: 'claude', model: 'm', effort: 'e' };
  const machine = { slots: { a: seat, b: seat, consultant: seat }, harnesses: { claude: 'claude' } };
  expect(globalSchema.safeParse({ ...machine, run_root: '/dev/shm/akr_runs-1.d' }).success).toBe(true);
  for (const value of [
    '/dev/shm/akr runs',
    '/dev/shm/akr%i',
    "/dev/shm/a'b",
    '/dev/shm/a"b',
    '/dev/shm/a$b',
    '/dev/shm/a;b',
    '/dev/shm/a\\b',
  ]) {
    const refused = globalSchema.safeParse({ ...machine, run_root: value });
    expect(refused.success, value).toBe(false);
    expect(refused.error?.message, value).toContain('plain path characters');
  }
});

test('globalSchema refuses a run_root whose symlinked ancestor leads into the leaf temp or retired temp root', () => {
  const previous: { leaf: string | undefined; retired: string | undefined } = {
    leaf: process.env.AKROGON_LEAF_TEMP_ROOT,
    retired: process.env.AKROGON_RETIRED_TEMP_ROOT,
  };
  const seat = { harness: 'claude', model: 'm', effort: 'e' };
  const machine = { slots: { a: seat, b: seat, consultant: seat }, harnesses: { claude: 'claude' } };
  // Short on purpose: run_root is at most 40 bytes.
  const base: string = mkdtempSync('/tmp/akt-');
  try {
    process.env.AKROGON_LEAF_TEMP_ROOT = resolve(base, 'leaf');
    process.env.AKROGON_RETIRED_TEMP_ROOT = resolve(base, 'retired');
    mkdirSync(resolve(base, 'leaf'));
    mkdirSync(resolve(base, 'retired'));
    symlinkSync(resolve(base, 'leaf'), resolve(base, 'l'));
    symlinkSync(resolve(base, 'retired'), resolve(base, 'r'));
    const refusals: [string, string][] = [
      [resolve(base, 'l/ram'), 'leaf temp root'],
      [resolve(base, 'r/ram'), 'retired temp root'],
      [resolve(base, 'r/gone/ram'), 'retired temp root'],
    ];
    for (const [value, message] of refusals) {
      const refused = globalSchema.safeParse({ ...machine, run_root: value });
      expect(refused.success, value).toBe(false);
      expect(refused.error?.message, value).toContain(message);
    }
    expect(globalSchema.safeParse({ ...machine, run_root: resolve(base, 'ram') }).success).toBe(true);
  } finally {
    for (const [name, value] of [
      ['AKROGON_LEAF_TEMP_ROOT', previous.leaf],
      ['AKROGON_RETIRED_TEMP_ROOT', previous.retired],
    ] as const) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    rmSync(base, { recursive: true, force: true });
  }
});

test('globalSchema accepts an absolute short run_root and refuses relative, long or temp-root paths', () => {
  const previous: { leaf: string | undefined; retired: string | undefined } = {
    leaf: process.env.AKROGON_LEAF_TEMP_ROOT,
    retired: process.env.AKROGON_RETIRED_TEMP_ROOT,
  };
  const seat = { harness: 'claude', model: 'm', effort: 'e' };
  const machine = { slots: { a: seat, b: seat, consultant: seat }, harnesses: { claude: 'claude' } };
  try {
    process.env.AKROGON_LEAF_TEMP_ROOT = '/var/tmp/leaf-root';
    process.env.AKROGON_RETIRED_TEMP_ROOT = '/tmp/retired-root';
    expect(globalSchema.parse(machine).run_root).toBeUndefined();
    expect(globalSchema.parse({ ...machine, run_root: '/dev/shm/akr-runs' }).run_root).toBe('/dev/shm/akr-runs');
    const refusals: [string, string][] = [
      ['dev/shm/akr-runs', 'must be an absolute path'],
      [`/dev/shm/${'x'.repeat(32)}`, 'at most 40 bytes'],
      ['/var/tmp/leaf-root', 'leaf temp root'],
      ['/var/tmp/leaf-root/runs', 'leaf temp root'],
      ['/tmp/retired-root/', 'retired temp root'],
      ['/tmp/retired-root/runs', 'retired temp root'],
    ];
    for (const [value, message] of refusals) {
      const refused = globalSchema.safeParse({ ...machine, run_root: value });
      expect(refused.success, value).toBe(false);
      expect(refused.error?.message, value).toContain(message);
    }
    expect(globalSchema.safeParse({ ...machine, run_root: '/tmp/retired-root-2' }).success).toBe(true);
  } finally {
    for (const [name, value] of [
      ['AKROGON_LEAF_TEMP_ROOT', previous.leaf],
      ['AKROGON_RETIRED_TEMP_ROOT', previous.retired],
    ] as const) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});
