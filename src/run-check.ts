import {
  closeSync,
  existsSync,
  fstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
  writeSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { parse } from 'shell-quote';
import {
  base,
  ensureLeafTemp,
  ensureRunRoot,
  homePath,
  readGlobal,
  requireRepo,
  setupCommand,
  type Repo,
} from './config';
import { repoInventory, RepoMismatchError, readState, type Inventory, type Leaf, type State } from './state';
import { command, type Result } from './shell';
import { RUN_CHECK_USAGE } from './usage';
import { appendTiming } from './timing';
import { callerScope, runCancelled, withAdmission, type Admission } from './admission';
import { locate, type LogTarget } from './evidence';
import { FlockError, flockHold } from './flock';
import { captureAncestry } from './pack';
import {
  landSlice,
  leafSlice,
  procRoot,
  refuseRunSliceOverride,
  runSlice,
  runUnitArgv,
  runUnitBase,
  runtimeDir,
  sessionBusAddress,
  sliceCgroup,
  sliceUnit,
  startRunGuard,
  stopRunUnits,
  unitPopulated,
  unitProcs,
} from './scope';
import { claimRunFolder, recordRunRoot, releaseRunFolder } from './run-folder';
import { isToolEntryDir, relocateFromToolCgroup } from './tool-cgroup';
import { type Phase } from './routing';

const forbidden: readonly string[] = [
  'NODE_PATH',
  'BUN_OPTIONS',
  'BUN_INSTALL_CACHE_DIR',
  'FFMPEG_BIN',
  'CHROME_PATH',
  'CDP_BROWSER_BINARY',
];

// The graphical-session names every checked command sees exactly as the
// caller holds them: a headed client probes its own display. XDG_SESSION_TYPE
// stays the client's probe and WAYLAND_SOCKET is an inherited fd number, so
// neither is ever copied.
export const displayEnv: readonly string[] = ['DISPLAY', 'XAUTHORITY', 'WAYLAND_DISPLAY', 'XDG_RUNTIME_DIR'];

// FAKE_SYSTEMD_RUN_LOG rides along so the run-unit seam can log the scope calls a held run makes.
const copied: readonly string[] = [
  'HOME',
  'PATH',
  'XDG_CACHE_HOME',
  'FAKE_SYSTEMD_RUN_LOG',
  // An akrogon invocation inside a checked command shares the caller's state
  // home; without it a nested call resolves HOME/.akrogon and can re-cutover.
  'AKROGON_HOME',
  // A nested akrogon call resolves the same leaf temp roots as its caller;
  // without them it falls back to the default root and leaves its leaf dir there.
  'AKROGON_LEAF_TEMP_ROOT',
  'AKROGON_RETIRED_TEMP_ROOT',
  ...displayEnv,
];

function bunfigs(): string[] {
  const files: string[] = [resolve(process.env.HOME ?? homedir(), '.bunfig.toml')];
  if (process.env.XDG_CONFIG_HOME !== undefined) files.push(resolve(process.env.XDG_CONFIG_HOME, '.bunfig.toml'));
  return files;
}

export function refuse(): void {
  for (const name of forbidden) if (process.env[name] !== undefined) throw new Error(`Refusing to run: ${name} is set`);
  for (const file of bunfigs()) if (existsSync(file)) throw new Error(`Refusing to run: global bunfig at ${file}`);
}

export function constructedEnv(repo: Repo, runRoot: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const key of copied) {
    const value: string | undefined = process.env[key];
    if (value !== undefined) env[key] = value;
  }
  env.LANG = 'C.UTF-8';
  for (const key of [...repo.config.env, ...repo.config.pass_env]) {
    const value: string | undefined = process.env[key];
    if (value !== undefined) env[key] = value;
  }
  // An agy seat puts its tool-entry wrapper first on PATH; like every other seat wiring it stays out of checked runs.
  if (env.PATH !== undefined)
    env.PATH = env.PATH.split(':')
      .filter((dir: string): boolean => dir === '' || !isToolEntryDir(dir))
      .join(':');
  env.DBUS_SESSION_BUS_ADDRESS = 'unix:path=/nonexistent';
  // Node's compile cache writes hundreds of MB into each run's TMPDIR and is never reused.
  env.NODE_DISABLE_COMPILE_CACHE = '1';
  return { ...env, ...scratchEnv(runRoot) };
}

// The names bound to the run's scratch folder. Bun's transpiler cache is reused
// only inside one run and never evicted, so it ends with the run.
function scratchEnv(folder: string): { TMPDIR: string; BUN_RUNTIME_TRANSPILER_CACHE_PATH: string } {
  return { TMPDIR: folder, BUN_RUNTIME_TRANSPILER_CACHE_PATH: join(folder, 'bun-cache') };
}

// The command writes into run-unique capture files inside the holder from
// launch, so a killed wrapper leaves its output where the check would publish.
// Reads go through fds opened beside the writer sinks: the holder may be
// renamed under us while the command runs, which removes the paths but not
// the captured bytes. `stdin` defaults to 'ignore'; only the run-check CLI
// resolves 'inherit' after its fd-0 stat, so every verify leg still discards.
// The onExited hook of the held path runs the moment the child's exit is
// observed, before the capture files are read whole, so a short-lived
// leftover is still inside the read.
export async function spawnLogged(
  argv: string[],
  cwd: string,
  env: Record<string, string>,
  capture: { out: string; outFd: number; err: string },
  stdin: 'ignore' | 'inherit' = 'ignore',
  onExited?: () => Promise<void>,
): Promise<Result> {
  const outRead: number = openSync(capture.out, 'r');
  const errRead: number = openSync(capture.err, 'r');
  try {
    const child: Bun.Subprocess = Bun.spawn(argv, {
      cwd,
      env,
      stdin,
      stdout: capture.outFd,
      stderr: Bun.file(capture.err),
    });
    const code: number = await child.exited;
    if (onExited !== undefined) await onExited();
    return { code, stdout: readFileSync(outRead, 'utf8'), stderr: readFileSync(errRead, 'utf8') };
  } finally {
    closeSync(outRead);
    closeSync(errRead);
  }
}

// A capture pair whose writer is gone: nothing has cleared it and its out file
// no longer carries the shared lock the run held on the write description. The
// probe opens read-only so scanning never creates the file, and takes the
// exclusive lock only to prove none is held.
export function abandonedCaptures(folder: string): { out: string; err: string; cleared: string }[] {
  const name: RegExp = /^capture-.+-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})-out\.log$/;
  const found: { out: string; err: string; cleared: string }[] = [];
  for (const member of new Bun.Glob('**/capture-*-out.log').scanSync({ cwd: folder, dot: true, onlyFiles: false })) {
    const matched: RegExpMatchArray | null = basename(member).match(name);
    if (matched === null) continue;
    const out: string = resolve(folder, member);
    const cleared: string = join(dirname(out), `cleared-${matched[1]}.md`);
    if (existsSync(cleared) && readFileSync(cleared, 'utf8').trim().length > 0) continue;
    let fd: number;
    try {
      fd = openSync(out, 'r');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue;
      throw error;
    }
    try {
      const probe: Bun.SyncSubprocess<'pipe', 'ignore'> = Bun.spawnSync(['flock', '-n', '-x', '0'], {
        stdin: fd,
        stderr: 'ignore',
      });
      if (probe.exitCode === 0 && existsSync(out))
        found.push({ out, err: out.replace(/-out\.log$/, '-err.log'), cleared });
    } finally {
      closeSync(fd);
    }
  }
  return found;
}

export interface LeafTarget {
  slug: string;
  target: string;
  scope: 'leaf' | 'worker';
  unit?: string;
  phase?: Phase;
  attempt?: string;
}

export function leafFields(state: State, scope: LeafTarget['scope'], unit?: string): Omit<LeafTarget, 'target'> {
  return {
    slug: state.slug,
    scope,
    phase: state.phase,
    ...(unit === undefined ? {} : { unit }),
    ...(state.batch?.attempt === undefined ? {} : { attempt: state.batch.attempt }),
  };
}

export async function leafTarget(
  repo: Repo,
  cwd: string,
  leafOverride: string | undefined,
  holder: string | undefined,
): Promise<LeafTarget> {
  if (holder !== undefined && !isAbsolute(holder)) throw new Error(`--holder takes an absolute path, got ${holder}`);
  if (leafOverride !== undefined) {
    const state: State = readState(resolve(cwd, leafOverride));
    return { ...leafFields(state, 'leaf'), target: resolve(cwd, leafOverride, 'implementation') };
  }
  const top: string = realpathSync(await command(['git', 'rev-parse', '--show-toplevel'], cwd));
  const inv: Inventory = repoInventory(repo);
  const leaf: Leaf | undefined = inv.leaves.find(
    (item) =>
      item.state.worktree !== undefined && existsSync(item.state.worktree) && realpathSync(item.state.worktree) === top,
  );
  if (leaf !== undefined) return { ...leafFields(leaf.state, 'leaf'), target: resolve(leaf.path, 'implementation') };
  const worker: RegExpMatchArray | null = basename(top).match(/-u(\d+)$/);
  if (worker !== null) {
    const owner: Leaf | undefined = inv.leaves.find(
      (item) => item.state.slug === basename(top).slice(0, -worker[0].length),
    );
    if (owner !== undefined)
      return {
        ...leafFields(owner.state, 'worker', `u${worker[1]}`),
        target: resolve(owner.path, 'implementation'),
      };
  }
  const failure = [
    ...inv.unreadable,
    ...inv.foreign.map((f) => ({ path: f.path, error: new RepoMismatchError(f.path, f.stored, repo.name).message })),
  ].find((f) => basename(f.path) === basename(top));
  if (failure !== undefined) throw new Error(`Invalid state ${resolve(failure.path, 'state.yaml')}: ${failure.error}`);
  if (holder === undefined) throw new Error('No leaf worktree matches cwd; pass --leaf or --holder');
  return { slug: 'checkout', target: resolve(holder), scope: 'leaf' };
}

// On bun 1.4.x a path argument bun cannot match is dropped without a word when
// another argument matches, exiting 0 on the files that ran. A token is
// path-looking when it holds `/` or ends in a bun test-file name form before an
// extension; tokens starting with `-` are never judged, so a flag value in
// `--flag=value` form passes unjudged while a space-separated one is read as
// the positional argv shape it is. The scan holds no bun flag table, so an
// optional-value flag cannot hide a positional and a bun upgrade cannot make a
// flag's non-path value refused.
function pathLooking(token: string): boolean {
  if (token.includes('/')) return true;
  return /(\.test\.|\.spec\.|_test_|_spec_|_test\.|_spec\.)[^./]+$/.test(basename(token));
}

// The refusal text, or undefined when argv is not a `bun test` argv or every
// judged token is written `./` or `/` and exists relative to cwd.
function bunTestRefusal(argv: string[], cwd: string): string | undefined {
  const program: string = argv[0];
  if (!(program === 'bun' || program.endsWith('/bun')) || argv[1] !== 'test') return undefined;
  const lines: string[] = [];
  for (const token of argv.slice(2)) {
    if (token.startsWith('-') || !pathLooking(token)) continue;
    const prefixed: boolean = token.startsWith('./') || token.startsWith('/');
    const exists: boolean = existsSync(resolve(cwd, token));
    if (prefixed && exists) continue;
    if (!prefixed && exists) lines.push(`  ${token}: write it as ./${token}`);
    else if (!prefixed && !exists) lines.push(`  ${token}: no ./ or / prefix and nothing exists there`);
    else lines.push(`  ${token}: nothing exists there`);
  }
  if (lines.length === 0) return undefined;
  return (
    `Refusing to run a bun test command whose path arguments bun would silently skip:\n${lines.join('\n')}\n` +
    `Write a positional path as ./<path> or /<path>, existing relative to the working directory, or bun drops it without a word. ` +
    `A flag's path value is written --flag=value, which is never judged.\n`
  );
}

export async function runCheck(
  cwd: string,
  name: string | undefined,
  leafOverride: string | undefined,
  holder: string | undefined,
  argv: string[],
): Promise<number> {
  if (leafOverride !== undefined && holder !== undefined) throw new Error('Use --leaf or --holder, not both');
  if (argv.length === 0) throw new Error(RUN_CHECK_USAGE);
  refuse();
  const repo: Repo = await requireRepo(readGlobal(), cwd);
  for (const t of Object.values(repo.config.merge_checks)) {
    const words: string[] = parse(t).map((tok) => (typeof tok === 'string' ? tok : 'op' in tok ? tok.op : ''));
    const forms: string[][] = [words, ['sh', '-c', t], ['sh', '-c', setupCommand(repo.config, t)]];
    if (forms.some((form) => form.length === argv.length && form.every((arg, i) => arg === argv[i]))) {
      process.stderr.write(
        'Refusing to run a merge_checks command through run-check: run akrogon verify --attempt <id> instead; a red merge check is reproduced with a narrower command than the suite argv.\n',
      );
      return 1;
    }
  }
  const bunRefusal: string | undefined = bunTestRefusal(argv, cwd);
  if (bunRefusal !== undefined) {
    process.stderr.write(bunRefusal);
    return 1;
  }
  // The override seam is refused before the run folder and unit start a check
  // under a slice its caller must never ask for.
  refuseRunSliceOverride();
  const caller: LeafTarget = await leafTarget(repo, cwd, leafOverride, holder);
  // fd 0 forwards into the command only as a regular file or FIFO: a
  // here-document, here-string, shell pipe or `< file` reaches it, while a
  // terminal, /dev/null, an idle socket or anything else keeps /dev/null.
  const stat = fstatSync(0);
  const stdinInput: 'ignore' | 'inherit' = stat.isFile() || stat.isFIFO() ? 'inherit' : 'ignore';
  const result: {
    code: number;
    log: string;
    stderr_final_nl: boolean;
    leftover?: { populated: boolean; pids: { pid: number; name: string }[] };
  } = await checkedRun(
    repo,
    caller,
    await base(repo, cwd),
    name ?? 'run',
    argv,
    cwd,
    false,
    'run-check',
    undefined,
    undefined,
    undefined,
    stdinInput,
  );
  // The held path sampled its payload scope when the command exited: a scope
  // still populated then had work run-check's own end now stopped. The line
  // reports the sample, never that run-check killed the listed processes, and
  // it sits before the check line, which stays last. A cancelled run (stop-run
  // observed at sample time) never got a sample, and a non-zero exit or a
  // nested run prints nothing.
  const leftoverLine: string =
    result.code === 0 && result.leftover !== undefined && result.leftover.populated
      ? `run-check scope still held processes when the command exited: ${
          result.leftover.pids.length === 0
            ? 'none readable'
            : result.leftover.pids.map(({ pid, name }) => `${pid} ${name}`).join(', ')
        }; run-check stopped the scope\n`
      : '';
  await writeSwallowingEpipe(
    2,
    `${result.stderr_final_nl ? '' : '\n'}${leftoverLine}check ${name ?? 'run'}: ${result.code} ${result.log}\n`,
  );
  return result.code;
}

export class PublishRefusedError extends Error {
  constructor(reason: string, log?: string) {
    super(log === undefined ? reason : `${reason}; captured output stays in ${log}`);
  }
}

// A leaf- or worker-scoped run refuses to start while its leaf's live phase is
// `failed`; the recorded caller phase may be stale, so the decision re-reads
// state.yaml at each point. The checkout holder target carries no phase and is
// never refused here. Each refusal appends one check_refused timing row and no
// refusal.json; a failure committed after the late read does not cancel the run.
function failedRefusal(caller: LeafTarget, repo: Repo, name: string, run: string): void {
  if (caller.phase === undefined) return;
  const fresh: State = readState(dirname(caller.target));
  if (fresh.phase !== 'failed') return;
  appendTiming(repo, {
    kind: 'check_refused',
    slug: caller.slug,
    run,
    name,
    scope: caller.scope,
    phase: fresh.phase,
    ...(caller.unit === undefined ? {} : { unit: caller.unit }),
    ...(caller.attempt === undefined ? {} : { attempt: caller.attempt }),
  });
  const reason: string = fresh.failure === undefined ? 'failure record unavailable' : fresh.failure.reason;
  const recovery: string =
    fresh.failure === undefined
      ? `the operator recovers it with akrogon phase ${caller.slug}.`
      : `the operator recovers it with akrogon phase ${caller.slug} ${fresh.failure.phase}.`;
  throw new PublishRefusedError(
    `Refusing run-check ${name} for leaf ${repo.name}/${caller.slug}: the leaf is failed (${reason}). Stop work on this leaf; ${recovery}`,
  );
}

// A publish target under an owner that already sits in issues/closed, or that
// holds .closing while it packs or completes, is refused; chart-direct holders resolve to a
// single owner dir and stay allowed. The late rule adds the vanished-owner
// case: the owner moved to closed while the command ran.
async function ownerRefusal(target: string, repo: Repo, late: boolean): Promise<string | undefined> {
  const recorded: string = resolve(target, 'out.log');
  const found = await locate(recorded, repo.root, repo);
  if (found === null || found.ownerDirs.length === 1) return undefined;
  const [open]: string[] = found.ownerDirs;
  const owner: string = resolve(recorded, ...found.member.split('/').map(() => '..'));
  const state: string = basename(dirname(owner));
  if (state === 'closed') return `owner closed: ${target}`;
  if (existsSync(resolve(open, '.closing'))) return `owner closing: ${target}`;
  if (late && state === 'open' && !existsSync(open)) return `owner gone: ${target}`;
  return undefined;
}

// The directory whose .lock the capture writers hold: the holder itself for a
// target outside issues/, the chart's direct dir, or the open-state owner.
export async function captureOwner(target: string, repo: Repo): Promise<{ path: string; kind: 'holder' | 'issue' }> {
  const recorded: string = resolve(target, 'out.log');
  const found: LogTarget | null = await locate(recorded, repo.root, repo);
  if (found === null) return { path: target, kind: 'holder' };
  if (found.ownerDirs.length === 1) return { path: found.ownerDirs[0], kind: 'holder' };
  return { path: resolve(recorded, ...found.member.split('/').map(() => '..')), kind: 'issue' };
}

// Write directly so EPIPE is caught here instead of surfacing at Bun's exit flush.
// Yield while a non-blocking pipe has an open reader but no space.
async function writeSwallowingEpipe(fd: number, text: string): Promise<void> {
  const buffer: Buffer = Buffer.from(text, 'utf8');
  let offset: number = 0;
  while (offset < buffer.length) {
    try {
      offset += writeSync(fd, buffer, offset, buffer.length - offset);
    } catch (error) {
      const code: string | undefined = (error as NodeJS.ErrnoException).code;
      if (code === 'EPIPE') return;
      if (code === 'EAGAIN') {
        await Bun.sleep(1);
        continue;
      }
      throw error;
    }
  }
}

export interface LegDeadline {
  ms: number;
  source: string;
}

// The stop of one deadline-stopped leg, run inside the timer callback and
// awaited in checkedRun's own flow: the scan reads the raw capture bytes
// before the akrogon line exists, the scope's process command lines are read
// from cgroup.procs before the stop, and stopRunUnits then ends the whole
// scope. Pipes in command lines are written as spaces so the composed line
// never parses as chain output.
async function stopLeg(
  slice: string,
  runUnit: string,
  name: string,
  bound: LegDeadline,
  captureOut: string,
  captureErr: string,
): Promise<{ line: string; scan: { names: string[]; inflight: string[] } }> {
  const read = (path: string): string => {
    try {
      return readFileSync(path, 'utf8');
    } catch {
      return '';
    }
  };
  // Lazy: deadline.ts reaches back into run-check through the flaky chain, so a
  // static edge would cycle this module's own graph.
  const { deadlineScan } = await import('./deadline');
  const scan: { names: string[]; inflight: string[] } = deadlineScan(read(captureOut) + read(captureErr));
  const dir: string = resolve(sliceCgroup(slice), runUnit);
  let commandLines: string[] = [];
  try {
    const procs: string = readFileSync(resolve(dir, 'cgroup.procs'), 'utf8').trim();
    commandLines = procs
      .split('\n')
      .filter((line) => line !== '')
      .map((pid) => {
        try {
          return readFileSync(resolve(procRoot(), pid, 'cmdline'), 'utf8')
            .split('\0')
            .filter((part) => part !== '')
            .join(' ');
        } catch {
          return '';
        }
      })
      .filter((line) => line !== '');
  } catch {
    // The unit is already gone: the stop below excuses it through the same gone read.
  }
  const clean = (text: string): string => text.replace(/[|\n\r]/g, ' ').trim();
  const scripts: string = scan.names.length === 0 ? 'none' : scan.names.map(clean).join(', ');
  const procs: string = commandLines.length === 0 ? 'none' : commandLines.map(clean).join(', ');
  const line: string = `akrogon deadline ${name} bound ${bound.ms} ms (${bound.source}); stopping ${runUnit}; scripts: ${scripts}; procs: ${procs}`;
  await stopRunUnits(sliceUnit(slice, runUnit));
  return { line, scan };
}

export async function checkedRun(
  repo: Repo,
  { slug, target, scope, unit, phase, attempt }: LeafTarget,
  akrogonBase: string,
  name: string,
  argv: string[],
  cwd: string,
  land: boolean,
  checkCaller: string,
  rerunNames?: string,
  legDeadline?: LegDeadline,
  comparePass?: boolean,
  stdinInput: 'ignore' | 'inherit' = 'ignore',
): Promise<{
  code: number;
  log: string;
  output: string;
  stderr_final_nl: boolean;
  duration_ms: number;
  deadline?: { ms: number; names: string[]; inflight: string[] };
  leftover?: { populated: boolean; pids: { pid: number; name: string }[] };
}> {
  // A direct library call gets the same relocation the CLI entry runs: the
  // writer leaves its t- before any record or capture.
  relocateFromToolCgroup();
  const early: string | undefined = await ownerRefusal(target, repo, false);
  if (early !== undefined) throw new PublishRefusedError(early);
  const run: string = randomUUID();
  const caller: LeafTarget = { slug, target, scope, unit, phase, attempt };
  // A base-compare leg verifies main's content, not the leaf under attempt:
  // its timing rows attribute to no attempt, while its admission keeps the
  // attempt so the leg never waits behind the very land hold it serves.
  const check = {
    slug,
    run,
    name,
    scope,
    ...(phase === undefined ? {} : { phase }),
    ...(unit === undefined ? {} : { unit }),
    ...(attempt === undefined || comparePass === true ? {} : { attempt }),
  };
  failedRefusal(caller, repo, name, run);
  const leafTempDir: string = ensureLeafTemp(repo, slug);
  const runRoot: string = mkdtempSync(resolve(leafTempDir, 'run-'));
  let refused: boolean = false;
  let echo: Result | undefined;
  try {
    const boot: string = existsSync('/proc/sys/kernel/random/boot_id')
      ? readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim()
      : '';
    writeFileSync(
      join(runRoot, '.owner'),
      JSON.stringify({ pid: process.pid, boot_id: boot, started: new Date().toISOString() }),
    );
    const env: Record<string, string> = constructedEnv(repo, runRoot);
    env.AKROGON_BASE = akrogonBase;
    // Who started the check, always written over any inherited value: a check
    // can refuse shapes it must never run under.
    env.AKROGON_CHECK_CALLER = checkCaller;
    if (rerunNames !== undefined) env.AKROGON_RERUN_NAMES = rerunNames;
    env.AKROGON_EVIDENCE = join(leafTempDir, 'evidence', `${encodeURIComponent(name)}-${run}`);
    const log: string = join(runRoot, 'out.log');
    const { path: owner, kind }: { path: string; kind: 'holder' | 'issue' } = await captureOwner(target, repo);
    const slice: string = land
      ? runSlice(landSlice)
      : runSlice(slug === 'checkout' ? 'akrogon.slice' : leafSlice(repo, slug, homePath()));
    const runUnit: string = `${runUnitBase(run)}.scope`;
    return await withAdmission(
      {
        repo: repo.name,
        leaf: slug,
        check: name,
        run,
        slice,
        scope: callerScope(),
        unit: runUnit,
        full: repo.config.full.includes(name),
        ...(attempt === undefined ? {} : { attempt }),
      },
      async (admission) => {
        env.AKROGON_RUN = admission.token;
        env.AKROGON_CAPTURES = JSON.stringify([...captureAncestry, { owner, run }]);
        const lockPath: string = resolve(owner, '.lock');
        const refusePublish = (reason: string, result?: Result): never => {
          const bytes: string = result === undefined ? '' : result.stdout + result.stderr;
          writeFileSync(log, bytes);
          writeFileSync(resolve(runRoot, 'refusal.json'), JSON.stringify({ reason }));
          rmSync(resolve(runRoot, '.owner'));
          refused = true;
          throw new PublishRefusedError(reason, log);
        };
        if (kind === 'holder') mkdirSync(owner, { recursive: true });
        else if (!existsSync(owner)) refusePublish(`owner gone: ${target}`);
        const holder: { release: () => Promise<void> } = await flockHold(lockPath, '-s').catch((error: Error) => {
          if (error instanceof FlockError && !existsSync(owner)) refusePublish(`owner gone: ${target}`);
          throw error;
        });
        try {
          const fenced: string | undefined = await ownerRefusal(target, repo, true);
          if (fenced !== undefined) refusePublish(fenced);
          failedRefusal(caller, repo, name, run);
          const ownerFd: number = openSync(owner, 'r');
          try {
            mkdirSync(resolve(`/proc/self/fd/${ownerFd}`, relative(owner, target)), { recursive: true });
          } finally {
            closeSync(ownerFd);
          }
          const captureOut: string = resolve(target, `capture-${encodeURIComponent(name)}-${run}-out.log`);
          const captureErr: string = resolve(target, `capture-${encodeURIComponent(name)}-${run}-err.log`);
          const pending: string = join(target, `.${basename(captureOut)}`);
          const capFd: number = openSync(pending, 'w');
          try {
            // The lock lives on capFd's open description for the run's life:
            // the command inherits the fd, so the pair reads as live until the
            // last writer exits. Bun maps no extra fds into children, so the
            // helper locks the same description through its stdin slot.
            const locked: Bun.SyncSubprocess<'pipe', 'pipe'> = Bun.spawnSync(['flock', '-s', '0'], {
              stdin: capFd,
              stderr: 'pipe',
            });
            if (locked.exitCode !== 0) throw new FlockError(captureOut, locked.exitCode, locked.stderr.toString());
            renameSync(pending, captureOut);
            writeFileSync(captureErr, '');
            process.stderr.write(`capture ${name}: ${captureOut} ${captureErr}\n`);
            appendTiming(repo, {
              kind: 'check_start',
              ...check,
              ...(admission.kind === 'held' ? { wait_ms: admission.wait_ms } : {}),
            });
            const started: number = Date.now();
            // The leg deadline arms only on a held run whose caller passed a
            // bound: the monotonic timer starts with the leg, marks the leg
            // stopped and stops the leg's own scope. The stop promise is
            // awaited in the flow below, so a failed stop rejects checkedRun.
            let stoppedScan: { names: string[]; inflight: string[] } | undefined;
            let deadlineLine: string | undefined;
            let stopPromise: Promise<void> | undefined;
            // The payload scope's leftovers, sampled the moment the command's
            // exit is observed and before the capture reads: the held path
            // supplies the read, the nested path never does (it owns no
            // scope) and a stop-run's cancel mark suppresses the sample so no
            // line is printed for a stopping the operator already asked for.
            let leftover: { populated: boolean; pids: { pid: number; name: string }[] } | undefined;
            const spawnHeld = async (held: Extract<Admission, { kind: 'held' }>): Promise<Result> => {
              // With run_root set, a held run's TMPDIR is a claimed RAM folder the run
              // removes once its units are empty, else reclaim-runs; the run root and
              // its record stay on disk.
              const runParent: string | undefined = ensureRunRoot();
              if (runParent !== undefined) recordRunRoot(runParent);
              await startRunGuard(slice, run, process.pid);
              let tmp: string | undefined;
              try {
                if (await runCancelled(held.record_path, repo.name))
                  throw new Error(`run ${run} cancelled by akrogon stop`);
                tmp = runParent === undefined ? undefined : claimRunFolder(runParent, held.claim);
                let timer: ReturnType<typeof setTimeout> | undefined;
                const spawned: Promise<Result> = spawnLogged(
                  [
                    'flock',
                    '-s',
                    lockPath,
                    ...runUnitArgv(slice, run, argv, env.DBUS_SESSION_BUS_ADDRESS, env.XDG_RUNTIME_DIR),
                  ],
                  cwd,
                  {
                    ...env,
                    ...(tmp === undefined ? {} : scratchEnv(tmp)),
                    DBUS_SESSION_BUS_ADDRESS: sessionBusAddress(),
                    XDG_RUNTIME_DIR: runtimeDir(),
                  },
                  { out: captureOut, outFd: capFd, err: captureErr },
                  stdinInput,
                  async (): Promise<void> => {
                    if (await runCancelled(held.record_path, repo.name)) return;
                    const populated: boolean = unitPopulated(slice, runUnit);
                    leftover = { populated, pids: populated ? unitProcs(slice, runUnit) : [] };
                  },
                );
                // The deferred is armed with the leg and raced against the spawn: a stop
                // that fails while the command still runs rejects checkedRun at once
                // instead of hanging the pass behind the very command it could not stop
                // or surfacing as an unhandled rejection (C10).
                let settleStop: ((outcome: { result?: void; error?: unknown }) => void) | undefined;
                const stopped: Promise<{ result?: void; error?: unknown }> | undefined =
                  legDeadline === undefined
                    ? undefined
                    : new Promise((resolvePromise) => {
                        settleStop = resolvePromise;
                      });
                if (legDeadline !== undefined)
                  timer = setTimeout(() => {
                    stopPromise = (async () => {
                      const stop: { line: string; scan: { names: string[]; inflight: string[] } } = await stopLeg(
                        slice,
                        runUnit,
                        name,
                        legDeadline,
                        captureOut,
                        captureErr,
                      );
                      deadlineLine = stop.line;
                      stoppedScan = stop.scan;
                    })();
                    stopPromise.then(
                      () => settleStop!({ result: undefined }),
                      (error: unknown) => settleStop!({ error }),
                    );
                  }, legDeadline.ms);
                spawned.catch(() => {});
                try {
                  const first: Result | { result?: void; error?: unknown } =
                    stopped === undefined ? await spawned : await Promise.race([spawned, stopped]);
                  if (!('code' in first)) {
                    if (first.error !== undefined) throw first.error;
                    // The stop landed before the command ended: finish the leg's own flow.
                    const [result] = await Promise.all([spawned, stopPromise]);
                    return result;
                  }
                  clearTimeout(timer);
                  if (stopPromise === undefined) return first;
                  const [result] = await Promise.all([spawned, stopPromise]);
                  return result;
                } finally {
                  clearTimeout(timer);
                }
              } finally {
                // The record stays until the scope is gone, so work left draining in it
                // keeps holding what the run held.
                await held.end();
                if (tmp !== undefined) await releaseRunFolder(tmp, held.claim);
              }
            };
            const result: Result =
              admission.kind === 'nested'
                ? await spawnLogged(
                    ['flock', '-s', lockPath, ...argv],
                    cwd,
                    env,
                    { out: captureOut, outFd: capFd, err: captureErr },
                    stdinInput,
                  )
                : await spawnHeld(admission);
            const refusedReason: string | undefined = await ownerRefusal(target, repo, true);
            if (refusedReason !== undefined) {
              // The holder may have moved mid-run: drop the stale captures under
              // every owner dir their member resolves to, or at the written path.
              for (const captured of [captureOut, captureErr]) {
                const hit: LogTarget | null = await locate(captured, repo.root, repo);
                const targets: string[] =
                  hit === null ? [captured] : hit.ownerDirs.map((dir) => resolve(dir, hit.member));
                for (const path of targets) rmSync(path, { force: true });
              }
              echo = result;
              refusePublish(refusedReason, result);
            }
            const kept: string = resolve(target, `check-${encodeURIComponent(name)}-${Date.now()}-${process.pid}.log`);
            // A stopped leg's exit is forced non-zero before check_end is written:
            // a command that returned 0 as the stop landed never enters the green
            // history that sets the bound. The akrogon line sits in the kept log
            // only; the scan input already read the raw capture bytes.
            const stopped: boolean = stopPromise !== undefined;
            const code: number = stopped ? 124 : result.code;
            const bytes: string =
              result.stdout + result.stderr + (deadlineLine === undefined ? '' : `${deadlineLine}\n`);
            // The publish precedes the echoes: kept file, check_end row and
            // capture unlinks all stand even when the echo pipe's reader is
            // gone (the seat's t- kill closes it mid-run).
            writeFileSync(kept, bytes);
            // The command's own run time without admission wait, measured from spawn.
            const durationMs: number = Date.now() - started;
            appendTiming(repo, {
              kind: 'check_end',
              ...check,
              exit: code,
              duration_ms: durationMs,
              log: kept,
            });
            unlinkSync(captureOut);
            unlinkSync(captureErr);
            echo = result;
            return {
              code,
              log: kept,
              output: result.stdout + result.stderr,
              stderr_final_nl: result.stderr.endsWith('\n'),
              duration_ms: durationMs,
              ...(stopped && stoppedScan !== undefined && legDeadline !== undefined
                ? { deadline: { ms: legDeadline.ms, names: stoppedScan.names, inflight: stoppedScan.inflight } }
                : {}),
              ...(leftover === undefined ? {} : { leftover }),
            };
          } finally {
            closeSync(capFd);
            rmSync(pending, { force: true });
          }
        } finally {
          await holder.release();
        }
      },
    );
  } finally {
    if (!refused) rmSync(runRoot, { recursive: true, force: true });
    // Echo only after the owner lock and capture descriptors have been released.
    if (echo !== undefined) {
      await writeSwallowingEpipe(1, echo.stdout);
      await writeSwallowingEpipe(2, echo.stderr);
    }
  }
}
