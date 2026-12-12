import { test, expect } from 'bun:test';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { basename, dirname, resolve } from 'node:path';
import {
  fixture,
  cli,
  leaf,
  fakeSystemctl,
  fakeAkrogon,
  yaml,
  leafTempRoot,
  procRoot,
  registerTemp,
  storeDir,
  readMarker,
  type Fixture,
} from './helpers';
import { readState, saveState } from '../src/state';
import { leafTemp, readRepo } from '../src/config';
import { command, run, spawnCaptured, type Result, type SpawnResult } from '../src/shell';
import { z } from 'zod';
import { hcFixture, type HcFixture, stopCoresAfterFile } from './hc-fixture';

stopCoresAfterFile();

type DispatchFixture = HcFixture;
async function dispatchFixture(): Promise<DispatchFixture> {
  const f: HcFixture = await hcFixture();
  // The fake /proc root the fake herdr env used to set: reconcile sees only the processes a case plants.
  return { ...f, env: { ...f.env, AKROGON_PROC_ROOT: procRoot(f) } };
}
async function next(
  f: DispatchFixture,
  args: string[],
  env: NodeJS.ProcessEnv = {},
  cwd: string = f.root,
): Promise<Result> {
  return cli(f, ['next', ...args], cwd, { ...f.env, ...env });
}
// A failed call keeps its stderr, so the assertion shows the error it printed.
function outcome(result: Result): { code: number; stderr: string } {
  return { code: result.code, stderr: result.code === 0 ? '' : result.stderr };
}
async function status(f: DispatchFixture, slug: string): Promise<Result> {
  return cli(f, ['status', slug], f.root, f.env);
}
function branchExists(f: DispatchFixture, name: string): Promise<Result> {
  return run(['git', 'show-ref', '--verify', '--quiet', `refs/heads/${name}`], f.root);
}
function worktreeList(f: DispatchFixture): Promise<string> {
  return command(['git', 'worktree', 'list', '--porcelain'], f.root);
}
// The hc calls akrogon made, one argv per call, from the fixture's recording shim.
function calls(f: DispatchFixture): string[][] {
  return readFileSync(f.core.shimLog, 'utf8')
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => line.split('\t'));
}
// The seat's TMPDIR, read from the `env TMPDIR=...` of its start argv.
function scratchFor(f: DispatchFixture, slug: string): string {
  const started: string[] | undefined = calls(f).find(
    (args) => args[0] === 'run' && args.includes(`akrogon.leaf=${slug}`),
  );
  expect(started).toBeDefined();
  const found: string[] = started!.filter((arg) => arg.startsWith('TMPDIR=')).map((arg) => arg.slice('TMPDIR='.length));
  expect(found).toHaveLength(1);
  return found[0];
}
// A tab is gone once no terminal holds it: each one is killed and removed.
async function closeTab(f: DispatchFixture, tab: string): Promise<void> {
  for (const t of await f.core.terminals({ 'herdr.tab': tab }, true)) await endTerminal(f, t.address);
}
async function endTerminal(f: DispatchFixture, address: string): Promise<void> {
  expect((await f.core.hc(['kill', address])).code).toBe(0);
  expect((await f.core.hc(['rm', address])).code).toBe(0);
}
// A live terminal outside every leaf seat, with its cwd at dir, or holding tab when given.
async function paneAt(f: DispatchFixture, dir: string, tab?: string): Promise<string> {
  mkdirSync(dir, { recursive: true });
  const labels: string[] = tab === undefined ? [] : ['--label', `herdr.tab=${tab}`];
  const started: SpawnResult = await f.core.hc([
    'run',
    '--bg',
    '--json',
    '--no-parent',
    '--cwd',
    dir,
    ...labels,
    '--',
    'cat',
  ]);
  expect(started.code, started.stderr).toBe(0);
  return z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
}
// No terminal list can be read: the runtime dir's session folder is moved aside until restore runs.
function paneListUnavailable(f: DispatchFixture): () => void {
  const sessions: string = resolve(z.string().parse(f.env.XDG_RUNTIME_DIR), 'herdr-core');
  renameSync(sessions, `${sessions}.off`);
  return (): void => renameSync(`${sessions}.off`, sessions);
}
async function dispatchLeaf(f: DispatchFixture, slug: string, extra: object = {}, container?: string): Promise<string> {
  const path: string =
    container === undefined
      ? leaf(f, slug, 'plan.synthesis', extra)
      : leaf(f, slug, 'plan.synthesis', extra, container);
  expect(outcome(await next(f, [slug]))).toEqual({ code: 0, stderr: '' });
  return path;
}

// store-sweep fixtures: the repo-hash dir under the leaf temp root and an
// owner record in the reconcile shape. The root is the child process's
// AKROGON_LEAF_TEMP_ROOT (leafTempRoot(f)), never the suite's own.
function repoTempDir(f: DispatchFixture): string {
  return resolve(leafTempRoot(f), createHash('sha256').update(f.root).digest('hex').slice(0, 4));
}
function ownerRecord(pid: number): string {
  const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
  return JSON.stringify({ pid, boot_id: boot, started: new Date().toISOString() });
}
function keptReport(f: DispatchFixture, repo: string = f.repo): { path: string; reason: string }[] {
  const file: string = resolve(f.home, 'reconcile', `${repo}.json`);
  if (!existsSync(file)) return [];
  return z
    .object({ kept: z.array(z.object({ path: z.string(), reason: z.string() })) })
    .parse(JSON.parse(readFileSync(file, 'utf8'))).kept;
}

// DC1: merged leaf, clean worktree, reachable head → worktree removed, branch -d.
// Covered by next.test.ts ("bare next …", "typed next …"). Failed variant here:
test('failed leaf worktree is removed and its branch is kept', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'gone-leaf');
    const worktree: string = readState(path).worktree!;
    await closeTab(f, readState(path).tab!);
    saveState(path, {
      ...readState(path),
      phase: 'failed',
      failure: { cause: 'blocked', phase: 'plan.synthesis', slot: 'A', reason: 'test' },
    });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(false);
    expect(await worktreeList(f)).not.toContain(worktree);
    expect((await branchExists(f, 'gone-leaf')).code).toBe(0);
  } finally {
    await f.clean();
  }
});

// DC2/DC4: kept worktrees reported by `akrogon leftovers` and
// `akrogon status <slug>` with path and reason; a gone path drops its line.
test('dirty merged worktree is kept and reported with path and reason', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'dirty-leaf');
    const worktree: string = readState(path).worktree!;
    writeFileSync(resolve(worktree, 'untracked'), 'dirty');
    saveState(path, { ...readState(path), phase: 'merged' });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(true);
    const out: Result = await status(f, 'dirty-leaf');
    expect(out.stdout).toContain(worktree);
    expect(out.stdout).toContain('uncommitted');
    const board: Result = await cli(f, ['status'], f.root, f.env);
    expect(board.code).toBe(0);
    expect(board.stdout).not.toContain('Kept by last cleanup');
    const plain: Result = await cli(f, ['leftovers'], f.root, f.env);
    expect(plain.code).toBe(0);
    expect(plain.stdout).toContain(`  uncommitted changes\n    ${worktree.replace(f.home, '~')}`);
    expect((await branchExists(f, 'dirty-leaf')).code).toBe(0);
    rmSync(worktree, { recursive: true, force: true });
    const stale: Result = await cli(f, ['leftovers'], f.root, f.env);
    expect(stale.code).toBe(0);
    expect(stale.stdout).not.toContain(worktree.replace(f.home, '~'));
  } finally {
    await f.clean();
  }
});

test('mid-rebase worktree is kept and reported', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'rebase-leaf');
    const worktree: string = readState(path).worktree!;
    const marker: string = await command(['git', '-C', worktree, 'rev-parse', '--git-path', 'rebase-merge'], f.root);
    mkdirSync(resolve(worktree, marker), { recursive: true });
    saveState(path, { ...readState(path), phase: 'merged' });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(true);
    const out: Result = await status(f, 'rebase-leaf');
    expect(out.stdout).toContain(worktree);
    expect(out.stdout).toContain('rebase');
  } finally {
    await f.clean();
  }
});

test('worktree with unreachable commits is kept and reported with a count', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'lost-leaf');
    const worktree: string = readState(path).worktree!;
    await command(['git', '-C', worktree, 'checkout', '--detach'], f.root);
    writeFileSync(resolve(worktree, 'unreach'), 'x');
    await command(['git', '-C', worktree, 'add', 'unreach'], f.root);
    await command(['git', '-C', worktree, 'commit', '-m', 'unreachable'], f.root);
    saveState(path, { ...readState(path), phase: 'merged' });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(true);
    const out: Result = await status(f, 'lost-leaf');
    expect(out.stdout).toContain(worktree);
    expect(out.stdout).toMatch(/1 unreachable commit/);
  } finally {
    await f.clean();
  }
});

test('worktree with a live pane inside is kept and reported', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'pane-leaf');
    const worktree: string = readState(path).worktree!;
    saveState(path, { ...readState(path), phase: 'merged' });
    // The dispatch tab is closed but another pane sits inside the worktree.
    await closeTab(f, readState(path).tab!);
    await paneAt(f, resolve(worktree, 'subdir'));
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(true);
    const out: Result = await status(f, 'pane-leaf');
    expect(out.stdout).toContain(worktree);
    expect(out.stdout).toContain('live pane');
  } finally {
    await f.clean();
  }
});

// A stray entry in the store is unowned: kept while a leaf of the repo runs,
// removed once the repo is idle.
test('an unowned directory inside the store is kept while a leaf runs, removed once idle', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'seed-leaf');
    const stray: string = resolve(storeDir(f), 'not-a-leaf');
    mkdirSync(stray, { recursive: true });
    writeFileSync(resolve(stray, 'file'), 'x');
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(stray)).toBe(true);
    await closeTab(f, readState(path).tab!);
    saveState(path, { ...readState(path), phase: 'merged' });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(stray)).toBe(false);
  } finally {
    await f.clean();
  }
});

// DC3: run root with a dead .owner is removed; a live one is kept.
test('run root with a dead owner pid is removed, live owner kept', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'scratch-leaf');
    const scratch: string = scratchFor(f, 'scratch-leaf');
    const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const dead: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(
      resolve(dead, '.owner'),
      JSON.stringify({ pid: 4194303, boot_id: boot, started: new Date().toISOString() }),
    );
    const foreignBoot: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(
      resolve(foreignBoot, '.owner'),
      JSON.stringify({ pid: process.pid, boot_id: 'not-this-boot', started: new Date().toISOString() }),
    );
    const live: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(
      resolve(live, '.owner'),
      JSON.stringify({ pid: process.pid, boot_id: boot, started: new Date().toISOString() }),
    );
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(dead)).toBe(false);
    expect(existsSync(foreignBoot)).toBe(false);
    expect(existsSync(live)).toBe(true);
    const out: Result = await status(f, 'scratch-leaf');
    expect(out.stdout).toContain(live);
    expect(keptReport(f).find((entry) => entry.path === live)?.reason).toBe('run in progress');
  } finally {
    await f.clean();
  }
});

// A run root an older release marked .akrogon-kept gets no special case: a
// dead owner drops it and a live owner keeps it as a run in progress.
test('a run root an older release marked .akrogon-kept follows the owner rules', async () => {
  const f: DispatchFixture = await dispatchFixture();
  f.env = { ...f.env, ...fakeSystemctl(f).env };
  try {
    await dispatchLeaf(f, 'marked-leaf');
    const scratch: string = scratchFor(f, 'marked-leaf');
    const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const deadMarked: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(
      resolve(deadMarked, '.owner'),
      JSON.stringify({ pid: 4194303, boot_id: boot, started: new Date().toISOString() }),
    );
    writeFileSync(resolve(deadMarked, '.akrogon-kept'), '');
    const liveMarked: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(resolve(liveMarked, '.owner'), ownerRecord(process.pid));
    writeFileSync(resolve(liveMarked, '.akrogon-kept'), '');
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(deadMarked)).toBe(false);
    expect(existsSync(liveMarked)).toBe(true);
    expect(keptReport(f).find((entry) => entry.path === liveMarked)?.reason).toBe('run in progress');
  } finally {
    await f.clean();
  }
});

test('an unfinished leaf temp is removed once its tab is gone and kept silently while its tab lives', async () => {
  const f: DispatchFixture = await dispatchFixture();
  f.env = { ...f.env, ...fakeSystemctl(f).env };
  try {
    const idle: string = await dispatchLeaf(f, 'idle-leaf');
    const idleScratch: string = scratchFor(f, 'idle-leaf');
    writeFileSync(resolve(idleScratch, 'left'), 'x');
    await closeTab(f, readState(idle).tab!);
    await dispatchLeaf(f, 'busy-leaf');
    const busyScratch: string = scratchFor(f, 'busy-leaf');
    expect(readState(idle).phase).toBe('plan.synthesis');
    expect(existsSync(idleScratch)).toBe(false);
    expect(existsSync(busyScratch)).toBe(true);
    expect((await status(f, 'busy-leaf')).stdout).not.toContain(busyScratch);
  } finally {
    await f.clean();
  }
});

test('a failed leaf temp stays while its tab lives, because its seats still use it as TMPDIR', async () => {
  const f: DispatchFixture = await dispatchFixture();
  f.env = { ...f.env, ...fakeSystemctl(f).env };
  try {
    const path: string = await dispatchLeaf(f, 'failed-live');
    const scratch: string = scratchFor(f, 'failed-live');
    saveState(path, {
      ...readState(path),
      phase: 'failed',
      failure: { cause: 'blocked', phase: 'implement', slot: 'A', reason: 'criterion red' },
    });
    await next(f, ['--all']);
    expect(existsSync(scratch)).toBe(true);
    await closeTab(f, readState(path).tab!);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(scratch)).toBe(false);
  } finally {
    await f.clean();
  }
});

// DC4: old in-repo worktree of an active leaf is migrated; refusals keep it.
test('clean old-location worktree of an active leaf is removed and recreated sparse at the store', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const old: string = resolve(f.root, 'issues/worktrees/migrate-me');
    await command(['git', 'worktree', 'add', '-b', 'migrate-me', old], f.root);
    const path: string = leaf(f, 'migrate-me', 'plan.synthesis', { worktree: old });
    // First pass: dispatch hits the recorded-vs-store mismatch, then the reconciler
    // removes the old worktree and clears the recorded path.
    await next(f, ['migrate-me']);
    expect(existsSync(old)).toBe(false);
    expect(readState(path).worktree).toBeUndefined();
    // The next dispatch recreates it at the store, sparse, from the branch.
    const second: Result = await next(f, ['migrate-me']);
    expect(outcome(second)).toEqual({ code: 0, stderr: '' });
    const recreated: string | undefined = readState(path).worktree;
    expect(recreated).toBe(resolve(storeDir(f), 'migrate-me'));
    expect(existsSync(recreated!)).toBe(true);
    // DC5: a sparse worktree reads clean — it is not reported as dirty,
    // and a later merged pass removes it under the removal rule.
    saveState(path, { ...readState(path), phase: 'merged' });
    await closeTab(f, readState(path).tab!);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(recreated!)).toBe(false);
    expect((await branchExists(f, 'migrate-me')).code).toBe(1);
  } finally {
    await f.clean();
  }
});

for (const refusal of ['dirty', 'mid-rebase', 'live tab', 'live cwd', 'batch'] as const) {
  test(`old-location worktree migration is refused while ${refusal}`, async () => {
    const f: DispatchFixture = await dispatchFixture();
    try {
      const old: string = resolve(f.root, `issues/worktrees/stay-${refusal.replace(' ', '-')}`);
      await command(['git', 'worktree', 'add', '-b', `stay-${refusal.replace(' ', '-')}`, old], f.root);
      const extra: object =
        refusal === 'batch'
          ? {
              worktree: old,
              // The pass now releases a dead record before cleanup runs; a live command-owned
              // land attempt keeps the record, and the record keeps the old worktree.
              batch: {
                attempt: 'a1',
                built_on: 'x',
                holder: { base: 'x', head: 'x' },
                applied: false,
              },
            }
          : { worktree: old };
      const slug: string = `stay-${refusal.replace(' ', '-')}`;
      const path: string = leaf(f, slug, 'plan.synthesis', extra);
      if (refusal === 'dirty') writeFileSync(resolve(old, 'untracked'), 'x');
      if (refusal === 'mid-rebase') {
        const marker: string = await command(['git', '-C', old, 'rev-parse', '--git-path', 'rebase-merge'], f.root);
        mkdirSync(resolve(old, marker), { recursive: true });
      }
      if (refusal === 'live tab') {
        await paneAt(f, resolve(f.home, 'elsewhere'), 'akstaylivetab1');
        saveState(path, { ...readState(path), tab: 'akstaylivetab1' });
      }
      if (refusal === 'live cwd') await paneAt(f, old);
      if (refusal === 'batch')
        writeFileSync(f.systemctl.db, JSON.stringify({ units: [{ unit: 'akrogon-land-a1.service', sub: 'running' }] }));
      await next(f, [slug]);
      expect(existsSync(old)).toBe(true);
      expect(readState(path).worktree).toBe(old);
      const out: Result = await status(f, slug);
      expect(out.stdout).toContain(old);
    } finally {
      await f.clean();
    }
  });
}

// A worktree outside the store and outside the old root is reported, never removed.
test('operator worktree outside managed roots is kept as unmanaged', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    await dispatchLeaf(f, 'seed-leaf');
    const outside: string = resolve(f.home, 'operator-wt');
    await command(['git', 'worktree', 'add', '--detach', outside], f.root);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(outside)).toBe(true);
    const out: Result = await status(f, 'seed-leaf');
    expect(out.stdout).toContain(outside);
    expect(out.stdout).toContain('unmanaged');
  } finally {
    await f.clean();
  }
});

test('recorded worktree that is not a registered git worktree is kept, not removed', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    await dispatchLeaf(f, 'seed-leaf');
    const fake: string = resolve(f.root, 'issues/worktrees/fake-wt');
    mkdirSync(fake, { recursive: true });
    writeFileSync(resolve(fake, 'file'), 'x');
    leaf(f, 'fake-wt', 'plan.synthesis', { worktree: fake });
    expect((await next(f, ['--all'])).code).not.toBe(0);
    expect(existsSync(fake)).toBe(true);
    const out: Result = await status(f, 'seed-leaf');
    expect(out.stdout).toContain(fake);
  } finally {
    await f.clean();
  }
});

// A verify scratch copy at an unreachable commit needs a dangling detached head.
async function unreachable(path: string, cwd: string): Promise<void> {
  await command(['git', '-C', path, 'checkout', '--detach'], cwd);
  writeFileSync(resolve(path, 'unreach'), 'x');
  await command(['git', '-C', path, 'add', 'unreach'], cwd);
  await command(['git', '-C', path, 'commit', '-m', 'unreachable'], cwd);
}

// Ended verify runs leave scratch copies: clean or dirty, both are removed.
test('unconfirmed verify worktrees are removed once the run ends', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    await dispatchLeaf(f, 'holder-leaf');
    const clean: string = resolve(storeDir(f), 'verify-clean-run');
    const dirty: string = resolve(storeDir(f), 'verify-dirty-run');
    await command(['git', 'worktree', 'add', '--detach', clean], f.root);
    await command(['git', 'worktree', 'add', '--detach', dirty], f.root);
    writeFileSync(resolve(dirty, 'untracked'), 'x');
    const record = (id: string, path: string): string =>
      JSON.stringify({
        run: id,
        repo: f.repo,
        leaf: 'holder-leaf',
        sha: 'x',
        tree: 'x',
        scope: 'leaf',
        path,
        pid: 1,
        boot_id: 'b',
        commands: [],
        start: new Date().toISOString(),
        end: new Date().toISOString(),
      });
    writeFileSync(
      resolve(f.root, 'issues/verify-runs.jsonl'),
      record('clean-run', clean) + '\n' + record('dirty-run', dirty) + '\n',
    );
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(clean)).toBe(false);
    // An ended verify run's copy is scratch: removed force, dirty or not.
    expect(existsSync(dirty)).toBe(false);
    const out: Result = await status(f, 'holder-leaf');
    expect(out.stdout).not.toContain(dirty);
  } finally {
    await f.clean();
  }
});

// DC1: a registered store worktree that is no leaf slug and no scratch kind is
// unmanaged; it stays whether a pane sits inside, the pane list is down or no
// pane is anywhere near it. Rewritten under worktree-keep-rule: the old sweep
// removed it, which is the #94 deletion this leaf ends.
test('store variants are kept as unmanaged through live, unavailable and absent panes', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'variant-holder');
    const variant: string = resolve(storeDir(f), 'variant-holder-v0');
    await command(['git', 'worktree', 'add', '--detach', variant], f.root);
    const inside: string = await paneAt(f, variant);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(variant)).toBe(true);
    expect((await status(f, 'variant-holder')).stdout).toContain(variant);
    expect((await status(f, 'variant-holder')).stdout).toContain('unmanaged worktree');
    const restore: () => void = paneListUnavailable(f);
    await next(f, ['--all']);
    restore();
    expect(existsSync(variant)).toBe(true);
    expect((await status(f, 'variant-holder')).stdout).toContain('unmanaged worktree');
    await endTerminal(f, inside);
    await closeTab(f, readState(path).tab!);
    saveState(path, { ...readState(path), phase: 'merged' });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(variant)).toBe(true);
    expect((await status(f, 'variant-holder')).stdout).toContain('unmanaged worktree');
    expect(keptReport(f).some((entry) => entry.path === variant && entry.reason === 'unmanaged worktree')).toBe(true);
  } finally {
    await f.clean();
  }
});

test('failed leaf scratch preserves an actual running verify command', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const akrogon: { env: NodeJS.ProcessEnv } = fakeAkrogon(f);
    const env: NodeJS.ProcessEnv = { ...f.env, ...akrogon.env };
    const marker: string = resolve(f.home, 'running');
    const release: string = resolve(f.home, 'release');
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: {
        test: `printf "%s" "$TMPDIR" > ${marker}.tmp; mv ${marker}.tmp ${marker}; while [ ! -f ${release} ]; do sleep 0.01; done; test -d "$TMPDIR"`,
      },
      grounding: 'none',
      setup: 'mkdir -p node_modules',
    });
    const path: string = await dispatchLeaf(f, 'running-base');
    const running: Promise<Result> = cli(f, ['verify'], readState(path).worktree!, env);
    try {
      const runRoot: string = await readMarker(marker);
      await closeTab(f, readState(path).tab!);
      saveState(path, {
        ...readState(path),
        phase: 'failed',
        failure: { cause: 'blocked', phase: 'plan.synthesis', slot: 'A', reason: 'operator stop' },
      });
      expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
      expect(existsSync(runRoot)).toBe(true);
      expect((await status(f, 'running-base')).stdout).toContain(runRoot);
    } finally {
      writeFileSync(release, 'release');
      expect((await running).code).toBe(0);
    }
  } finally {
    await f.clean();
  }
});

// DC1: a targeted next pass reconciles too; a registered variant is kept as
// unmanaged. Rewritten under worktree-keep-rule — the sweep this pinned is the
// deletion rule the brief ends.
test('targeted next keeps unused registered variants', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    await dispatchLeaf(f, 'typed-holder');
    const variant: string = resolve(storeDir(f), 'typed-holder-v1');
    await command(['git', 'worktree', 'add', '--detach', variant], f.root);
    expect(outcome(await next(f, ['typed-holder']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(variant)).toBe(true);
    expect((await status(f, 'typed-holder')).stdout).toContain('unmanaged worktree');
    expect(keptReport(f).some((entry) => entry.path === variant && entry.reason === 'unmanaged worktree')).toBe(true);
  } finally {
    await f.clean();
  }
});

// Scratch copies are removed by owner state: a killed verify run's copy goes even
// at an unreachable commit; a live run's copy stays, even dirty.
test('verify scratch copies are removed by owner state and kept while the run is live', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    await dispatchLeaf(f, 'scratch-holder');
    const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const dead: string = resolve(storeDir(f), 'verify-dead-run');
    const live: string = resolve(storeDir(f), 'verify-live-run');
    await command(['git', 'worktree', 'add', '--detach', dead], f.root);
    await command(['git', 'worktree', 'add', '--detach', live], f.root);
    await unreachable(dead, f.root);
    writeFileSync(resolve(live, 'untracked'), 'dirty');
    const record = (id: string, path: string, pid: number, end?: string): string =>
      JSON.stringify({
        run: id,
        repo: f.repo,
        leaf: 'scratch-holder',
        sha: 'x',
        tree: 'x',
        scope: 'leaf',
        path,
        pid,
        boot_id: boot,
        commands: [],
        start: new Date().toISOString(),
        ...(end === undefined ? {} : { end }),
      });
    writeFileSync(
      resolve(f.root, 'issues/verify-runs.jsonl'),
      record('dead-run', dead, 4194303) + '\n' + record('live-run', live, process.pid) + '\n',
    );
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(dead)).toBe(false);
    expect(existsSync(live)).toBe(true);
    const out: Result = await status(f, 'scratch-holder');
    expect(out.stdout).toContain(live);
    expect(out.stdout).toContain('verify live-run in progress');
  } finally {
    await f.clean();
  }
});

test('a verify scratch copy with no record is removed like a dead-owner copy', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    await dispatchLeaf(f, 'stray-holder');
    const stray: string = resolve(storeDir(f), 'verify-no-record');
    await command(['git', 'worktree', 'add', '--detach', stray], f.root);
    await unreachable(stray, f.root);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(stray)).toBe(false);
  } finally {
    await f.clean();
  }
});

// The build owner record keeps a paused build's copy across passes; a dead
// builder loses copy and record together, and a copy with no record is a stray.
test('batch copies follow their owner record: live kept, dead and absent removed', async () => {
  const f: DispatchFixture = await dispatchFixture();
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300']);
  try {
    await dispatchLeaf(f, 'batch-holder');
    const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const owned: string = resolve(storeDir(f), 'batch-owned');
    await command(['git', 'worktree', 'add', '--detach', owned], f.root);
    writeFileSync(resolve(owned, 'untracked'), 'dirty');
    const ownerFile: string = `${owned}.owner`;
    const writeOwner = (pid: number): void => {
      writeFileSync(ownerFile, JSON.stringify({ pid, boot_id: boot, started: new Date().toISOString() }));
    };
    writeOwner(child.pid);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(owned)).toBe(true);
    expect(existsSync(ownerFile)).toBe(true);
    child.kill('SIGKILL');
    await child.exited;
    const stray: string = resolve(storeDir(f), 'batch-stray');
    await command(['git', 'worktree', 'add', '--detach', stray], f.root);
    writeFileSync(resolve(stray, 'untracked'), 'dirty');
    const orphaned: string = resolve(storeDir(f), 'batch-gone.owner');
    writeFileSync(orphaned, JSON.stringify({ pid: 4194303, boot_id: boot, started: new Date().toISOString() }));
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(owned)).toBe(false);
    expect(existsSync(ownerFile)).toBe(false);
    expect(existsSync(stray)).toBe(false);
    expect(existsSync(orphaned)).toBe(false);
    expect((await status(f, 'batch-holder')).stdout).not.toContain('batch-owned');
  } finally {
    child.kill('SIGKILL');
    await f.clean();
  }
});

// A leaf whose own slug ends in -u<N> keeps its leaf rules: a store directory
// named after it is adopted as that leaf's worktree, not read as a worker copy
// of the same-named owner.
test('a leaf slug ending in -u<N> is handled as that leaf, not as a worker copy', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const strayPath: string = await dispatchLeaf(f, 'mine-u1');
    const stray: string = readState(strayPath).worktree!;
    await command(['git', 'worktree', 'remove', '--force', stray], f.root);
    await closeTab(f, readState(strayPath).tab!);
    saveState(strayPath, { ...readState(strayPath), phase: 'merged', worktree: undefined });
    const path: string = await dispatchLeaf(f, 'mine');
    await closeTab(f, readState(path).tab!);
    saveState(path, { ...readState(path), phase: 'merged' });
    await command(['git', 'worktree', 'add', '--detach', stray], f.root);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(stray)).toBe(false);
    const closed: string = resolve(f.root, 'issues/closed/issue/mine-u1');
    expect(existsSync(resolve(closed, 'state.yaml'))).toBe(true);
    expect(readState(closed).worktree).toBeUndefined();
    // Handled as the leaf itself: a second pass drops the merged branch; a
    // worker-copy reading would keep it forever.
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect((await branchExists(f, 'mine-u1')).code).toBe(1);
  } finally {
    await f.clean();
  }
});

// No scratch copy is removed while a live pane sits inside it, or while the
// pane list is unavailable.
test('scratch copies stay while a pane is inside or the pane list is unavailable', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    await dispatchLeaf(f, 'pane-holder');
    const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const dead: string = resolve(storeDir(f), 'verify-pane');
    await command(['git', 'worktree', 'add', '--detach', dead], f.root);
    writeFileSync(
      resolve(f.root, 'issues/verify-runs.jsonl'),
      JSON.stringify({
        run: 'pane',
        repo: f.repo,
        leaf: 'pane-holder',
        sha: 'x',
        tree: 'x',
        scope: 'leaf',
        path: dead,
        pid: 4194303,
        boot_id: boot,
        commands: [],
        start: new Date().toISOString(),
      }) + '\n',
    );
    const stray: string = resolve(storeDir(f), 'batch-pane');
    await command(['git', 'worktree', 'add', '--detach', stray], f.root);
    const restore: () => void = paneListUnavailable(f);
    // The pass reports the failed pane listing; nothing is removed without it.
    await next(f, ['--all']);
    restore();
    expect(existsSync(dead)).toBe(true);
    expect(existsSync(stray)).toBe(true);
    await paneAt(f, dead);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(dead)).toBe(true);
    expect(existsSync(stray)).toBe(false);
    const out: Result = await status(f, 'pane-holder');
    expect(out.stdout).toContain(dead);
    expect(out.stdout).toContain('live pane');
  } finally {
    await f.clean();
  }
});

// A surviving process with cwd or an open file inside a dead copy keeps it,
// recorded with that pid as the reason.
test('a scratch copy with a process inside stays, recorded with the pid', async () => {
  const f: DispatchFixture = await dispatchFixture();
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300']);
  try {
    await dispatchLeaf(f, 'proc-holder');
    const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
    const dead: string = resolve(storeDir(f), 'verify-proc');
    await command(['git', 'worktree', 'add', '--detach', dead], f.root);
    writeFileSync(
      resolve(f.root, 'issues/verify-runs.jsonl'),
      JSON.stringify({
        run: 'proc',
        repo: f.repo,
        leaf: 'proc-holder',
        sha: 'x',
        tree: 'x',
        scope: 'leaf',
        path: dead,
        pid: 4194303,
        boot_id: boot,
        commands: [],
        start: new Date().toISOString(),
      }) + '\n',
    );
    const procDir: string = resolve(procRoot(f), String(child.pid));
    mkdirSync(resolve(procDir, 'fd'), { recursive: true });
    symlinkSync(dead, resolve(procDir, 'cwd'));
    writeFileSync(resolve(dead, 'open-file'), 'x');
    symlinkSync(resolve(dead, 'open-file'), resolve(procDir, 'fd/3'));
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(dead)).toBe(true);
    const out: Result = await status(f, 'proc-holder');
    expect(out.stdout).toContain(dead);
    expect(out.stdout).toContain(String(child.pid));
    child.kill('SIGKILL');
    await child.exited;
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(dead)).toBe(false);
  } finally {
    child.kill('SIGKILL');
    await f.clean();
  }
});

test('a scratch copy stays while its surviving process closes unrelated file descriptors', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { test: 'bun test' },
      grounding: 'none',
      worktree_root: storeDir(f),
    });
    const copy: string = resolve(storeDir(f), 'verify-fd-churn');
    await command(['git', 'worktree', 'add', '--detach', copy], f.root);
    const child: Bun.Subprocess<'ignore', 'pipe', 'inherit'> = Bun.spawn(
      [
        process.execPath,
        '-e',
        `import { openSync, closeSync } from 'node:fs';
console.log('ready');
while (true) {
  const fds = Array.from({ length: 512 }, () => openSync('/dev/null', 'r'));
  for (const fd of fds) closeSync(fd);
}`,
      ],
      { cwd: copy, stdin: 'ignore', stdout: 'pipe', stderr: 'inherit' },
    );
    // The scan sees only the child's real pid dir through the fixture root: real fd churn,
    // no other host process (criterion 8, a live hardened codex would otherwise hold the copy).
    symlinkSync(`/proc/${child.pid}`, resolve(procRoot(f), String(child.pid)));
    try {
      const output: ReadableStreamDefaultReader<Uint8Array> = child.stdout.getReader();
      expect(new TextDecoder().decode((await output.read()).value)).toContain('ready');
      output.releaseLock();
      for (let pass: number = 0; pass < 10; pass++) {
        expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
        expect(existsSync(copy)).toBe(true);
        const out: Result = await cli(f, ['leftovers'], f.root, f.env);
        expect(out.stdout).toContain(`process ${child.pid} inside`);
      }
    } finally {
      child.kill('SIGKILL');
      await child.exited;
    }
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(copy)).toBe(false);
  } finally {
    await f.clean();
  }
});

test('configured destination store migrates a clean old managed worktree', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { test: 'bun test' },
      grounding: 'none',
      worktree_root: storeDir(f),
    });
    const old: string = resolve(f.root, 'issues/worktrees/configured-migration');
    await command(['git', 'worktree', 'add', '-b', 'configured-migration', old], f.root);
    const path: string = leaf(f, 'configured-migration', 'plan.synthesis', { worktree: old });
    await next(f, ['configured-migration']);
    expect(existsSync(old)).toBe(false);
    expect(readState(path).worktree).toBeUndefined();
    expect(outcome(await next(f, ['configured-migration']))).toEqual({ code: 0, stderr: '' });
    expect(readState(path).worktree).toBe(resolve(storeDir(f), 'configured-migration'));
  } finally {
    await f.clean();
  }
});

// store-sweep criterion 1: with no running leaf a pass deletes unregistered
// and stray junk in the store, the legacy root and the leaf temp tree.
test('unregistered and stray entries are deleted when no leaf of the repo runs', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    leaf(f, 'gone-leaf', 'merged');
    leaf(f, 'lost-leaf', 'failed', {
      failure: { cause: 'blocked', phase: 'implement', slot: 'A', reason: 'test' },
      tab: 'aklostleaf8',
    });
    const legacy: string = resolve(f.root, 'issues/worktrees');
    const temp: string = repoTempDir(f);
    for (const root of [storeDir(f), legacy]) {
      mkdirSync(resolve(root, 'junk'), { recursive: true });
      writeFileSync(resolve(root, 'junk', 'file'), 'x');
      symlinkSync(resolve(f.home, 'gone-target'), resolve(root, 'old-link'));
      writeFileSync(resolve(root, 'stray.txt'), 'x');
    }
    mkdirSync(resolve(temp, 'gone-leaf-tmp'), { recursive: true });
    const runDead: string = mkdtempSync(resolve(temp, 'run-'));
    writeFileSync(resolve(runDead, '.owner'), ownerRecord(4194303));
    writeFileSync(resolve(temp, 'stray.file'), 'x');
    mkdirSync(resolve(temp, 'wrench.42.tmp'));
    mkdirSync(resolve(temp, 'other.abc'));
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    for (const root of [storeDir(f), legacy]) {
      expect(existsSync(resolve(root, 'junk'))).toBe(false);
      // lstatSync reads the entry itself: existsSync follows the dangling
      // target and can never tell link-present from link-removed (F1).
      expect(lstatSync(resolve(root, 'old-link'), { throwIfNoEntry: false })).toBeUndefined();
      expect(existsSync(resolve(root, 'stray.txt'))).toBe(false);
    }
    expect(existsSync(runDead)).toBe(false);
    // The repo-hash dir emptied after sweeping its children.
    expect(existsSync(temp)).toBe(false);
  } finally {
    await f.clean();
  }
});

// store-sweep criterion 3: entries tied to a running leaf stay; a finished
// owner loses its unregistered leaf-named entries.
test('a running leaf keeps its temp, its slug entries and unowned entries', async () => {
  const f: DispatchFixture = await dispatchFixture();
  f.env = { ...f.env, ...fakeSystemctl(f).env };
  try {
    const path: string = await dispatchLeaf(f, 'guard-leaf');
    const store: string = storeDir(f);
    mkdirSync(resolve(store, 'guard-leaf-old'), { recursive: true });
    writeFileSync(resolve(store, 'stray.txt'), 'x');
    const temp: string = repoTempDir(f);
    mkdirSync(resolve(temp, 'guard-tmp'), { recursive: true });
    writeFileSync(resolve(temp, 'guard-tmp', 'x'), 'x');
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    for (const item of ['guard-leaf-old', 'stray.txt']) expect(existsSync(resolve(store, item))).toBe(true);
    expect(existsSync(resolve(temp, 'guard-tmp'))).toBe(true);
    await closeTab(f, readState(path).tab!);
    saveState(path, { ...readState(path), phase: 'merged' });
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(resolve(store, 'guard-leaf-old'))).toBe(false);
    expect(existsSync(resolve(store, 'stray.txt'))).toBe(false);
    expect(existsSync(temp)).toBe(false);
  } finally {
    await f.clean();
  }
});

// store-sweep criterion 4: live owner records protect their items even with
// the leaf done, the enclosing dir a candidate and a missing tab.
test('live owners keep run dirs and build records; a young ownerless run dir stays', async () => {
  const f: DispatchFixture = await dispatchFixture();
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300']);
  try {
    const path: string = await dispatchLeaf(f, 'owner-leaf');
    const scratch: string = scratchFor(f, 'owner-leaf');
    await closeTab(f, readState(path).tab!);
    saveState(path, { ...readState(path), phase: 'merged' });
    const runLive: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(resolve(runLive, '.owner'), ownerRecord(child.pid));
    const runYoung: string = mkdtempSync(resolve(scratch, 'run-'));
    const runDead: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(resolve(runDead, '.owner'), ownerRecord(4194303));
    const orphan: string = resolve(storeDir(f), 'batch-gone.owner');
    writeFileSync(orphan, ownerRecord(child.pid));
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    // The live-owner run keeps the leaf temp alive too.
    expect(existsSync(scratch)).toBe(true);
    expect(existsSync(runLive)).toBe(true);
    expect(existsSync(runYoung)).toBe(true);
    expect(existsSync(runDead)).toBe(false);
    expect(existsSync(orphan)).toBe(true);
    const kept: { path: string; reason: string }[] = keptReport(f);
    expect(kept.some((entry) => entry.path === orphan)).toBe(true);
  } finally {
    child.kill('SIGKILL');
    await child.exited;
    await f.clean();
  }
});

// store-sweep criteria 5 and 6: a dead-owner run dir goes on every pass, even
// while the leaf is active and the pane list is unavailable; everything else
// stays under an unavailable pane list. The leaf is called in its temp dir so
// the sweep sees an active leaf without dispatching it.
test('a dead-owner run dir is removed under an unavailable pane list, strays stay', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const path: string = await dispatchLeaf(f, 'active-leaf');
    const scratch: string = scratchFor(f, 'active-leaf');
    const runDead: string = mkdtempSync(resolve(scratch, 'run-'));
    writeFileSync(resolve(runDead, '.owner'), ownerRecord(4194303));
    const strayFile: string = resolve(scratch, 'old.log');
    writeFileSync(strayFile, 'x');
    const orphan: string = resolve(storeDir(f), 'batch-held.owner');
    writeFileSync(orphan, ownerRecord(4194303));
    writeFileSync(resolve(storeDir(f), 'stray.txt'), 'x');
    expect(readState(path).phase).toBe('plan.synthesis');
    const restore: () => void = paneListUnavailable(f);
    // Reconcile in a subprocess with the fixture env: live === null is the
    // unavailable pane list.
    const src = (name: string): string => JSON.stringify(resolve(import.meta.dir, `../src/${name}.ts`));
    const pass: SpawnResult = await spawnCaptured(
      [
        process.execPath,
        '-e',
        `const {reconcile}=await import(${src('reconcile')});const {allLeaves}=await import(${src('state')});const {readRepo}=await import(${src('config')});const r=readRepo(${JSON.stringify(f.repo)},process.cwd());const out=await reconcile(r,allLeaves(r),null);console.log(JSON.stringify(out));`,
      ],
      {
        cwd: f.root,
        env: {
          ...process.env,
          ...f.env,
          AKROGON_HOME: f.home,
          HOME: f.home,
          HERDR_PANE_ID: '',
          AKROGON_RUN: '',
          AKROGON_LEAF_TEMP_ROOT: leafTempRoot(f),
        },
      },
    );
    restore();
    expect(pass.code).toBe(0);
    const { removed, kept } = z
      .object({
        removed: z.array(z.string()),
        kept: z.array(z.object({ path: z.string(), reason: z.string() })),
      })
      .parse(JSON.parse(pass.stdout.trim().split('\n').at(-1)!));
    expect(removed).toContain(runDead);
    expect(removed).not.toContain(orphan);
    expect(removed).not.toContain(resolve(storeDir(f), 'stray.txt'));
    expect(existsSync(runDead)).toBe(false);
    expect(existsSync(strayFile)).toBe(true);
    expect(existsSync(orphan)).toBe(true);
    expect(existsSync(resolve(storeDir(f), 'stray.txt'))).toBe(true);
    expect(kept.some((entry) => entry.path === orphan)).toBe(true);
    expect(kept.some((entry) => entry.path === resolve(storeDir(f), 'stray.txt'))).toBe(true);
  } finally {
    await f.clean();
  }
});

// store-sweep criterion 6: an unowned item with a live pane or a surviving
// process inside stays, recorded with the pane or pid.
test('unowned entries stay while a pane or process sits inside', async () => {
  const f: DispatchFixture = await dispatchFixture();
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300']);
  try {
    const path: string = await dispatchLeaf(f, 'idle-leaf');
    await closeTab(f, readState(path).tab!);
    saveState(path, { ...readState(path), phase: 'merged' });
    const junkFree: string = resolve(storeDir(f), 'junk-free');
    const junkPane: string = resolve(storeDir(f), 'junk-pane');
    const junkProc: string = resolve(storeDir(f), 'junk-proc');
    for (const dir of [junkFree, junkPane, junkProc]) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(resolve(dir, 'x'), 'x');
    }
    await paneAt(f, junkPane);
    const procDir: string = resolve(procRoot(f), String(child.pid));
    mkdirSync(resolve(procDir, 'fd'), { recursive: true });
    symlinkSync(junkProc, resolve(procDir, 'cwd'));
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(junkFree)).toBe(false);
    expect(existsSync(junkPane)).toBe(true);
    expect(existsSync(junkProc)).toBe(true);
    const kept: { path: string; reason: string }[] = keptReport(f);
    expect(kept.some((entry) => entry.path === junkPane && entry.reason === 'live pane inside')).toBe(true);
    expect(kept.some((entry) => entry.path === junkProc && entry.reason.includes(String(child.pid)))).toBe(true);
  } finally {
    child.kill('SIGKILL');
    await child.exited;
    await f.clean();
  }
});

// store-sweep criterion 7: a registered worktree matching no leaf or scratch
// kind is kept and listed, never removed — a locked one doubly so.
test('unknown registered worktrees are kept unmanaged; locked ones are never removed', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const mystery: string = resolve(storeDir(f), 'mystery');
    await command(['git', 'worktree', 'add', '--detach', mystery], f.root);
    const locked: string = resolve(storeDir(f), 'locked');
    await command(['git', 'worktree', 'add', '--detach', '--lock', locked], f.root);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(mystery)).toBe(true);
    expect(existsSync(locked)).toBe(true);
    const kept: { path: string; reason: string }[] = keptReport(f);
    expect(kept.some((entry) => entry.path === mystery)).toBe(true);
    await command(['git', 'worktree', 'unlock', locked], f.root);
  } finally {
    await f.clean();
  }
});

// store-sweep criterion 9: a deletion that fails is reported with path and
// error, and nothing absent from disk is claimed removed.
test('a failed delete is reported with path and error and the item remains', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    leaf(f, 'gone-leaf', 'merged');
    mkdirSync(storeDir(f), { recursive: true });
    const junk: string = resolve(storeDir(f), 'junk');
    mkdirSync(junk, { recursive: true });
    writeFileSync(resolve(junk, 'x'), 'x');
    chmodSync(storeDir(f), 0o555);
    try {
      expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    } finally {
      chmodSync(storeDir(f), 0o755);
    }
    expect(existsSync(junk)).toBe(true);
    const kept: { path: string; reason: string }[] = keptReport(f);
    expect(kept.some((entry) => entry.path === junk && entry.reason.includes('delete failed'))).toBe(true);
  } finally {
    await f.clean();
  }
});

// store-sweep criterion 10: a pass whose only candidate is a new kind fetches
// the pane list rather than judging it with an empty one.
test('a stray-file-only pass fetches the pane list before deleting', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    mkdirSync(storeDir(f), { recursive: true });
    writeFileSync(resolve(storeDir(f), 'stray.txt'), 'x');
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    // The terminal list is an rpc through `hc connect`.
    expect(calls(f).some((args) => args[0] === 'connect')).toBe(true);
    expect(existsSync(resolve(storeDir(f), 'stray.txt'))).toBe(false);
  } finally {
    await f.clean();
  }
});

// agent-worktrees: reconcile removes a registered Claude Code agent worktree at
// <repo>/.claude/worktrees/agent-<id> once its lock's owner is provably dead and
// every commit is landed on origin/main. Fixtures use real git; the owner check
// reads the real /proc, so dead owners are picked-up unclaimed pids and live
// ones are spawned children with field-22 start times.
function procStartTime(pid: number): string {
  const stat: string = readFileSync(`/proc/${pid}/stat`, 'utf8');
  return stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19];
}
const deadAgentLock = (id: string): string => `claude agent agent-${id} (pid 4194303 start 0)`;
async function agentWorktree(f: DispatchFixture, id: string, lock?: string): Promise<string> {
  const dir: string = resolve(f.root, '.claude/worktrees', `agent-${id}`);
  await command(['git', 'worktree', 'add', '-b', `agent-${id}`, dir], f.root);
  await command(['git', 'worktree', 'lock', '--reason', lock ?? deadAgentLock(id), dir], f.root);
  return dir;
}
async function agentLockText(f: DispatchFixture, dir: string): Promise<string | null> {
  const porcelain: string = await command(['git', 'worktree', 'list', '--porcelain'], f.root);
  const stanza: string | undefined = porcelain.split('\n\n').find((block) => block.startsWith(`worktree ${dir}\n`));
  const line: string | undefined = stanza?.split('\n').find((row) => row === 'locked' || row.startsWith('locked '));
  return line === undefined ? null : line;
}
function removedReport(f: DispatchFixture): { path: string; head: string; rule: string; branch?: string }[] {
  const file: string = resolve(f.home, 'reconcile', `${f.repo}.json`);
  if (!existsSync(file)) return [];
  return (
    z
      .object({
        removed: z
          .array(z.object({ path: z.string(), head: z.string(), rule: z.string(), branch: z.string().optional() }))
          .optional(),
      })
      .parse(JSON.parse(readFileSync(file, 'utf8'))).removed ?? []
  );
}

// Criterion 1: a dead-owner agent worktree whose commits are all on the target —
// the empty range and the same-patch case — is removed and its branch deleted.
test('ended claude agent worktree is removed and its landed branch deleted', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const empty: string = await agentWorktree(f, 'empty');
    const landed: string = await agentWorktree(f, 'landed');
    writeFileSync(resolve(landed, 'agent.txt'), 'x');
    await command(['git', '-C', landed, 'add', 'agent.txt'], f.root);
    await command(['git', '-C', landed, 'commit', '-m', 'agent work'], f.root);
    const head: string = (await command(['git', '-C', landed, 'rev-parse', 'HEAD'], f.root)).trim();
    await command(['git', 'cherry-pick', '--no-commit', 'agent-landed'], f.root);
    await command(['git', 'commit', '-m', 'agent work'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(empty)).toBe(false);
    expect(existsSync(landed)).toBe(false);
    expect(await worktreeList(f)).not.toContain(landed);
    expect((await branchExists(f, 'agent-empty')).code).toBe(1);
    expect((await branchExists(f, 'agent-landed')).code).toBe(1);
    expect(
      removedReport(f).some(
        (entry) => entry.path === landed && entry.head === head && entry.rule === 'ended agent worktree',
      ),
    ).toBe(true);
  } finally {
    await f.clean();
  }
});

// Criterion 2: a lock whose owner pid is alive with the same start time keeps
// the worktree; a live pid with a different start time counts as released.
test('agent worktree with a live lock owner stays, recycled pid releases', async () => {
  const f: DispatchFixture = await dispatchFixture();
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300']);
  try {
    const start: string = procStartTime(child.pid);
    const liveDir: string = await agentWorktree(f, 'live', `claude agent agent-live (pid ${child.pid} start ${start})`);
    const recycled: string = await agentWorktree(
      f,
      'recycled',
      `claude agent agent-recycled (pid ${child.pid} start ${Number(start) + 1})`,
    );
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(liveDir)).toBe(true);
    expect(await agentLockText(f, liveDir)).toContain('locked');
    expect(keptReport(f).some((entry) => entry.path === liveDir)).toBe(true);
    expect(existsSync(recycled)).toBe(false);
    expect((await branchExists(f, 'agent-recycled')).code).toBe(1);
  } finally {
    child.kill('SIGKILL');
    await child.exited;
    await f.clean();
  }
});

// Criterion 3: each single blocker keeps the worktree with its lock untouched.
test('agent worktrees failing one check stay locked as unmanaged', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const unlanded: string = await agentWorktree(f, 'unlanded');
    writeFileSync(resolve(unlanded, 'new.txt'), 'x');
    await command(['git', '-C', unlanded, 'add', 'new.txt'], f.root);
    await command(['git', '-C', unlanded, 'commit', '-m', 'unlanded'], f.root);
    const dirty: string = await agentWorktree(f, 'dirty');
    writeFileSync(resolve(dirty, 'file'), 'changed\n');
    const untracked: string = await agentWorktree(f, 'untracked');
    writeFileSync(resolve(untracked, 'stray'), 'x');
    // Landed diff but a merge commit in the range: rev-list --merges keeps it.
    await command(['git', 'checkout', '-b', 'agent-merge-side'], f.root);
    writeFileSync(resolve(f.root, 'side.txt'), 's');
    await command(['git', 'add', 'side.txt'], f.root);
    await command(['git', 'commit', '-m', 'side'], f.root);
    await command(['git', 'checkout', 'main'], f.root);
    const mergeDir: string = await agentWorktree(f, 'merge');
    writeFileSync(resolve(mergeDir, 'feat.txt'), 'f');
    await command(['git', 'add', 'feat.txt'], mergeDir);
    await command(['git', 'commit', '-m', 'feat'], mergeDir);
    await command(['git', 'merge', '--no-ff', 'agent-merge-side', '-m', 'merge'], mergeDir);
    await command(['git', 'cherry-pick', '--no-commit', 'agent-merge-side'], f.root);
    await command(['git', 'commit', '-m', 'side'], f.root);
    await command(['git', 'cherry-pick', '--no-commit', 'agent-merge^1'], f.root);
    await command(['git', 'commit', '-m', 'feat'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const detached: string = await agentWorktree(f, 'detached');
    await command(['git', '-C', detached, 'checkout', '--detach'], f.root);
    const bareLock: string = resolve(f.root, '.claude/worktrees/agent-bare');
    await command(['git', 'worktree', 'add', '-b', 'agent-bare', bareLock], f.root);
    await command(['git', 'worktree', 'lock', bareLock], f.root);
    // A claude-form lock naming a different agent id is not this worktree's
    // lock contract: it stays exactly as found.
    const mismatch: string = await agentWorktree(f, 'mismatch', 'claude agent agent-other (pid 4194303 start 0)');
    const otherForm: string = resolve(f.root, '.claude/worktrees/agent-operator');
    await command(['git', 'worktree', 'add', '-b', 'agent-operator', otherForm], f.root);
    await command(['git', 'worktree', 'lock', '--reason', 'operator hold', otherForm], f.root);
    const outside: string = resolve(f.home, 'agent-outside');
    await command(['git', 'worktree', 'add', '-b', 'agent-outside', outside], f.root);
    await command(['git', 'worktree', 'lock', '--reason', deadAgentLock('outside'), outside], f.root);
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    for (const dir of [unlanded, dirty, untracked, mergeDir, detached, bareLock, mismatch, otherForm, outside]) {
      expect(existsSync(dir)).toBe(true);
      expect(await agentLockText(f, dir)).toContain('locked');
      expect(keptReport(f).some((entry) => entry.path === dir)).toBe(true);
    }
  } finally {
    await f.clean();
  }
});

// Criterion 3 vetoes and needsPanes: an otherwise-eligible worktree stays while
// a pane or a surviving process sits inside; the pane case also proves a
// registered agent dir alone makes the pass fetch the pane list.
test('eligible agent worktree stays while a pane or process sits inside', async () => {
  const f: DispatchFixture = await dispatchFixture();
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300']);
  try {
    const paneDir: string = await agentWorktree(f, 'pane');
    const procDir: string = await agentWorktree(f, 'proc');
    await paneAt(f, paneDir);
    const procEntry: string = resolve(procRoot(f), String(child.pid));
    mkdirSync(resolve(procEntry, 'fd'), { recursive: true });
    symlinkSync(procDir, resolve(procEntry, 'cwd'));
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    // The terminal list is an rpc through `hc connect`.
    expect(calls(f).some((args) => args[0] === 'connect')).toBe(true);
    expect(existsSync(paneDir)).toBe(true);
    expect(existsSync(procDir)).toBe(true);
    const kept: { path: string; reason: string }[] = keptReport(f);
    expect(kept.some((entry) => entry.path === paneDir && entry.reason === 'live pane inside')).toBe(true);
    expect(kept.some((entry) => entry.path === procDir && entry.reason.includes(String(child.pid)))).toBe(true);
  } finally {
    child.kill('SIGKILL');
    await child.exited;
    await f.clean();
  }
});

// Criterion 5: ignored files inside the worktree do not block removal.
test('ignored files do not block agent worktree removal', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const dir: string = await agentWorktree(f, 'ignored');
    writeFileSync(resolve(f.root, '.git/info/exclude'), 'node_modules/\n');
    mkdirSync(resolve(dir, 'node_modules/pkg'), { recursive: true });
    writeFileSync(resolve(dir, 'node_modules/pkg/index.js'), 'x');
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(dir)).toBe(false);
    expect((await branchExists(f, 'agent-ignored')).code).toBe(1);
  } finally {
    await f.clean();
  }
});

// Criterion 4 and the leave-as-found binding: the branch delete is bound to the
// proven head, so a ref the delete cannot take (stale lock file) is reported on
// the repo, never silently dropped; an unlock that fails keeps the worktree
// with its original lock, never forcing a remove past a live lock.
test('stuck agent branch ref reports the delete error; failed unlock leaves the lock', async () => {
  const f: DispatchFixture = await dispatchFixture();
  try {
    const stuck: string = await agentWorktree(f, 'stuck');
    writeFileSync(resolve(f.root, '.git/refs/heads/agent-stuck.lock'), '');
    expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(stuck)).toBe(false);
    expect((await branchExists(f, 'agent-stuck')).code).toBe(0);
    const kept: { path: string; reason: string }[] = keptReport(f);
    expect(kept.some((entry) => entry.path === f.root && entry.reason !== 'unmanaged worktree')).toBe(true);
    rmSync(resolve(f.root, '.git/refs/heads/agent-stuck.lock'), { force: true });
    const unlockable: string = await agentWorktree(f, 'unlockable');
    const admin: string = resolve(f.root, '.git/worktrees/agent-unlockable');
    chmodSync(admin, 0o555);
    try {
      expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    } finally {
      chmodSync(admin, 0o755);
    }
    expect(existsSync(unlockable)).toBe(true);
    expect(await agentLockText(f, unlockable)).toContain('claude agent agent-unlockable');
    expect(keptReport(f).some((entry) => entry.path === unlockable && entry.reason !== 'unmanaged worktree')).toBe(
      true,
    );
    // A remove that fails after git already unregistered the worktree leaves
    // the directory recorded with the removal error, unregistered and
    // unlocked: the lock cannot be restored because git dropped the
    // registration first (locked-design caveat in plan.md).
    const partial: string = await agentWorktree(f, 'partial');
    const parent: string = dirname(partial);
    chmodSync(parent, 0o555);
    try {
      expect(outcome(await next(f, ['--all']))).toEqual({ code: 0, stderr: '' });
    } finally {
      chmodSync(parent, 0o755);
    }
    expect(existsSync(partial)).toBe(true);
    expect((await worktreeList(f)).split('\n\n').some((s) => s.startsWith(`worktree ${partial}`))).toBe(false);
    expect(keptReport(f).some((entry) => entry.path === partial)).toBe(true);
  } finally {
    await f.clean();
  }
});

// Hidden-process hold: a non-dumpable stand-in (prctl PR_SET_DUMPABLE 0 and PR_SET_NAME, execed
// through a symlink named for its identity) whose cwd and fd reads refuse same-uid reads, scanned
// through a fixture proc root holding only symlinks to its real /proc/<pid> plus the real locks and
// uptime, so no other host process can enter the scan. `hold`-marker is written after every flock.
const hiddenStandinSource: string = `
import ctypes, fcntl, os, sys, time
ctypes.CDLL(None).prctl(4, 0, 0, 0, 0)
ctypes.CDLL(None).prctl(15, sys.argv[2].encode(), 0, 0, 0)
held = []
for path in sys.argv[4:]:
    parent = os.path.dirname(path)
    if parent:
        os.makedirs(parent, exist_ok=True)
    fd = open(path, 'a+')
    if sys.argv[3] == 'lock':
        fcntl.flock(fd, fcntl.LOCK_EX)
    held.append(fd)
with open(sys.argv[1], 'w') as marker:
    marker.write(str(os.getpid()))
while True:
    time.sleep(3600)
`;

function writeHiddenStandin(f: Fixture): string {
  const path: string = resolve(f.home, 'hidden-standin.py');
  if (!existsSync(path)) writeFileSync(path, hiddenStandinSource);
  return path;
}

async function spawnHidden(
  f: Fixture,
  name: string,
  cwd: string,
  kind: 'lock' | 'none',
  paths: string[],
): Promise<{ proc: Bun.Subprocess; pid: number }> {
  const bin: string = resolve(f.home, 'hidden-bin');
  mkdirSync(bin, { recursive: true });
  const exe: string = resolve(bin, name);
  if (!existsSync(exe)) symlinkSync(z.string().parse(Bun.which('python3')), exe);
  const marker: string = resolve(f.home, `hidden-ready-${name}-${randomUUID()}`);
  const proc: Bun.Subprocess = Bun.spawn([exe, writeHiddenStandin(f), marker, name, kind, ...paths], {
    cwd,
    stdout: 'ignore',
    stderr: 'ignore',
  });
  const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
  expect(proc.pid).toBe(pid);
  expect(readFileSync(`/proc/${pid}/comm`, 'utf8').trim()).toBe(name);
  for (const read of [(): string => readlinkSync(`/proc/${pid}/cwd`), (): string[] => readdirSync(`/proc/${pid}/fd`)]) {
    try {
      read();
      throw new Error(`stand-in ${pid} read succeeded`);
    } catch (error) {
      expect(['EACCES', 'EPERM']).toContain(z.string().parse((error as NodeJS.ErrnoException).code));
    }
  }
  return { proc, pid };
}

function hiddenProcRoot(f: Fixture, pids: number[]): string {
  const root: string = procRoot(f);
  mkdirSync(root, { recursive: true });
  for (const entry of readdirSync(root)) rmSync(resolve(root, entry), { recursive: true, force: true });
  symlinkSync('/proc/locks', resolve(root, 'locks'));
  symlinkSync('/proc/uptime', resolve(root, 'uptime'));
  for (const pid of pids) symlinkSync(`/proc/${pid}`, resolve(root, String(pid)));
  return root;
}

function hiddenEnv(f: DispatchFixture, codexHome: string): NodeJS.ProcessEnv {
  return { ...f.env, AKROGON_PROC_ROOT: procRoot(f), CODEX_HOME: codexHome };
}

function procStartMs(pid: number): number {
  const stat: string = readFileSync(`/proc/${pid}/stat`, 'utf8');
  const ticks: number = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19]);
  const uptimeSec: number = Number(readFileSync('/proc/uptime', 'utf8').split(' ')[0]);
  return Date.now() - uptimeSec * 1000 + ticks * 10;
}

const iso = (ms: number): string => new Date(ms).toISOString();

function metaRecord(
  thread: string,
  payloadTsMs: number,
  cwd: string,
  id: string = thread,
  recordTsMs?: number,
): object {
  return {
    type: 'session_meta',
    timestamp: iso(recordTsMs ?? payloadTsMs),
    payload: { id, timestamp: iso(payloadTsMs), cwd },
  };
}

function contextRecord(payload: unknown, tsMs: number): object {
  return { type: 'turn_context', timestamp: iso(tsMs), payload };
}

function writeRolloutRecords(home: string, thread: string, records: object[]): string {
  const dir: string = resolve(home, 'sessions', '2026', '12', '12');
  mkdirSync(dir, { recursive: true });
  const path: string = resolve(dir, `rollout-20261212T000000-${thread}.jsonl`);
  writeFileSync(path, records.map((record: object): string => JSON.stringify(record)).join('\n') + '\n');
  return path;
}

const lockPath = (home: string, thread: string): string => resolve(home, 'thread-writer-locks', `${thread}.lock`);

async function mergedCandidate(f: DispatchFixture, slug: string): Promise<string> {
  const path: string = await dispatchLeaf(f, slug);
  const worktree: string = readState(path).worktree!;
  await closeTab(f, readState(path).tab!);
  saveState(path, { ...readState(path), phase: 'merged' });
  return worktree;
}

function keptReason(f: DispatchFixture, path: string): string | undefined {
  return keptReport(f).find((entry) => entry.path === path)?.reason;
}

test('hidden codex with no held thread lock keeps a clean merged worktree unreadable', async () => {
  const f: DispatchFixture = await dispatchFixture();
  let standin: Bun.Subprocess | undefined;
  try {
    const worktree: string = await mergedCandidate(f, 'hidden-leaf');
    const home: string = resolve(f.home, 'codex');
    mkdirSync(home, { recursive: true });
    standin = (await spawnHidden(f, 'codex', worktree, 'none', [resolve(f.home, 'dummy')])).proc;
    const pid: number = standin.pid;
    hiddenProcRoot(f, [pid]);
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(true);
    expect(keptReason(f, worktree)).toBe(`process ${pid} (codex) unreadable`);
  } finally {
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});

test('hidden stand-in with a non-harness name does not hold a clean merged worktree', async () => {
  const f: DispatchFixture = await dispatchFixture();
  let standin: Bun.Subprocess | undefined;
  try {
    const worktree: string = await mergedCandidate(f, 'twin-leaf');
    const home: string = resolve(f.home, 'codex');
    mkdirSync(home, { recursive: true });
    standin = (await spawnHidden(f, 'standin', worktree, 'none', [resolve(f.home, 'dummy')])).proc;
    hiddenProcRoot(f, [standin.pid]);
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(false);
    expect(keptReason(f, worktree)).toBeUndefined();
  } finally {
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});

test('an unplaced hidden codex holds every store worktree pass and spares temp and host sweeps', async () => {
  const f: DispatchFixture = await dispatchFixture();
  let standin: Bun.Subprocess | undefined;
  try {
    const worktree: string = await mergedCandidate(f, 'held-leaf');
    leaf(f, 'gone-leaf', 'merged');
    const home: string = resolve(f.home, 'codex');
    mkdirSync(home, { recursive: true });
    standin = (await spawnHidden(f, 'codex', f.root, 'none', [resolve(f.home, 'dummy')])).proc;
    const pid: number = standin.pid;
    hiddenProcRoot(f, [pid]);
    const reason: string = `process ${pid} (codex) unreadable`;
    const store: string = storeDir(f);
    const storeJunk: string = resolve(store, 'junk-held');
    mkdirSync(storeJunk, { recursive: true });
    writeFileSync(resolve(storeJunk, 'file'), 'x');
    const oldJunk: string = resolve(f.root, 'issues/worktrees/old-junk');
    mkdirSync(oldJunk, { recursive: true });
    writeFileSync(resolve(oldJunk, 'file'), 'x');
    const verifyCopy: string = resolve(store, 'verify-held');
    await command(['git', 'worktree', 'add', '--detach', verifyCopy], f.root);
    const temp: string = resolve(repoTempDir(f), 'gone-leaf-tmp');
    mkdirSync(temp, { recursive: true });
    writeFileSync(resolve(temp, 'file'), 'x');
    const verifyPass: string = resolve(f.home, 'verify-passes', 'old-pass');
    mkdirSync(verifyPass, { recursive: true });
    const old: Date = new Date(Date.now() - 2 * 3_600_000);
    utimesSync(verifyPass, old, old);
    const retiredLock: string = resolve(f.home, '.akrogon', 'run.lock');
    mkdirSync(dirname(retiredLock), { recursive: true });
    writeFileSync(retiredLock, '');
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    for (const path of [worktree, verifyCopy, storeJunk, oldJunk]) {
      expect(existsSync(path), path).toBe(true);
      expect(keptReason(f, path), path).toBe(reason);
    }
    expect(existsSync(temp)).toBe(false);
    expect(existsSync(verifyPass)).toBe(false);
    expect(existsSync(retiredLock)).toBe(false);
  } finally {
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});

test('a placed hidden codex counts inside its newest rollout folder only', async () => {
  const f: DispatchFixture = await dispatchFixture();
  let standin: Bun.Subprocess | undefined;
  try {
    leaf(f, 'gone-leaf', 'merged');
    const home: string = resolve(f.home, 'codex');
    const thread: string = randomUUID();
    const store: string = storeDir(f);
    const folder: string = resolve(store, 'placed');
    const olderA: string = resolve(store, 'older-a');
    const olderB: string = resolve(store, 'older-b');
    for (const dir of [folder, olderA, olderB]) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(resolve(dir, 'file'), 'x');
    }
    const beside: string = resolve(store, 'verify-beside');
    await command(['git', 'worktree', 'add', '--detach', beside], f.root);
    const under: string = resolve(folder, 'verify-under');
    await command(['git', 'worktree', 'add', '--detach', under], f.root);
    standin = (await spawnHidden(f, 'codex', f.root, 'lock', [lockPath(home, thread)])).proc;
    const pid: number = standin.pid;
    const start: number = procStartMs(pid);
    writeRolloutRecords(home, thread, [
      metaRecord(thread, start + 1200, olderA),
      contextRecord({ cwd: olderB }, start + 1300),
      contextRecord({ cwd: folder }, start + 1400),
    ]);
    hiddenProcRoot(f, [pid]);
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(folder)).toBe(true);
    expect(keptReason(f, folder)).toBe(`process ${pid} inside`);
    for (const path of [olderA, olderB, beside, under]) expect(existsSync(path), path).toBe(false);
  } finally {
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});

test('a placed hidden codex counts inside folders containing each of its thread folders', async () => {
  const f: DispatchFixture = await dispatchFixture();
  let standin: Bun.Subprocess | undefined;
  try {
    leaf(f, 'gone-leaf', 'merged');
    const home: string = resolve(f.home, 'codex');
    const store: string = storeDir(f);
    const containing: string = resolve(store, 'placed-a');
    const folderA: string = resolve(containing, 'sub');
    const folderB: string = resolve(store, 'placed-b');
    const beside: string = resolve(store, 'beside');
    for (const dir of [folderA, folderB, beside]) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(resolve(dir, 'file'), 'x');
    }
    const threads: string[] = [randomUUID(), randomUUID()];
    standin = (
      await spawnHidden(
        f,
        'codex',
        f.root,
        'lock',
        threads.map((thread: string) => lockPath(home, thread)),
      )
    ).proc;
    const pid: number = standin.pid;
    const start: number = procStartMs(pid);
    writeRolloutRecords(home, threads[0], [metaRecord(threads[0], start + 1200, folderA)]);
    writeRolloutRecords(home, threads[1], [metaRecord(threads[1], start + 1200, folderB)]);
    hiddenProcRoot(f, [pid]);
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    for (const path of [containing, folderB]) {
      expect(existsSync(path), path).toBe(true);
      expect(keptReason(f, path), path).toBe(`process ${pid} inside`);
    }
    expect(existsSync(beside)).toBe(false);
  } finally {
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});

test('each placement doubt leaves a hidden codex unplaced until it clears', async () => {
  const f: DispatchFixture = await dispatchFixture();
  let standin: Bun.Subprocess | undefined;
  try {
    const worktree: string = await mergedCandidate(f, 'series-leaf');
    const home: string = resolve(f.home, 'codex');
    const threads: string[] = [randomUUID(), randomUUID()];
    standin = (
      await spawnHidden(
        f,
        'codex',
        f.root,
        'lock',
        threads.map((thread: string) => lockPath(home, thread)),
      )
    ).proc;
    const pid: number = standin.pid;
    const start: number = procStartMs(pid);
    const unreadable: string = `process ${pid} (codex) unreadable`;
    const inside: string = `process ${pid} inside`;
    const qualifying = (thread: string, records?: object[]): string =>
      writeRolloutRecords(
        home,
        thread,
        records ?? [metaRecord(thread, start + 1200, worktree), contextRecord({ cwd: worktree }, start + 1300)],
      );
    const pass = async (): Promise<string | undefined> => {
      expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
      expect(existsSync(worktree)).toBe(true);
      return keptReason(f, worktree);
    };
    hiddenProcRoot(f, [pid]);
    qualifying(threads[0]);
    const rolloutB: string = qualifying(threads[1]);
    expect(await pass()).toBe(inside);
    rmSync(rolloutB);
    expect(await pass()).toBe(unreadable);
    qualifying(threads[1], [
      metaRecord(threads[1], start - 60_000, worktree, threads[1], start + 60_000),
      contextRecord({ cwd: worktree }, start + 1300),
    ]);
    expect(await pass()).toBe(unreadable);
    qualifying(threads[1], [
      metaRecord(threads[1], start + 1200, worktree),
      contextRecord({ cwd: 'relative/path' }, start + 1300),
    ]);
    expect(await pass()).toBe(unreadable);
    qualifying(threads[1], [metaRecord(threads[1], start + 1200, worktree), contextRecord({}, start + 1300)]);
    expect(await pass()).toBe(unreadable);
    qualifying(threads[1], [metaRecord(threads[1], start + 1200, worktree), contextRecord('changed', start + 1300)]);
    expect(await pass()).toBe(unreadable);
    qualifying(threads[1]);
    qualifying(threads[0], [
      metaRecord(threads[0], start + 1200, worktree, randomUUID()),
      contextRecord({ cwd: worktree }, start + 1300),
    ]);
    expect(await pass()).toBe(unreadable);
    qualifying(threads[0]);
    const dangling: string = resolve(home, 'thread-writer-locks', 'dangling.lock');
    symlinkSync(resolve(f.home, 'missing-target'), dangling);
    expect(await pass()).toBe(unreadable);
    rmSync(dangling);
    expect(await pass()).toBe(inside);
  } finally {
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});

test('a held-lock set changed after the rollout read leaves a hidden codex unplaced', async () => {
  const f: DispatchFixture = await dispatchFixture();
  const writers: Bun.Subprocess[] = [];
  let standin: Bun.Subprocess | undefined;
  try {
    const worktree: string = await mergedCandidate(f, 'lockchange-leaf');
    const home: string = resolve(f.home, 'codex');
    const thread: string = randomUUID();
    standin = (await spawnHidden(f, 'codex', f.root, 'lock', [lockPath(home, thread)])).proc;
    const pid: number = standin.pid;
    const start: number = procStartMs(pid);
    const rollout: string = writeRolloutRecords(home, thread, [
      metaRecord(thread, start + 1200, worktree),
      contextRecord({ cwd: worktree }, start + 1300),
    ]);
    utimesSync(rollout, new Date(0), new Date());
    const holderLine: string =
      readFileSync('/proc/locks', 'utf8')
        .split('\n')
        .filter((line: string): boolean => line.includes(` ${pid} `) && !line.includes('->'))
        .join('\n') + '\n';
    expect(holderLine).toContain(pid.toString());
    const root: string = procRoot(f);
    mkdirSync(root, { recursive: true });
    for (const entry of readdirSync(root)) rmSync(resolve(root, entry), { recursive: true, force: true });
    symlinkSync('/proc/uptime', resolve(root, 'uptime'));
    symlinkSync(`/proc/${pid}`, resolve(root, String(pid)));
    const locksFifo: string = resolve(root, 'locks');
    const made: ReturnType<typeof Bun.spawnSync> = Bun.spawnSync(['mkfifo', locksFifo]);
    expect(made.exitCode).toBe(0);
    const writerSource = (body: string): string => {
      const path: string = resolve(f.home, `fifo-${randomUUID()}.py`);
      writeFileSync(path, body);
      return path;
    };
    const readyA: string = resolve(f.home, 'fifo-a-ready');
    const writerA: Bun.Subprocess = Bun.spawn(
      [
        z.string().parse(Bun.which('python3')),
        writerSource(
          `import os,sys\nopen(sys.argv[2],'w').write('ready')\nfd=os.open(sys.argv[1],os.O_WRONLY)\nos.write(fd,sys.argv[3].encode())\nos.close(fd)\n`,
        ),
        locksFifo,
        readyA,
        holderLine,
      ],
      { stdout: 'ignore', stderr: 'inherit' },
    );
    writers.push(writerA);
    await readMarker(readyA);
    const readyB: string = resolve(f.home, 'fifo-b-ready');
    const doneB: string = resolve(f.home, 'fifo-b-done');
    const watcher: Bun.Subprocess = Bun.spawn(
      [
        z.string().parse(Bun.which('python3')),
        writerSource(
          `import os,sys,time\nopen(sys.argv[3],'w').write('ready')\nwhile os.stat(sys.argv[2]).st_atime==0:\n    time.sleep(0.005)\nfd=os.open(sys.argv[1],os.O_WRONLY)\nos.write(fd,b'')\nos.close(fd)\nopen(sys.argv[4],'w').write('done')\n`,
        ),
        locksFifo,
        rollout,
        readyB,
        doneB,
      ],
      { stdout: 'ignore', stderr: 'inherit' },
    );
    writers.push(watcher);
    await readMarker(readyB);
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(true);
    expect(keptReason(f, worktree)).toBe(`process ${pid} (codex) unreadable`);
    await readMarker(doneB);
    await writerA.exited;
    await watcher.exited;
  } finally {
    for (const writer of writers) writer.kill('SIGKILL');
    for (const writer of writers) await writer.exited;
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});

test('candidates held by a hidden codex are removed after it exits', async () => {
  const f: DispatchFixture = await dispatchFixture();
  let standin: Bun.Subprocess | undefined;
  try {
    const worktree: string = await mergedCandidate(f, 'exit-leaf');
    const home: string = resolve(f.home, 'codex');
    mkdirSync(home, { recursive: true });
    standin = (await spawnHidden(f, 'codex', worktree, 'none', [resolve(f.home, 'dummy')])).proc;
    const pid: number = standin.pid;
    hiddenProcRoot(f, [pid]);
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(true);
    expect(keptReason(f, worktree)).toBe(`process ${pid} (codex) unreadable`);
    standin.kill('SIGKILL');
    await standin.exited;
    standin = undefined;
    expect(outcome(await next(f, ['--all'], hiddenEnv(f, home)))).toEqual({ code: 0, stderr: '' });
    expect(existsSync(worktree)).toBe(false);
  } finally {
    standin?.kill('SIGKILL');
    if (standin !== undefined) await standin.exited;
    await f.clean();
  }
});
