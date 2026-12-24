import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { isAbsolute, resolve } from 'node:path';
import { canonicalPath, homePath, type Repo } from './config';
import { CommandError, spawnCaptured, type SpawnResult } from './shell';

export function leafSlice(repo: Pick<Repo, 'name'>, slug: string, home: string): string {
  const key: string =
    resolve(home) === resolve(homedir(), '.akrogon') ? `${repo.name}/${slug}` : `${resolve(home)}:${repo.name}/${slug}`;
  return `akrogon-l${createHash('sha256').update(key).digest('hex').slice(0, 12)}.slice`;
}

// D starts once per leaf. Its scope must still be addressable after hc loses the terminal.
export function hardenUnit(slice: string): string {
  return `${slice.replace(/\.slice$/, '')}-d.scope`;
}

export function runUnitBase(run: string): string {
  return `akrogon-run-${run}`;
}

// The land slice lives under akrogon.slice, installed by src/install.ts; only
// a land's pass and check runs are placed in it, from the land marker, never
// from the environment.
export const landSlice: string = 'akrogon-land.slice';

// AKROGON_RUN_SLICE is the test seam for unit placement. On the real state
// home it is refused wherever it is read, so a seat of a real run can never
// take land weight or weight it did not ask for by accident. The comparison
// canonicalizes both sides, so a symlinked state home is the real home too.
export function refuseRunSliceOverride(): void {
  const override: string | undefined = process.env.AKROGON_RUN_SLICE;
  if (override === undefined || override.trim() === '') return;
  if (canonicalPath(homePath()) === canonicalPath(resolve(homedir(), '.akrogon')))
    throw new Error(
      `Refusing to run with AKROGON_RUN_SLICE set on the real state home ${homePath()}; ` +
        'the override is a test seam and real homes take their slices from code',
    );
}

// The honoured override, or undefined when none is set. Off the real state
// home it wins over every default; a non-.slice value is invalid either way.
export function runSliceOverride(): string | undefined {
  refuseRunSliceOverride();
  const override: string | undefined = process.env.AKROGON_RUN_SLICE;
  if (override === undefined || override.trim() === '') return undefined;
  if (!override.endsWith('.slice'))
    throw new Error(`Invalid AKROGON_RUN_SLICE: must be a *.slice name, got ${override}`);
  return override;
}

export function runSlice(slice: string): string {
  return runSliceOverride() ?? slice;
}

export function sessionBusAddress(): string {
  const address: string | undefined = process.env.DBUS_SESSION_BUS_ADDRESS;
  if (address !== undefined && address.trim() !== '') {
    const path: string | undefined = address.startsWith('unix:path=') ? address.slice('unix:path='.length) : undefined;
    if (path === undefined || existsSync(path)) return address;
  }
  return `unix:path=${runtimeDir()}/bus`;
}

export function runtimeDir(): string {
  const runtime: string | undefined = process.env.XDG_RUNTIME_DIR;
  return runtime !== undefined && runtime.trim() !== '' ? runtime : `/run/user/${process.getuid!()}`;
}

// The env for a systemctl child: the pinned bus and the runtime directory it was found in,
// so a blank XDG_RUNTIME_DIR never reaches systemctl.
export function sessionBusEnv(): NodeJS.ProcessEnv {
  return { ...process.env, DBUS_SESSION_BUS_ADDRESS: sessionBusAddress(), XDG_RUNTIME_DIR: runtimeDir() };
}

// The launcher runs with the pinned bus and runtime directory; inside the scope the payload gets
// back its cut bus and its own XDG_RUNTIME_DIR value, or none when it had none.
export function runUnitArgv(
  slice: string,
  run: string,
  argv: string[],
  cutBus: string,
  runtime: string | undefined,
): string[] {
  return [
    'systemd-run',
    '--user',
    '--scope',
    '--quiet',
    '--expand-environment=no',
    `--unit=${runUnitBase(run)}`,
    `--slice=${slice}`,
    '-p',
    'TimeoutStopSec=5',
    '-p',
    'CollectMode=inactive-or-failed',
    // Stopped in one call (stop-run, a slice stop), the scope goes before its
    // guard, so the guard never reads empty while the command is still dying.
    '-p',
    `After=${runUnitBase(run)}-guard.service`,
    // A guard stopped before the scope starts (akrogon stop racing the launch)
    // fails the scope's start instead of letting the command run unguarded.
    '-p',
    `Requisite=${runUnitBase(run)}-guard.service`,
    '--',
    'env',
    ...(runtime === undefined ? ['-u', 'XDG_RUNTIME_DIR'] : [`XDG_RUNTIME_DIR=${runtime}`]),
    `DBUS_SESSION_BUS_ADDRESS=${cutBus}`,
    ...argv,
  ];
}

// The guard tracks the wrapper pid: when the wrapper dies its finally can no
// longer run, so the guard stops the scope itself. The run record stays: it
// is live while the scope's cgroup holds a process, whatever the stop did.
// The guard removes nothing: a RAM TMPDIR is claimed and reclaimed in src/run-folder.ts.
export async function startRunGuard(slice: string, run: string, wpid: number): Promise<void> {
  const base: string = runUnitBase(run);
  const argv: string[] = [
    'systemd-run',
    '--user',
    '--quiet',
    `--unit=${base}-guard`,
    `--slice=${slice}`,
    '-p',
    'TimeoutStopSec=5',
    '-p',
    'CollectMode=inactive-or-failed',
    '--',
    'sh',
    '-c',
    `tail --pid=${wpid} -f /dev/null; exec systemctl --user stop ${base}.scope`,
  ];
  const cwd: string = process.cwd();
  const result: SpawnResult = await spawnCaptured(argv, {
    cwd,
    env: sessionBusEnv(),
  });
  if (result.code !== 0) throw new CommandError(argv, cwd, result);
}

// A unit to stop, with the read that tells a refused stop from a unit already gone.
export type RunUnit = { unit: string; gone: () => boolean };

// One call per unit: a single stop job fails whole when a unit name is not loaded.
// Callers may run under a check whose bus is cut, so the address is pinned. Every
// unit is tried; a failed stop is excused only when the unit's gone read says so.
// Otherwise the first stop error throws once all units were tried.
export async function stopRunUnits(...units: RunUnit[]): Promise<void> {
  const env: NodeJS.ProcessEnv = sessionBusEnv();
  const failed: CommandError[] = [];
  for (const { unit, gone } of units) {
    const argv: string[] = ['systemctl', '--user', 'stop', unit];
    const result: SpawnResult = await spawnCaptured(argv, { env });
    if (result.code !== 0 && !gone()) failed.push(new CommandError(argv, process.cwd(), result));
  }
  if (failed.length > 0) throw failed[0];
}

// A slice's cgroup under the user manager. The root slice -.slice is the
// manager's own cgroup; others nest by name: a-b-c.slice lives at
// a.slice/a-b.slice/a-b-c.slice.
export function sliceCgroup(slice: string): string {
  const uid: number = process.getuid!();
  const parts: string[] = slice === '-.slice' ? [] : slice.replace(/\.slice$/, '').split('-');
  return resolve(
    cgroupRoot(),
    `user.slice/user-${uid}.slice/user@${uid}.service`,
    ...parts.map((_: string, index: number): string => `${parts.slice(0, index + 1).join('-')}.slice`),
  );
}

// The kernel's own count: populated while any process of the unit, children
// included, is left in its cgroup. A cgroup that is gone holds none.
export function unitPopulated(slice: string, unit: string): boolean {
  try {
    return readFileSync(resolve(sliceCgroup(slice), unit, 'cgroup.events'), 'utf8')
      .split('\n')
      .includes('populated 1');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  }
}

// A unit inside a slice, gone once its cgroup holds no process.
export const sliceUnit = (slice: string, unit: string): RunUnit => ({
  unit,
  gone: (): boolean => !unitPopulated(slice, unit),
});

// The pids in a unit's cgroup and every cgroup below it, each with its command
// name read from procfs. A pid gone before its read is skipped, and control
// characters in a name are escaped so the list can ride one printed line. A
// cgroup vanishing mid-walk reads as empty, matching unitPopulated's race.
export function unitProcs(slice: string, unit: string): { pid: number; name: string }[] {
  const found: { pid: number; name: string }[] = [];
  const visit = (dir: string): void => {
    let procs: string = '';
    try {
      procs = readFileSync(resolve(dir, 'cgroup.procs'), 'utf8');
    } catch {
      // The cgroup went away mid-walk: nothing to read in it.
    }
    for (const token of procs.split('\n').filter((line) => line !== '')) {
      try {
        const raw: string = readFileSync(resolve(procRoot(), token, 'comm'), 'utf8').trimEnd();
        const name: string = raw.replace(
          /[\x00-\x1f\x7f]/g,
          (char) => `\\x${char.charCodeAt(0).toString(16).padStart(2, '0')}`,
        );
        found.push({ pid: Number(token), name });
      } catch {
        // The pid exited before its read: skipped.
      }
    }
    let members: import('node:fs').Dirent[] = [];
    try {
      members = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const member of members) if (member.isDirectory()) visit(resolve(dir, member.name));
  };
  visit(resolve(sliceCgroup(slice), unit));
  return found;
}

export function readProc<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch (error) {
    const code: string | undefined = (error as NodeJS.ErrnoException).code;
    if (code !== 'ENOENT' && code !== 'EACCES' && code !== 'EPERM' && code !== 'ESRCH') throw error;
    return undefined;
  }
}

export function procRoot(): string {
  const override: string | undefined = process.env.AKROGON_PROC_ROOT;
  if (override !== undefined && (override.trim() === '' || !isAbsolute(override)))
    throw new Error(`Invalid AKROGON_PROC_ROOT: must be a non-blank absolute path`);
  return override ?? '/proc';
}

export function cgroupRoot(): string {
  const override: string | undefined = process.env.AKROGON_CGROUP_ROOT;
  if (override !== undefined && (override.trim() === '' || !isAbsolute(override)))
    throw new Error(`Invalid AKROGON_CGROUP_ROOT: must be a non-blank absolute path`);
  return override ?? '/sys/fs/cgroup';
}

// Slice names on the caller's own cgroup path: a pass inside a leaf slice sees
// that slice among its segments and must never stop it (finished-leaf-processes 6).
export function ownSlices(): Set<string> {
  const self: string = resolve(procRoot(), 'self', 'cgroup');
  if (!existsSync(self)) return new Set();
  return new Set([...readFileSync(self, 'utf8').matchAll(/\b([a-zA-Z0-9_.\-]+\.slice)\b/g)].map((match) => match[1]));
}
