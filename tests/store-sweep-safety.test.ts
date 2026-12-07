import { test, expect } from 'bun:test';
import {
  appendFileSync,
  lstatSync,
  mkdirSync,
  statSync,
  symlinkSync,
  existsSync,
  utimesSync,
  writeFileSync,
  readFileSync,
} from 'node:fs';
import { resolve, relative } from 'node:path';
import { leafTemp, readRepo, type Repo } from '../src/config';
import { retiredLeafTempRoot } from '../src/config';
import {
  fixture,
  procFixture,
  fakeSystemctl,
  fakeAkrogon,
  cli,
  storeDir,
  leafTempRoot,
  leaf,
  procRoot,
  type Fixture,
} from './helpers';
import { hcFixture, type HcFixture, stopCoresAfterFile } from './hc-fixture';
import { suiteRoot } from './isolation';
import { z } from 'zod';
import { command, spawnCaptured, type SpawnResult } from '../src/shell';
import type { Seen } from '../src/hc';
import type { Reconciled } from '../src/reconcile';
import { leafSlice } from '../src/scope';

stopCoresAfterFile();

test('F7 test environments isolate the retired temp root', async () => {
  expect(retiredLeafTempRoot().startsWith(suiteRoot + '/')).toBe(true);
  const f: Fixture = await fixture();
  try {
    expect(procFixture(f).env.AKROGON_RETIRED_TEMP_ROOT).toBe(resolve(f.home, 'retired-temp'));
    expect(fakeAkrogon(f).env.AKROGON_RETIRED_TEMP_ROOT).toBe(resolve(f.home, 'retired-temp'));
  } finally {
    f.clean();
  }
});

test('F1 dangling entries are removed from stores and kept at the host temp root', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const roots: string[] = [storeDir(f), resolve(f.root, 'issues/worktrees'), leafTempRoot(f)];
    for (const root of roots) {
      mkdirSync(root, { recursive: true });
      symlinkSync(resolve(f.home, 'missing'), resolve(root, 'dangling'));
    }
    expect((await cli(f, ['next', '--all'], f.root, f.env)).code).toBe(0);
    for (const root of roots.slice(0, 2))
      expect(lstatSync(resolve(root, 'dangling'), { throwIfNoEntry: false })).toBeUndefined();
    // An unknown name at the shared host temp root may be another home's: kept, never deleted.
    expect(lstatSync(resolve(leafTempRoot(f), 'dangling'), { throwIfNoEntry: false })).toBeDefined();
  } finally {
    await f.clean();
  }
});

test('F2 surviving processes protect leaf entries and leaf temps', async () => {
  const f: HcFixture = await hcFixture();
  const env: NodeJS.ProcessEnv = { ...f.env, ...fakeSystemctl(f).env, AKROGON_PROC_ROOT: procRoot(f) };
  const repo: Repo = readRepo(f.repo, f.root);
  const owned: string = resolve(storeDir(f), 'done-old');
  const temp: string = resolve(leafTempRoot(f), relative(process.env.AKROGON_LEAF_TEMP_ROOT!, leafTemp(repo, 'done')));
  const registered: string = resolve(storeDir(f), 'failed-owned');
  await command(['git', 'worktree', 'add', '--detach', registered], f.root);
  leaf(f, 'failed-owned', 'failed', {
    worktree: registered,
    tab: 'akgonetab99',
    failure: { cause: 'blocked', phase: 'implement', slot: 'A', reason: 'fixture' },
  });
  mkdirSync(owned, { recursive: true });
  mkdirSync(temp, { recursive: true });
  writeFileSync(resolve(temp, 'open'), 'x');
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300'], { cwd: owned });
  try {
    leaf(f, 'done', 'merged');
    const proc: string = resolve(procRoot(f), String(child.pid));
    mkdirSync(resolve(proc, 'fd'), { recursive: true });
    symlinkSync(owned, resolve(proc, 'cwd'));
    symlinkSync(resolve(temp, 'open'), resolve(proc, 'fd/3'));
    symlinkSync(resolve(registered, 'file'), resolve(proc, 'fd/4'));
    expect((await cli(f, ['next', '--all'], f.root, env)).code).toBe(0);
    expect(existsSync(owned)).toBe(true);
    expect(existsSync(temp)).toBe(true);
    expect(existsSync(registered)).toBe(true);
    child.kill('SIGKILL');
    await child.exited;
    expect((await cli(f, ['next', '--all'], f.root, env)).code).toBe(0);
    expect(existsSync(owned)).toBe(false);
    expect(existsSync(temp)).toBe(false);
    expect(existsSync(registered)).toBe(false);
  } finally {
    if (child.exitCode === null) child.kill('SIGKILL');
    await child.exited;
    await f.clean();
  }
});

test('F3 live owner records protect recursively deleted parents and batch records', async () => {
  const f: HcFixture = await hcFixture();
  const child: Bun.Subprocess = Bun.spawn(['sleep', '300']);
  try {
    const retired: string = resolve(f.home, 'retired-temp');
    const oldRepo: string = resolve(leafTempRoot(f), 'unregistered');
    const batch: string = resolve(storeDir(f), 'batch-live');
    const verify: string = resolve(storeDir(f), 'verify-nested-owner');
    await command(['git', 'worktree', 'add', '--detach', verify], f.root);
    const record: string = JSON.stringify({
      pid: child.pid,
      boot_id: readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim(),
      started: new Date().toISOString(),
    });
    for (const parent of [retired, oldRepo, verify]) {
      const run: string = resolve(parent, 'leaf', 'run-live');
      mkdirSync(run, { recursive: true });
      writeFileSync(resolve(run, '.owner'), record);
    }
    mkdirSync(batch, { recursive: true });
    writeFileSync(batch + '.owner', record);
    expect((await cli(f, ['next', '--all'], f.root, f.env)).code).toBe(0);
    for (const path of [retired, oldRepo, verify, batch, batch + '.owner']) expect(existsSync(path)).toBe(true);
    child.kill('SIGKILL');
    await child.exited;
    expect((await cli(f, ['next', '--all'], f.root, f.env)).code).toBe(0);
    for (const path of [retired, verify, batch, batch + '.owner']) expect(existsSync(path)).toBe(false);
    // An unregistered repo dir at the shared host temp root may be another home's: kept.
    expect(existsSync(oldRepo)).toBe(true);
  } finally {
    if (child.exitCode === null) child.kill('SIGKILL');
    await child.exited;
    await f.clean();
  }
});

async function reconcileFixture(f: Fixture, panes: Seen[] | null, env: NodeJS.ProcessEnv): Promise<Reconciled> {
  const source: (name: string) => string = (name: string): string =>
    JSON.stringify(resolve(import.meta.dir, '../src', name + '.ts'));
  const result: SpawnResult = await spawnCaptured(
    [
      process.execPath,
      '-e',
      `const {reconcile}=await import(${source('reconcile')});const {readRepo}=await import(${source('config')});const {allLeaves}=await import(${source('state')});const r=readRepo('${f.repo}',process.cwd());console.log(JSON.stringify(await reconcile(r,allLeaves(r),${JSON.stringify(panes)})));`,
    ],
    {
      cwd: f.root,
      env: {
        ...process.env,
        ...env,
        HOME: f.home,
        AKROGON_HOME: f.home,
        AKROGON_LEAF_TEMP_ROOT: leafTempRoot(f),
        AKROGON_RUN: '',
      },
    },
  );
  if (result.code !== 0) throw new Error(JSON.stringify(result));
  return z
    .object({
      removed: z.array(z.string()),
      kept: z.array(z.object({ path: z.string(), reason: z.string(), clears: z.string().optional() })),
    })
    .parse(JSON.parse(result.stdout));
}

test('F4 repo activity follows live tabs and occupied slices instead of phase', async () => {
  for (const scenario of ['queued', 'finished-tab', 'busy-slice']) {
    const f: Fixture = await fixture();
    try {
      const h: ReturnType<typeof procFixture> = procFixture(f);
      // busy-slice records no tab: a dead recorded tab now has its slice
      // stopped before repo activity is checked, which would void the premise.
      leaf(
        f,
        'seat',
        scenario === 'finished-tab' ? 'merged' : 'implement',
        scenario === 'busy-slice' ? {} : { tab: 'akseattab1' },
      );
      const temp: string = resolve(
        leafTempRoot(f),
        relative(process.env.AKROGON_LEAF_TEMP_ROOT!, leafTemp(readRepo(f.repo, f.root), 'seat')),
      );
      mkdirSync(temp, { recursive: true });
      const junk: string = resolve(storeDir(f), 'junk');
      mkdirSync(junk, { recursive: true });
      const panes: Seen[] =
        scenario === 'finished-tab'
          ? [
              {
                session: 's1',
                address: 't1',
                name: null,
                state: 'live',
                turn: 0,
                pid: null,
                parent: null,
                cwd: f.root,
                labels: { 'herdr.tab': 'akseattab1' },
                status: { state: 'working', kind: null, msg: null },
                foreground: null,
              },
            ]
          : [];
      const db: string = resolve(f.home, 'systemctl.json');
      const cgroups: string = resolve(f.home, 'cgroups');
      mkdirSync(resolve(cgroups, 'busy'), { recursive: true });
      writeFileSync(resolve(cgroups, 'busy/cgroup.procs'), String(process.pid));
      writeFileSync(
        db,
        JSON.stringify({
          units:
            scenario === 'busy-slice'
              ? [{ unit: leafSlice({ name: f.repo }, 'seat', f.home), sub: 'active', cgroup: '/busy' }]
              : [],
        }),
      );
      symlinkSync(resolve(import.meta.dir, 'fake-systemctl.ts'), resolve(f.home, 'bin/systemctl'));
      await reconcileFixture(f, panes, {
        ...h.env,
        FAKE_SYSTEMCTL_DB: db,
        FAKE_SYSTEMCTL_LOG: resolve(f.home, 'systemctl.log'),
        AKROGON_CGROUP_ROOT: cgroups,
      });
      expect({ scenario, present: existsSync(junk) }).toEqual({ scenario, present: scenario !== 'queued' });
      expect({ scenario, tempPresent: existsSync(temp) }).toEqual({ scenario, tempPresent: scenario !== 'queued' });
    } finally {
      f.clean();
    }
  }
});

test('F5 dead-writer temp files wait for an available pane inventory', async () => {
  const f: Fixture = await fixture();
  try {
    const h: ReturnType<typeof procFixture> = procFixture(f);
    const files: string[] = [storeDir(f), resolve(f.root, 'issues/worktrees')].map((root) =>
      resolve(root, 'writer.4194303.tmp'),
    );
    for (const file of files) {
      mkdirSync(resolve(file, '..'), { recursive: true });
      writeFileSync(file, 'x');
    }
    const unavailable: Reconciled = await reconcileFixture(f, null, h.env);
    for (const file of files) {
      expect(existsSync(file)).toBe(true);
      expect(unavailable.removed).not.toContain(file);
    }
    await reconcileFixture(f, [], h.env);
    for (const file of files) expect(existsSync(file)).toBe(false);
  } finally {
    f.clean();
  }
});

test('F6 kept filesystem reports include actionable clearing conditions', async () => {
  const f: Fixture = await fixture();
  try {
    const h: ReturnType<typeof procFixture> = procFixture(f);
    const junk: string = resolve(storeDir(f), 'junk');
    mkdirSync(junk, { recursive: true });
    const repoResult: Reconciled = await reconcileFixture(f, null, h.env);
    expect(repoResult.kept.length).toBeGreaterThan(0);
    const report = z.object({
      kept: z.array(z.object({ path: z.string(), reason: z.string().min(1), clears: z.string().min(1) })),
    });
    report.parse(JSON.parse(readFileSync(resolve(f.home, `reconcile/${f.repo}.json`), 'utf8')));
    const worktree: string = resolve(f.home, '.akrogon/worktrees/retired/checkout');
    mkdirSync(worktree, { recursive: true });
    writeFileSync(resolve(worktree, '.git'), 'gitdir: retained');
    expect((await cli(f, ['next', '--all'], f.root, h.env)).code).toBe(0);
    const host: z.infer<typeof report> = report.parse(
      JSON.parse(readFileSync(resolve(f.home, 'reconcile-host.json'), 'utf8')),
    );
    expect(host.kept.length).toBeGreaterThan(0);
  } finally {
    f.clean();
  }
});

// Kept for the data-loss boundary at the live-seat guard: a change that drops or misorders the
// ctime comparison against a live seat's visit start removes an active seat's scratch copies —
// real user data loss — while every snapshot-free future scenario of the recorded run still reads
// green. No existing test runs the host sweep's seat guard: this file's other cases never stage a
// live seat of an unfinished leaf, and tests/leaf-slices.test.ts covers slice stopping, never a
// state-home scratch candidate.
test('an unfinished leaf with a live seat keeps a scratch folder newer than its start while an older one is swept', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const tab: string = 'akseatscratchtab9';
    leaf(f, 'seat-scratch', 'implement', { tab });
    writeFileSync(resolve(f.home, 'paused.yaml'), `${f.repo}: true\n`);
    const slice: string = leafSlice({ name: f.repo }, 'seat-scratch', f.home);
    const cgRoot: string = resolve(f.home, 'cgroups');
    mkdirSync(resolve(cgRoot, 'leaf'), { recursive: true });
    writeFileSync(resolve(cgRoot, 'leaf/cgroup.procs'), '');
    writeFileSync(f.systemctl.db, JSON.stringify({ units: [{ unit: slice, sub: 'active', cgroup: '/leaf' }] }));
    // The older folder is created before the terminal spawn so the real spawn time separates its
    // ctime from the visit start written after it: millisecond truncation makes same-tick events a
    // tie, which the guard keeps.
    const older: string = resolve(f.home, 'scratch-older');
    mkdirSync(older);
    // The seat program is a sleeper, not cat: cat exits when its stdin closes, and a pass landing
    // in that window sees no live seat and drops both folders (observed as scratch-newer removed).
    const run = await f.core.hc([
      'run',
      '--bg',
      '--json',
      '--no-parent',
      '--label',
      `herdr.tab=${tab}`,
      '--',
      'sleep',
      '300',
    ]);
    expect(run.code, run.stderr).toBe(0);
    // The pass reads panes milliseconds later: the seat must be listed live with its label before
    // the visit start is written, or the registration window can hide it and drop both folders.
    await f.core.waitFor(
      z.object({ address: z.string() }).parse(JSON.parse(run.stdout)).address,
      (t) => t.state === 'live' && t.labels['herdr.tab'] === tab,
    );
    const startTs: string = new Date().toISOString();
    const startMs: number = Date.parse(startTs);
    appendFileSync(
      resolve(f.root, 'issues/timings.jsonl'),
      JSON.stringify({
        ts: startTs,
        repo: f.repo,
        slug: 'seat-scratch',
        kind: 'visit_start',
        phase: 'implement',
        visit: 0,
      }) + '\n',
    );
    // Clock quantization noise is up to two milliseconds either way, so the newer folder's creation
    // must follow the visit start by a real margin to be a provable maker case. Use real `cp -a`
    // (Bun's cpSync does not preserve directory mtime) so mtime precedes the start while ctime follows it.
    await Bun.sleep(5);
    const newerSource: string = resolve(f.home, 'newer-source');
    const newer: string = resolve(f.home, 'scratch-newer');
    mkdirSync(newerSource);
    utimesSync(newerSource, new Date(0), new Date(0));
    await command(['cp', '-a', newerSource, newer]);
    const newerStat = statSync(newer);
    expect(newerStat.mtimeMs).toBeLessThan(startMs);
    expect(newerStat.ctimeMs).toBeGreaterThan(startMs);
    const env: NodeJS.ProcessEnv = {
      ...f.env,
      ...f.systemctl.env,
      AKROGON_CGROUP_ROOT: cgRoot,
    };
    const pass = await cli(f, ['next', '--all'], f.root, env);
    expect(pass.code, pass.stderr).toBe(0);
    expect(existsSync(older)).toBe(false);
    expect(existsSync(newer)).toBe(true);
    const host = z
      .object({ kept: z.array(z.object({ path: z.string(), reason: z.string() })) })
      .parse(JSON.parse(readFileSync(resolve(f.home, 'reconcile-host.json'), 'utf8')));
    const kept = host.kept.find((entry) => entry.path === newer);
    expect(kept, JSON.stringify(host.kept)).toBeDefined();
    expect(kept!.reason).toContain('live seat of unfinished leaf');
    expect(kept!.reason).toContain('started before the folder ctime');
  } finally {
    await f.clean();
  }
});
