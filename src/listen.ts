// `akrogon listen` (plan D15): follows every live hc session's labelled terminals and runs engine
// passes as `akrogon` child processes, one at a time. A new or restarted session's socket is seen
// through fs.watch on the socket directories, never by polling. A failed or overdue pass, a failed
// session stream and a failed scan are logged and retried once after RETRY_MS (a resume pass and a
// scan), so no failure leaves a leaf with nothing to wake it; only a broken directory watch or a pass
// that cannot be spawned ends the listener, which systemd restarts.
import { dirname, resolve } from 'node:path';
import { lstatSync, mkdirSync, realpathSync, watch, type FSWatcher } from 'node:fs';
import { z } from 'zod';
import { follow, listening, sessions, type HcLine } from './hc';

type Pass = 'pull --all' | 'next --resume' | 'next --wake';

const msSchema = z.coerce.number().int().positive().optional();
const RETRY_MS: number = msSchema.parse(process.env.AKROGON_LISTEN_RETRY_MS) ?? 60_000;
// A pass can self-update (build and install a release) or pull every repo; past this it is hung.
const PASS_DEADLINE_MS: number = msSchema.parse(process.env.AKROGON_PASS_DEADLINE_MS) ?? 20 * 60_000;
// hc sends a subscription's snapshot first; one that sends none by then is stopped and retried, so a
// silent session cannot hold startup or the scans behind it.
const SNAPSHOT_MS: number = msSchema.parse(process.env.AKROGON_SNAPSHOT_MS) ?? 30_000;
// How often the run-folder sweep (`akrogon reclaim-runs`) starts, counted from the end of the last one.
const RECLAIM_MS: number = msSchema.parse(process.env.AKROGON_RECLAIM_MS) ?? 60_000;
// How often a socket an event named, still refusing, is probed until it accepts or SNAPSHOT_MS passes.
const PROBE_MS: number = 50;

const statusSchema = z.object({ status: z.object({ state: z.string() }).nullable() });

export async function listenCommand(): Promise<void> {
  const runtime: string | undefined = process.env.XDG_RUNTIME_DIR;
  if (runtime === undefined || runtime.trim() === '')
    throw new Error('XDG_RUNTIME_DIR is not set: cannot find hc sessions');
  const socketDir: string = resolve(runtime, 'herdr-core');
  let fail: (error: unknown) => void = () => {};
  const fatal: Promise<never> = new Promise<never>((_, reject) => (fail = reject));

  // Single flight: a pass already queued is not queued twice, so any number of wakes during a pass
  // give one following pass.
  const queue: Pass[] = ['pull --all', 'next --resume'];
  let running: boolean = true;
  const runPasses = async (): Promise<void> => {
    running = true;
    for (let pass: Pass | undefined = queue.shift(); pass !== undefined; pass = queue.shift()) {
      const argv: string[] = ['akrogon', ...pass.split(' ')];
      // Its own process group, so an overdue pass is killed with every command it started: none of them
      // may keep running past the locks the pass held.
      const child = Bun.spawn(argv, {
        env: process.env,
        stdin: 'ignore',
        stdout: 'inherit',
        stderr: 'inherit',
        detached: true,
      });
      const overdue = setTimeout(() => process.kill(-child.pid, 'SIGKILL'), PASS_DEADLINE_MS);
      const code: number = await child.exited;
      clearTimeout(overdue);
      if (code !== 0) retry(pass, { listen: 'pass failed', command: argv.join(' '), code, signal: child.signalCode });
    }
    running = false;
  };
  const enqueue = (pass: Pass): void => {
    if (!queue.includes(pass)) queue.push(pass);
    if (!running) runPasses().catch(fail);
  };

  // One pending retry at a time: any number of failures before it fires give one scan and each failed
  // pass once (a failed stream or scan retries with a resume pass).
  const retries: Set<Pass> = new Set();
  const retry = (pass: Pass, failure: Record<string, string | number | null>): void => {
    console.error(JSON.stringify({ ...failure, retry_ms: RETRY_MS }));
    if (retries.size === 0)
      setTimeout(() => {
        const due: Pass[] = [...retries];
        retries.clear();
        void scan();
        for (const again of due) enqueue(again);
      }, RETRY_MS);
    retries.add(pass);
  };

  const subscribed: Set<string> = new Set();
  const watched: Set<string> = new Set();

  const subscribe = (session: string): Promise<void> => {
    let snapshot: () => void = () => {};
    const ready: Promise<void> = new Promise<void>((done) => (snapshot = done));
    const onLine = (line: HcLine): void => {
      if ('terminals' in line) {
        clearTimeout(overdue);
        snapshot();
        // Every (re)subscription catches up: a seat may have ended its turn while nothing listened.
        enqueue('next --resume');
        return;
      }
      if (!('terminal' in line.params)) return;
      const { type, data } = line.params;
      const blocked: boolean = type === 'status' && statusSchema.parse(data).status?.state === 'blocked';
      if (type === 'turn' || blocked || type === 'finished' || type === 'lost') enqueue('next --wake');
    };
    // Watched first: a socket gone since the scan throws here, before anything is started or marked.
    watchSocket(session);
    const stream = follow(session, ['--label', 'akrogon=1'], onLine);
    let late: boolean = false;
    const overdue = setTimeout(() => {
      late = true;
      stream.stop();
    }, SNAPSHOT_MS);
    subscribed.add(session);
    // A session that ended is rescanned at once (a restarted core resubscribes); a failed stream, or
    // one stopped for a missing snapshot, waits for the retry, so it cannot spin.
    stream.ended.then(
      () => {
        clearTimeout(overdue);
        subscribed.delete(session);
        snapshot();
        if (late) retry('next --resume', { listen: 'no first snapshot', session, snapshot_ms: SNAPSHOT_MS });
        else void scan();
      },
      (error: unknown) => {
        clearTimeout(overdue);
        subscribed.delete(session);
        snapshot();
        retry('next --resume', { listen: 'session stream failed', session, error: String(error) });
      },
    );
    return ready;
  };

  // A socket linked from elsewhere (a symlink) is replaced in its real directory, so that directory is
  // watched too. An event names the file it changed, so the scan it wakes knows which socket was created.
  const watchDir = (dir: string): void => {
    if (watched.has(dir)) return;
    const watcher: FSWatcher = watch(
      dir,
      (_event, file: string | null) => void scan(/^([^.]+)\.sock$/.exec(file ?? '')?.[1]),
    );
    watcher.on('error', fail);
    watched.add(dir);
  };
  const watchSocket = (session: string): void => {
    const socket: string = resolve(socketDir, `${session}.sock`);
    if (lstatSync(socket).isSymbolicLink()) watchDir(dirname(realpathSync(socket)));
  };

  // hc creates a socket's file at bind, before it listens, and nothing in the folder changes at listen,
  // so the scan a creation woke can find that socket refusing. Such a socket is probed, never followed:
  // following runs an hc client, which starts a core on a stopped socket. Once it accepts, a scan
  // follows it; one that never accepts (a stale socket whose mode changed) stays unfollowed.
  const awaiting: Set<string> = new Set();
  const awaitListen = async (session: string): Promise<void> => {
    if (awaiting.has(session)) return;
    awaiting.add(session);
    const socket: string = resolve(socketDir, `${session}.sock`);
    const deadline: number = Date.now() + SNAPSHOT_MS;
    try {
      let accepted: boolean = await listening(socket);
      while (!accepted && Date.now() < deadline) {
        await Bun.sleep(PROBE_MS);
        accepted = await listening(socket);
      }
      if (accepted) await scan();
    } finally {
      awaiting.delete(session);
    }
  };

  // Scans run one after another, so a session is never subscribed twice; each resolves once the
  // snapshots of the sessions it subscribed arrived.
  let scans: Promise<void> = Promise.resolve();
  const scan = (named?: string): Promise<void> => {
    const scanned: Promise<void> = scans.then(async (): Promise<void> => {
      const found: { live: string[]; stopped: string[] } = await sessions();
      if (named !== undefined && found.stopped.includes(named))
        void awaitListen(named).catch((error: unknown) =>
          retry('next --resume', { listen: 'socket probe failed', session: named, error: String(error) }),
        );
      const fresh: string[] = found.live.filter((session: string) => !subscribed.has(session));
      await Promise.all(fresh.map((session: string) => subscribe(session)));
    });
    scans = scanned.catch((error: unknown) => retry('next --resume', { listen: 'scan failed', error: String(error) }));
    return scans;
  };

  // hc creates this folder with its first core; made here, a listener started first watches it at once.
  mkdirSync(socketDir, { recursive: true, mode: 0o700 });
  watchDir(socketDir);
  await Promise.race([scan(), fatal]);
  runPasses().catch(fail);
  // The run-folder sweep runs beside the pass queue as its own child, one at a time, so a dead
  // run's RAM folder goes within an interval even with no hc event (#195). A failed sweep is logged
  // and tried again; only a child that cannot be spawned ends the listener.
  const reclaim = async (): Promise<void> => {
    const child = Bun.spawn([process.execPath, resolve(import.meta.dir, 'akrogon.ts'), 'reclaim-runs'], {
      env: process.env,
      stdin: 'ignore',
      stdout: 'inherit',
      stderr: 'inherit',
    });
    const code: number = await child.exited;
    if (code !== 0) console.error(JSON.stringify({ listen: 'reclaim failed', code, signal: child.signalCode }));
    setTimeout(() => void reclaim().catch(fail), RECLAIM_MS);
  };
  setTimeout(() => void reclaim().catch(fail), RECLAIM_MS);
  await fatal;
}
