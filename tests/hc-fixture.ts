// Real throwaway hc core per test file (forks/tests.md Q1): a unique HC_SESSION, scratch state,
// the stand-in agent on the core's PATH under the fixture harness names, the strict fake herdr-app
// and a recording hc shim on akrogon's PATH. akrogon gets a scratch XDG_RUNTIME_DIR whose herdr-core/
// holds only this file's sockets (plan N1), so discovery never sees other sessions. The core gets its
// own scratch runtime under it, so the operator's listener never sees test cores, and with no systemd
// link there hc starts no units for a test core; `systemd-run` on the core's PATH reaches the user
// manager for seat scopes.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { z } from 'zod';
import { spawnCaptured, type SpawnResult } from '../src/shell';
import { hcReader } from '../src/hc';
import { fixture, procRoot, WAIT_MS, type Fixture, type SystemctlFixture } from './helpers';
import { afterAll } from 'bun:test';
import './isolation';

const uid: number = process.getuid!();
const realRuntime: string = `/run/user/${uid}`;
// The `systemd-run` every test core needs on its PATH, kept by a test that replaces the core's PATH.
export const coreBin: string = resolve(import.meta.dir, 'core-bin');
const realHc: string | null = Bun.which('hc');
let serial: number = 0;

// A core detaches from the test process, so no process teardown reaches it: every file that starts
// cores calls this at its top level, so the cores it started are stopped after its tests, and cores left
// by a worker that died are stopped here. A worker runs its files one after another and keeps its own
// set, so a file's cleanup stops only that file's cores.
const started: Set<HcCore> = new Set();
export function stopCoresAfterFile(): void {
  afterAll(async () => {
    for (const core of [...started]) await core.stop();
  });
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM';
  }
}

// `root` is the runtime root to sweep; the sweep regressions pass a private one.
export async function sweepAbandoned(ms: number = WAIT_MS, root: string = realRuntime): Promise<void> {
  for (const name of readdirSync(root)) {
    const owner: RegExpExecArray | null = /^akt([0-9a-z]+)-\d+$/.exec(name);
    if (owner === null || alive(parseInt(owner[1], 36)) || realHc === null) continue;
    const runtime: string = resolve(root, name);
    await stopDaemon(name, ms);
    await stopLedgerSlices(name, resolve(runtime, 'core'));
    rmSync(runtime, { recursive: true, force: true });
  }
}

// A /proc/<pid> read fails this way once the pid has gone or hides it (a non-dumpable process,
// never an hc daemon).
function hidden(error: unknown): boolean {
  const code: string | undefined = (error as NodeJS.ErrnoException).code;
  return code === 'ENOENT' || code === 'ESRCH' || code === 'EACCES';
}

// A /proc file of a pid, or null once it is hidden.
export function procFile(pid: number, name: string): string | null {
  try {
    return readFileSync(resolve('/proc', String(pid), name), 'utf8');
  } catch (error) {
    if (hidden(error)) return null;
    throw error;
  }
}

// The same read without blocking: a scan reads every pid's cmdline while other tests run.
async function readProcFile(pid: number, name: string): Promise<string | null> {
  try {
    return await readFile(resolve('/proc', String(pid), name), 'utf8');
  } catch (error) {
    if (hidden(error)) return null;
    throw error;
  }
}

// The /proc/<pid>/stat fields after the command name (state first), or null once the pid is hidden.
function statFields(pid: number, name: string = 'stat'): string[] | null {
  const line: string | null = procFile(pid, name);
  return line === null ? null : line.slice(line.lastIndexOf(')') + 2).split(' ');
}

// The thread ids of a pid, empty once it is hidden.
function tasks(pid: number): string[] {
  try {
    return readdirSync(resolve('/proc', String(pid), 'task'));
  } catch (error) {
    if (hidden(error)) return [];
    throw error;
  }
}

// Whether a thread of the pid still runs. The leader reads 'Z' as soon as it exits, while its other
// threads may still be exiting and holding the process's sockets and files; a thread drops them before
// it reads 'Z' or 'X' or leaves /proc/<pid>/task.
export function threadsRunning(pid: number): boolean {
  return tasks(pid).some((tid: string): boolean => {
    const state: string | undefined = statFields(pid, `task/${tid}/stat`)?.[0];
    return state !== undefined && state !== 'Z' && state !== 'X';
  });
}

// A process file of the pid as its leader read it, else as the first of its threads reads it: a zombie
// leader's cmdline reads empty and its environ is hidden while its other threads still run, and a thread
// that exits meanwhile reads empty or hidden too.
function processFile(pid: number, name: string, leader: string | null): string | null {
  return leader !== null && leader !== ''
    ? leader
    : (tasks(pid)
        .map((tid: string): string | null => procFile(pid, `task/${tid}/${name}`))
        .find((read: string | null): boolean => read !== null && read !== '') ?? leader);
}

type Daemon = { pid: number; start: string; runtime: string };

// A daemon has exited once its pid holds a later process or none of its threads runs.
function daemonRunning(d: Daemon): boolean {
  return statFields(d.pid)?.[19] === d.start && threadsRunning(d.pid);
}

// The running hc daemons of a session, read from /proc: a daemon runs `<binary> serve` with the
// HC_SESSION of its `hc server start`, so one is found however far its start got before the worker
// died, whatever its binary is named.
async function daemons(session: string): Promise<Daemon[]> {
  const pids: number[] = readdirSync('/proc')
    .filter((entry: string) => /^\d+$/.test(entry))
    .map(Number);
  const argvs: (string | null)[] = await Promise.all(
    pids.map(async (pid: number) => processFile(pid, 'cmdline', await readProcFile(pid, 'cmdline'))),
  );
  return pids
    .filter((_pid: number, i: number) => (argvs[i] ?? '').split('\0')[1] === 'serve')
    .flatMap((pid: number): Daemon[] => {
      // Another user's environ is unreadable, so only this user's daemons match. `hc server start`
      // gives the daemon HC_RUNTIME=1, which no terminal program carries.
      const environ: string[] = (processFile(pid, 'environ', procFile(pid, 'environ')) ?? '').split('\0');
      const start: string | undefined = statFields(pid)?.[19];
      if (!environ.includes(`HC_SESSION=${session}`) || !environ.includes('HC_RUNTIME=1') || start === undefined)
        return [];
      const recorded: string | undefined = environ.find((entry: string) => entry.startsWith('XDG_RUNTIME_DIR='));
      const runtime: string | undefined = recorded?.slice('XDG_RUNTIME_DIR='.length);
      if (runtime === undefined || runtime === '')
        throw new Error(`hc daemon has no XDG_RUNTIME_DIR in its environment: ${JSON.stringify({ session, pid })}`);
      return [{ pid, start, runtime }];
    });
}

// `hc server stop` exits 0 with `stopped:false` when it reaches no daemon (a moved socket, a dead
// path), so a session counts as stopped only once its daemons have exited. One deadline covers the
// stop command and the wait; the caller keeps its runtime when it passes.
async function stopDaemon(session: string, ms: number): Promise<void> {
  const deadline: number = Date.now() + ms;
  const running: Daemon[] = await daemons(session);
  if (running.length === 0) return;
  const folders: string[] = [...new Set(running.map((d: Daemon): string => d.runtime))];
  const downs: SpawnResult[] = await Promise.all(
    folders.map(async (folder: string): Promise<SpawnResult> =>
      spawnCaptured([z.string().parse(realHc), 'server', 'stop'], {
        env: cleanEnv(session, folder, {}, z.string().parse(process.env.PATH)),
        timeout: Math.max(1, deadline - Date.now()),
        // A suspended client never acts on SIGTERM.
        killSignal: 'SIGKILL',
      }),
    ),
  );
  const stops: object[] = folders.map((folder: string, i: number): object => ({ folder, ...downs[i] }));
  while (running.some(daemonRunning)) {
    if (Date.now() > deadline)
      throw new Error(`hc daemon still running after server stop: ${JSON.stringify({ session, running, ms, stops })}`);
    await Bun.sleep(50);
  }
}

// Ending a seat empties its leaf slice but leaves the slice active in the user manager; left behind, tens
// of thousands of empty slices made every `systemd-run --scope` take seconds, past the start-proof window.
// The core-bin systemd-run appends each slice a seat of the core entered to `<core runtime>/slices`.
async function stopLedgerSlices(session: string, coreRuntime: string): Promise<void> {
  const ledger: string = resolve(coreRuntime, 'slices');
  if (!existsSync(ledger)) return;
  const slices: string[] = [...new Set(readFileSync(ledger, 'utf8').split('\n').filter(Boolean))];
  const stopped: SpawnResult = await spawnCaptured(['systemctl', '--user', 'stop', ...slices], {
    env: cleanEnv(session, realRuntime, {}, z.string().parse(process.env.PATH)),
  });
  if (stopped.code !== 0) throw new Error(`leaf slice stop failed: ${JSON.stringify({ ledger, slices, ...stopped })}`);
}

export type Terminal = {
  address: string;
  name: string | null;
  state: string;
  turn: number;
  pid: number | null;
  parent: string | null;
  cwd: string;
  labels: Record<string, string>;
  status: { state: string; kind?: string | null; msg?: string } | null;
};

const terminalSchema = z
  .object({
    address: z.string(),
    name: z.string().nullable().optional(),
    state: z.string(),
    turn: z.number().int().default(0),
    pid: z.number().int().nullable().optional(),
    parent: z.string().nullable().optional(),
    cwd: z.string(),
    labels: z.record(z.string(), z.string()),
    status: z
      .object({ state: z.string(), kind: z.string().nullable().optional(), msg: z.string().optional() })
      .nullable()
      .optional(),
  })
  .transform((t): Terminal => ({
    address: t.address,
    name: t.name ?? null,
    state: t.state,
    turn: t.turn,
    pid: t.pid ?? null,
    parent: t.parent ?? null,
    cwd: t.cwd,
    labels: t.labels,
    status: t.status ?? null,
  }));

export type HcCore = {
  session: string;
  socket: string;
  standin: string;
  runtime: string;
  appPlan: string;
  appHome: string;
  shimLog: string;
  env: NodeJS.ProcessEnv;
  hc: (args: string[]) => Promise<SpawnResult>;
  rpc: (method: string, params: object) => Promise<unknown>;
  terminals: (labels?: Record<string, string>, all?: boolean) => Promise<Terminal[]>;
  get: (address: string) => Promise<Terminal>;
  tasks: (address: string) => string[];
  waitFor: (address: string, until: (t: Terminal) => boolean, ms?: number) => Promise<Terminal>;
  // Resolves once every waitFor reader of this core has ended, including a read still running after its wait settled.
  reading: () => Promise<void>;
  appCalls: () => { argv: string[]; home: string | null; planned: boolean }[];
  setWindow: (window: 'open' | 'closed', rename?: 'ok' | 'fail') => void;
  link: (other: HcCore) => void;
  discard: () => void;
  stop: (ms?: number) => Promise<void>;
};

// The herdr-app document shape recorded by the window tier (P7, P11): one space named after the repo.
export function recordedDoc(spaceId: string, name: string, folder: string): object {
  const recorded = z
    .object({ spaces: z.array(z.object({ id: z.string(), name: z.string(), folder: z.string() }).passthrough()) })
    .parse(JSON.parse(readFileSync(resolve(import.meta.dir, 'fixtures/herdr-app-doc.json'), 'utf8')));
  return {
    ...recorded,
    spaces: recorded.spaces.map((space) => (space.id === 'SPACE' ? { ...space, id: spaceId, name, folder } : space)),
  };
}

export function setPrefixes(f: Fixture, prefixes: Record<string, string> | undefined): void {
  const path: string = resolve(f.home, 'config.yaml');
  const global = z.record(z.string(), z.unknown()).parse(Bun.YAML.parse(readFileSync(path, 'utf8')));
  const { prefixes: _old, ...rest } = global;
  writeFileSync(path, Bun.YAML.stringify(prefixes === undefined ? rest : { ...rest, prefixes }));
}

// Points a slot at a harness and stand-in mode (the --model value), adding the stand-in template the
// start verb keys on (every harness name in standinBin maps to the stand-in).
export function setSeat(f: Fixture, slot: 'a' | 'b', harness: string, model: string): void {
  const path: string = resolve(f.home, 'config.yaml');
  const global = z
    .object({ slots: z.record(z.string(), z.unknown()), harnesses: z.record(z.string(), z.string()) })
    .passthrough()
    .parse(Bun.YAML.parse(readFileSync(path, 'utf8')));
  writeFileSync(
    path,
    Bun.YAML.stringify({
      ...global,
      slots: { ...global.slots, [slot]: { harness, model, effort: 'low' } },
      harnesses: { ...global.harnesses, [harness]: `${harness} --model {model} --effort {effort}` },
    }),
  );
}

function cleanEnv(
  session: string,
  runtime: string,
  extra: Record<string, string>,
  path: string,
): Record<string, string> {
  return {
    HOME: z.string().parse(process.env.HOME),
    PATH: path,
    LANG: 'C.UTF-8',
    TERM: 'xterm-256color',
    XDG_RUNTIME_DIR: runtime,
    DBUS_SESSION_BUS_ADDRESS: `unix:path=${realRuntime}/bus`,
    HC_SESSION: session,
    ...extra,
  };
}

// The start-proof window of a test whose seat never proves its start; every other test waits the product's.
export const shortStartProof: NodeJS.ProcessEnv = { AKROGON_START_PROOF_MS: '3000' };

export async function hcCore(
  f: Fixture,
  opts: { coreEnv?: Record<string, string>; window?: 'open' | 'closed'; doc?: boolean; repo?: string } = {},
): Promise<HcCore> {
  if (realHc === null) throw new Error('hc (herdr-core 0.1.18) is required on PATH for the real-core tests');
  if (serial === 0) await sweepAbandoned();
  serial += 1;
  const session: string = `akt${process.pid.toString(36)}-${serial}`;
  const state: string = resolve(f.home, `hc-state-${serial}`);
  const standin: string = resolve(f.home, `standin-${serial}`);
  const standinBin: string = resolve(f.home, `standin-bin-${serial}`);
  // Under the real runtime dir, not TMPDIR: hc refuses a socket path its own limit finds too long, and
  // run-check's longer TMPDIR pushed the socket path past it (115 bytes reported).
  const runtime: string = resolve(realRuntime, session);
  const coreRuntime: string = resolve(runtime, 'core');
  const socket: string = resolve(coreRuntime, 'herdr-core', `${session}.sock`);
  if (Buffer.byteLength(socket) >= 107) throw new Error(`fixture socket path too long (${socket.length}): ${socket}`);
  const dirs: string[] = [
    state,
    standin,
    standinBin,
    resolve(runtime, 'herdr-core'),
    resolve(coreRuntime, 'herdr-core'),
  ];
  for (const dir of dirs) mkdirSync(dir, { recursive: true });
  for (const name of ['fake', 'agy', 'claude'])
    symlinkSync(resolve(import.meta.dir, 'stand-in.sh'), resolve(standinBin, name));
  symlinkSync(resolve(realRuntime, 'bus'), resolve(runtime, 'bus'));
  symlinkSync(resolve(realRuntime, 'systemd'), resolve(runtime, 'systemd'));
  symlinkSync(resolve(realRuntime, 'bus'), resolve(coreRuntime, 'bus'));
  const corePath: string = `${standinBin}:${coreBin}:${dirname(process.execPath)}:${z.string().parse(process.env.PATH)}`;
  const start: SpawnResult = await spawnCaptured([realHc, 'server', 'start'], {
    cwd: f.home,
    env: cleanEnv(session, coreRuntime, { XDG_STATE_HOME: state, STANDIN_DIR: standin, ...opts.coreEnv }, corePath),
  });
  if (start.code !== 0) throw new Error(`hc server start failed: ${JSON.stringify(start)}`);
  symlinkSync(socket, resolve(runtime, 'herdr-core', `${session}.sock`));
  // Tests drop their own stubs in <home>/bin; akrogon's sweeps read the proc root.
  for (const dir of [resolve(f.home, 'bin'), procRoot(f)]) mkdirSync(dir, { recursive: true });
  const hcBin: string = resolve(f.home, `hc-bin-${serial}`);
  mkdirSync(hcBin);
  symlinkSync(resolve(import.meta.dir, 'hc-shim.sh'), resolve(hcBin, 'hc'));
  symlinkSync(resolve(import.meta.dir, 'fake-herdr-app.ts'), resolve(hcBin, 'herdr-app'));
  const appPlan: string = resolve(f.home, `herdr-app-${serial}.json`);
  writeFileSync(appPlan, JSON.stringify({ window: opts.window ?? 'closed', rename: 'ok', calls: [] }));
  const appHome: string = resolve(f.home, '.config/herdr-app-sessions', session);
  mkdirSync(appHome, { recursive: true });
  const shimLog: string = resolve(f.home, `hc-calls-${serial}.log`);
  writeFileSync(shimLog, '');
  const env: NodeJS.ProcessEnv = {
    PATH: `${hcBin}:${resolve(f.home, 'bin')}:${process.env.PATH}`,
    XDG_RUNTIME_DIR: runtime,
    DBUS_SESSION_BUS_ADDRESS: `unix:path=${realRuntime}/bus`,
    HC_SESSION: '',
    HC_TERMINAL_ID: '',
    HC_TERMINAL_SOCKET: '',
    HC_SCOPE: '',
    HERDR_APP_HOME: '',
    FAKE_HERDR_APP: appPlan,
    HC_SHIM_LOG: shimLog,
    HC_SHIM_REAL: realHc,
  };
  const hc = (args: string[]): Promise<SpawnResult> =>
    spawnCaptured([realHc, ...args], {
      cwd: f.home,
      env: cleanEnv(session, coreRuntime, { XDG_STATE_HOME: state }, corePath),
    });
  const rpc = async (method: string, params: object): Promise<unknown> => {
    const reply: SpawnResult = await spawnCaptured([realHc, 'connect'], {
      cwd: f.home,
      env: cleanEnv(session, coreRuntime, { XDG_STATE_HOME: state }, corePath),
      stdin: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) + '\n',
    });
    const parsed = z
      .object({ result: z.unknown().optional(), error: z.unknown().optional() })
      .parse(JSON.parse(reply.stdout));
    if (parsed.error !== undefined) throw new Error(`${method} failed: ${JSON.stringify(parsed.error)}`);
    return parsed.result;
  };
  const terminals = async (labels: Record<string, string> = {}, all: boolean = true): Promise<Terminal[]> =>
    z.object({ terminals: z.array(terminalSchema) }).parse(await rpc('terminal.list', { all, labels })).terminals;
  const get = async (address: string): Promise<Terminal> => {
    const reply: SpawnResult = await hc(['get', '--json', address]);
    if (reply.code !== 0) throw new Error(`hc get ${address} failed: ${reply.stderr}`);
    return terminalSchema.parse(JSON.parse(reply.stdout));
  };
  const readers: Promise<void>[] = [];
  // Follows hc events for one terminal (snapshot first), never a timed re-read; the timer only bounds it.
  const waitFor = (address: string, until: (t: Terminal) => boolean, ms: number = WAIT_MS): Promise<Terminal> =>
    new Promise<Terminal>((done, fail) => {
      const child = Bun.spawn([realHc, 'events', '--json', '--terminal', address], {
        cwd: f.home,
        env: cleanEnv(session, coreRuntime, { XDG_STATE_HOME: state }, corePath),
        stdout: 'pipe',
        stderr: 'ignore',
      });
      let current: Terminal | null = null;
      let settled: boolean = false;
      const timer = setTimeout(() => {
        settled = true;
        child.kill();
        fail(new Error(`terminal ${address} did not reach the expected state in ${ms} ms: ${JSON.stringify(current)}`));
      }, ms);
      const finish = (t: Terminal): void => {
        settled = true;
        clearTimeout(timer);
        child.kill();
        done(t);
      };
      // A predicate or read that throws, on the stream or on the read, rejects the wait the same way.
      const abort = (error: unknown): void => {
        settled = true;
        clearTimeout(timer);
        child.kill();
        fail(error);
      };
      const reading: Promise<void> = (async (): Promise<void> => {
        let buffer: string = '';
        const reader = hcReader(new Set(['status', 'turn']));
        for await (const chunk of child.stdout) {
          buffer += new TextDecoder().decode(chunk);
          const lines: string[] = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines.filter((l) => l.trim() !== '')) {
            const read = reader(JSON.parse(line));
            if (read === null) continue;
            const message = z.record(z.string(), z.unknown()).parse('snapshot' in read ? read.snapshot : read.event);
            // A snapshot can miss a change made while the stream started, whose events hc 0.1.22 can drop:
            // the terminal is also read when the snapshot arrives. The read is an observation of its own,
            // never merged with queued events, and the stream keeps being read while it runs.
            if (Array.isArray(message.terminals)) {
              current =
                z
                  .array(terminalSchema)
                  .parse(message.terminals)
                  .find((t: Terminal) => t.address === address) ?? null;
              if (current !== null)
                readers.push(
                  get(address)
                    .then((t: Terminal): void => {
                      if (!settled && until(t)) finish(t);
                    })
                    .catch(abort),
                );
            } else if (current !== null) {
              const params = z
                .object({ type: z.string(), data: z.record(z.string(), z.unknown()) })
                .parse(message.params);
              current = terminalSchema.parse({ ...current, ...params.data });
            }
            if (settled) return;
            if (current !== null && until(current)) return finish(current);
          }
        }
      })().catch(abort);
      readers.push(reading);
    });
  const tasks = (address: string): string[] => {
    const file: string = resolve(standin, `${address}.tasks`);
    return existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];
  };
  const appCalls = (): { argv: string[]; home: string | null; planned: boolean }[] =>
    z
      .object({
        calls: z.array(z.object({ argv: z.array(z.string()), home: z.string().nullable(), planned: z.boolean() })),
      })
      .parse(JSON.parse(readFileSync(appPlan, 'utf8'))).calls;
  const setWindow = (window: 'open' | 'closed', rename: 'ok' | 'fail' = 'ok'): void => {
    writeFileSync(appPlan, JSON.stringify({ window, rename, calls: appCalls() }));
  };
  const core: HcCore = {
    session,
    socket,
    standin,
    runtime,
    appPlan,
    appHome,
    shimLog,
    env,
    hc,
    rpc,
    terminals,
    get,
    tasks,
    waitFor,
    reading: async (): Promise<void> => {
      await Promise.all(readers);
    },
    appCalls,
    setWindow,
    link: (other: HcCore): void => symlinkSync(other.socket, resolve(runtime, 'herdr-core', `${other.session}.sock`)),
    // Removes this core's files without contacting hc (a killed core's socket would start a new one).
    discard: (): void => {
      for (const name of readdirSync(dirname(socket)))
        if (name === `${session}.sock` || name.startsWith(`${session}.holder.`))
          rmSync(resolve(dirname(socket), name), { force: true });
      rmSync(runtime, { recursive: true, force: true });
      rmSync(state, { recursive: true, force: true });
      started.delete(core);
    },
    // The core stays in `started` until its teardown completes, so a failed stop is retried after the file.
    stop: async (ms: number = WAIT_MS): Promise<void> => {
      if (!started.has(core)) return;
      await stopDaemon(session, ms);
      await stopLedgerSlices(session, coreRuntime);
      core.discard();
    },
  };
  started.add(core);
  if (opts.doc !== false) {
    const written = z.object({ version: z.number() }).parse(
      await rpc('doc.set', {
        name: 'herdr-app',
        value: recordedDoc(`sp-${session}`, opts.repo ?? f.repo, f.root),
        version: 0,
      }),
    );
    if (written.version < 1) throw new Error(`doc.set returned version ${written.version}`);
  }
  return core;
}

export type HcFixture = Omit<Fixture, 'clean'> & {
  core: HcCore;
  systemctl: SystemctlFixture;
  env: NodeJS.ProcessEnv;
  clean: () => Promise<void>;
};

// Engine tests on one fixture core: both seats run the stand-in in `mode` under the fixture prefix; clean
// stops the core, which ends every seat and so empties its leaf slice, before removing the fixture.
// akrogon's systemctl is the fake: a leaf slice is named from repo and slug only, so a real stop
// from reconcile or `stop` would end the seats of a concurrent case with the same slug. It sits in
// its own folder after the fixture's bin/, so a test's own bin/systemctl stub wins and never
// writes through to the shared fake.
export async function hcFixture(
  opts: { mode?: string; window?: 'open' | 'closed'; occupiedPrefix?: string } = {},
): Promise<HcFixture> {
  const f: Fixture = await fixture(opts.occupiedPrefix);
  setSeat(f, 'a', 'fake', opts.mode ?? 'work');
  setSeat(f, 'b', 'fake', opts.mode ?? 'work');
  const bin: string = resolve(f.home, 'bin');
  const units: string = resolve(f.home, 'systemctl-bin');
  mkdirSync(units);
  symlinkSync(resolve(import.meta.dir, 'fake-systemctl.ts'), resolve(units, 'systemctl'));
  const db: string = resolve(f.home, 'systemctl.json');
  const log: string = resolve(f.home, 'systemctl.log');
  writeFileSync(db, JSON.stringify({ units: [] }));
  const systemctl: SystemctlFixture = { db, log, env: { FAKE_SYSTEMCTL_DB: db, FAKE_SYSTEMCTL_LOG: log } };
  const core: HcCore = await hcCore(f, { window: opts.window });
  // core.env.PATH is `<hc shim>:<fixture bin>:...`.
  const path: string = z.string().parse(core.env.PATH);
  return {
    ...f,
    core,
    systemctl,
    env: { ...core.env, ...systemctl.env, PATH: path.replace(`:${bin}:`, `:${bin}:${units}:`) },
    clean: async (): Promise<void> => {
      await core.stop();
      f.clean();
    },
  };
}

// The tasks each seat terminal of a leaf received, finished terminals included, in terminal order.
export async function delivered(
  f: HcFixture,
  slug: string,
): Promise<{ seat: string; address: string; text: string }[]> {
  const seats: Terminal[] = await f.core.terminals({ 'akrogon.leaf': slug }, true);
  return seats.flatMap((t: Terminal) =>
    f.core.tasks(t.address).map((text: string) => ({ seat: t.labels['akrogon.seat'], address: t.address, text })),
  );
}

// Emulates herdr-app's adoption for fake-window tests: each labelled terminal is put into the
// document as a block of its herdr.tab under its herdr.space (P7 shape), retried on a version conflict.
export function adopt(core: HcCore): () => void {
  const child = Bun.spawn([z.string().parse(realHc), 'events', '--json', '--label', 'akrogon=1'], {
    env: cleanEnv(core.session, resolve(core.runtime, 'core'), {}, z.string().parse(process.env.PATH)),
    stdout: 'pipe',
    stderr: 'ignore',
  });
  const place = async (t: Terminal): Promise<void> => {
    const space: string | undefined = t.labels['herdr.space'];
    const tab: string | undefined = t.labels['herdr.tab'];
    if (space === undefined || tab === undefined) return;
    for (let attempt: number = 0; attempt < 5; attempt += 1) {
      const doc = z
        .object({
          version: z.number(),
          value: z.object({
            spaces: z.array(
              z.object({ id: z.string(), tabs: z.array(z.object({ id: z.string() }).passthrough()) }).passthrough(),
            ),
          }),
        })
        .parse(await core.rpc('doc.get', { name: 'herdr-app' }));
      const block = { content: { terminal: t.address }, id: `p${t.address}`, type: 'block' };
      const spaces = doc.value.spaces.map((s) => {
        if (s.id !== space) return s;
        const found = s.tabs.find((x) => x.id === tab);
        const tabs = found
          ? s.tabs.map((x) => {
              if (x.id !== tab) return x;
              const root = z
                .object({ children: z.array(z.unknown()) })
                .passthrough()
                .parse(x.root);
              return { ...x, root: { ...root, children: [...root.children, block] } };
            })
          : [...s.tabs, { id: tab, name: '', root: { children: [block], id: tab, type: 'row' } }];
        return { ...s, tabs };
      });
      try {
        await core.rpc('doc.set', { name: 'herdr-app', value: { ...doc.value, spaces }, version: doc.version });
        return;
      } catch (error) {
        if (!(error instanceof Error) || !error.message.includes('conflict')) throw error;
      }
    }
  };
  (async () => {
    let buffer: string = '';
    for await (const chunk of child.stdout) {
      buffer += new TextDecoder().decode(chunk);
      const lines: string[] = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines.filter((l) => l.trim() !== '')) {
        const message = z.record(z.string(), z.unknown()).parse(JSON.parse(line));
        const params = z.object({ type: z.string(), data: z.unknown() }).safeParse(message.params);
        if (params.success && params.data.type === 'created') await place(terminalSchema.parse(params.data.data));
      }
    }
  })();
  return () => child.kill();
}

// The notice files akrogon left in a fixture core's herdr-app home (`<app home>/akrogon-notices/`),
// read the way herdr-setup's handler reads them: only complete `<id>.json` files, any other entry
// (a leftover temporary name) fails the read. Deleting `path` plays the handler's "shown".
export type NoticeFile = { path: string; title: string; body: string; attention: boolean };
const noticeFileSchema = z.strictObject({ title: z.string(), body: z.string(), attention: z.boolean() });
export function noticeFolder(core: HcCore): string {
  return resolve(core.appHome, 'akrogon-notices');
}
export function noticeFiles(core: HcCore): NoticeFile[] {
  const dir: string = noticeFolder(core);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .sort()
    .map((name: string): NoticeFile => {
      const path: string = resolve(dir, name);
      if (!name.endsWith('.json')) throw new Error(`not a notice file: ${path}`);
      return { path, ...noticeFileSchema.parse(JSON.parse(readFileSync(path, 'utf8'))) };
    });
}
// Makes every notice write into this core's folder fail: a plain file where the folder goes, set
// before any notice exists.
export function blockNotices(core: HcCore): () => void {
  const dir: string = noticeFolder(core);
  if (existsSync(dir)) throw new Error(`notice folder already exists: ${dir}`);
  writeFileSync(dir, '');
  return (): void => rmSync(dir, { force: true });
}
