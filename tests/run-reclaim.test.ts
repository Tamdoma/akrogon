// run-folder-reclaim criteria 3, 5, 6 and 7: `akrogon reclaim-runs` over planted claims under a
// fixture run_root, liveness read through a fake cgroup root, and the claim draw forced to collide.
import { test, expect } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { cgroupRoot, cli, fixture, yaml, type Fixture } from './helpers';
import { liveStartTime } from '../src/admission';
import { claimRunFolder } from '../src/run-folder';

const uid: number = process.getuid!();
const boot: string = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();

type Claim = { boot_id: string; pid: number; start_time: string; slice: string; unit: string; run: string };

async function deadPid(): Promise<number> {
  const proc: Bun.Subprocess = Bun.spawn(['true']);
  await proc.exited;
  return proc.pid;
}

function claimOf(run: string, pid: number, startTime: string, bootId: string = boot): Claim {
  return { boot_id: bootId, pid, start_time: startTime, slice: 'akrogon.slice', unit: `akrogon-run-${run}.scope`, run };
}

// A claimed folder with a file and a dir lacking u+rwx inside, as a dead run leaves it.
function plant(root: string, name: string, claim: Claim | string): string {
  const folder: string = resolve(root, name);
  mkdirSync(resolve(folder, 'ro/x'), { recursive: true });
  writeFileSync(resolve(folder, 'f'), 'x');
  chmodSync(resolve(folder, 'ro'), 0o555);
  writeFileSync(`${folder}.claim`, typeof claim === 'string' ? claim : JSON.stringify(claim));
  return folder;
}

function populated(f: Fixture, unit: string): void {
  const dir: string = resolve(cgroupRoot(f), `user.slice/user-${uid}.slice/user@${uid}.service/akrogon.slice`, unit);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'cgroup.events'), 'populated 1\nfrozen 0\n');
}

async function withRoot(body: (f: Fixture, root: string) => Promise<void>): Promise<void> {
  const f: Fixture = await fixture();
  const root: string = mkdtempSync('/tmp/akt-');
  const config: string = resolve(f.home, 'config.yaml');
  yaml(config, { ...(Bun.YAML.parse(readFileSync(config, 'utf8')) as object), run_root: root });
  try {
    await body(f, root);
  } finally {
    chmodSync(root, 0o700);
    Bun.spawnSync(['chmod', '-R', 'u+rwx', root]);
    rmSync(root, { recursive: true, force: true });
    f.clean();
  }
}

const reclaim = (f: Fixture) => cli(f, ['reclaim-runs'], f.home, { AKROGON_CGROUP_ROOT: cgroupRoot(f) });

test('reclaim-runs removes dead claims, keeps live, draining and unreadable ones, and touches nothing unclaimed', async () => {
  await withRoot(async (f: Fixture, root: string) => {
    const dead: string = plant(root, 'run-dead1', claimOf('d1', await deadPid(), '1'));
    const oldBoot: string = plant(
      root,
      'run-boot1',
      claimOf('b1', process.pid, liveStartTime(process.pid)!, 'other-boot'),
    );
    const live: string = plant(root, 'run-live1', claimOf('l1', process.pid, liveStartTime(process.pid)!));
    const drain: string = plant(root, 'run-drn01', claimOf('r1', await deadPid(), '1'));
    populated(f, 'akrogon-run-r1.scope');
    const guarded: string = plant(root, 'run-grd01', claimOf('g1', await deadPid(), '1'));
    populated(f, 'akrogon-run-g1-guard.service');
    const garbled: string = plant(root, 'run-bad01', '{not json');
    mkdirSync(resolve(root, 'run-AbCdEf'));
    mkdirSync(resolve(root, 'run-zzzzz'));
    mkdirSync(resolve(root, 'seqprobe'));
    writeFileSync(resolve(root, 'classify-now.json'), '{}');

    const result = await reclaim(f);

    expect(existsSync(dead)).toBe(false);
    expect(existsSync(`${dead}.claim`)).toBe(false);
    expect(existsSync(oldBoot)).toBe(false);
    expect(existsSync(`${oldBoot}.claim`)).toBe(false);
    for (const kept of [live, drain, guarded, garbled]) {
      expect(existsSync(kept), kept).toBe(true);
      expect(existsSync(`${kept}.claim`), kept).toBe(true);
    }
    for (const name of ['run-AbCdEf', 'run-zzzzz', 'seqprobe', 'classify-now.json'])
      expect(existsSync(resolve(root, name)), name).toBe(true);
    // The garbled claim is reported and fails the sweep after every other claim was handled.
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain('run-bad01.claim');
  });
});

test('a failed removal keeps its claim and a later sweep finishes the folder', async () => {
  await withRoot(async (f: Fixture, root: string) => {
    const dead: string = plant(root, 'run-dead2', claimOf('d2', await deadPid(), '1'));
    chmodSync(root, 0o555);
    const failed = await reclaim(f);
    chmodSync(root, 0o700);
    expect(failed.code).not.toBe(0);
    expect(existsSync(dead)).toBe(true);
    expect(existsSync(`${dead}.claim`)).toBe(true);

    const done = await reclaim(f);
    expect(done.code, done.stderr).toBe(0);
    expect(readdirSync(root)).toEqual([]);
  });
});

test('a listed root no longer configured is still swept and a listed root that is gone is skipped', async () => {
  await withRoot(async (f: Fixture, root: string) => {
    const old: string = mkdtempSync('/tmp/akt-');
    try {
      const dead: string = plant(old, 'run-dead3', claimOf('d3', await deadPid(), '1'));
      writeFileSync(resolve(f.home, 'run-roots'), `${old}\n/tmp/akt-gone-root\n${root}\n`);
      const result = await reclaim(f);
      expect(result.code, result.stderr).toBe(0);
      expect(readdirSync(old)).toEqual([]);
      expect(existsSync(dead)).toBe(false);
    } finally {
      Bun.spawnSync(['chmod', '-R', 'u+rwx', old]);
      rmSync(old, { recursive: true, force: true });
    }
  });
});

test('a drawn name whose folder or claim already exists is never adopted', async () => {
  const root: string = mkdtempSync('/tmp/akt-');
  try {
    mkdirSync(resolve(root, 'run-aaaaa'));
    writeFileSync(resolve(root, 'run-ccccc.claim'), 'other');
    const names: string[] = ['run-aaaaa', 'run-ccccc', 'run-bbbbb'];
    const claim: Claim = claimOf('c7', process.pid, liveStartTime(process.pid)!);
    const folder: string = claimRunFolder(root, claim, () => names.shift()!);
    expect(folder).toBe(resolve(root, 'run-bbbbb'));
    expect(JSON.parse(readFileSync(`${folder}.claim`, 'utf8'))).toEqual(claim);
    expect(existsSync(resolve(root, 'run-aaaaa.claim'))).toBe(false);
    expect(readdirSync(resolve(root, 'run-aaaaa'))).toEqual([]);
    expect(readFileSync(resolve(root, 'run-ccccc.claim'), 'utf8')).toBe('other');
    expect(readdirSync(root).sort()).toEqual(['run-aaaaa', 'run-bbbbb', 'run-bbbbb.claim', 'run-ccccc.claim']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
