// The one module that talks to herdr-core (`hc`) and herdr-app (plan D1). Every hc call pins
// HC_SESSION and drops the caller's terminal variables; every herdr-app call pins HERDR_APP_HOME.
// A session is probed from Bun before any hc call, because hc starts a core for a dead socket (L2).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { connect } from 'node:net';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { z } from 'zod';
import { type Repo } from './config';
import { CommandError, DISCOVERY_DEADLINE_MS, spawnCaptured, type Result, type SpawnResult } from './shell';

const statusSchema = z.object({
  state: z.string(),
  kind: z.string().nullable().default(null),
  msg: z.string().nullable().default(null),
});

const foregroundSchema = z.object({
  pid: z.number().int(),
  cwd: z.string(),
  argv: z.array(z.string()),
  name: z.string().default(''),
});

const terminalSchema = z.object({
  address: z.string(),
  name: z.string().nullable().default(null),
  state: z.enum(['live', 'finished']),
  turn: z.number().int().default(0),
  pid: z.number().int().nullable().default(null),
  parent: z.string().nullable().default(null),
  cwd: z.string(),
  labels: z.record(z.string(), z.string()),
  status: statusSchema.nullable().default(null),
  exit_code: z.number().int().nullable().default(null),
  signal: z.number().int().nullable().default(null),
  foreground: foregroundSchema.nullable().default(null),
  argv: z.array(z.string()).default([]),
  reason: z.string().nullable().default(null),
  keep: z.boolean().default(false),
});

type Terminal = z.infer<typeof terminalSchema>;

export type Seen = {
  session: string;
  address: string;
  name: string | null;
  state: 'live' | 'finished';
  turn: number;
  pid: number | null;
  parent: string | null;
  cwd: string;
  labels: Record<string, string>;
  status: { state: string; kind: string | null; msg: string | null } | null;
  exit_code?: number | null;
  signal?: number | null;
  foreground: { pid: number; cwd: string; argv: string[]; name?: string } | null;
  argv?: string[];
  reason?: string | null;
  keep?: boolean;
};

function seen(session: string, t: Terminal): Seen {
  return { session, ...t, cwd: t.foreground === null ? t.cwd : t.foreground.cwd };
}

const hcErrorSchema = z.object({ error: z.object({ kind: z.string(), message: z.string() }) });

export class HcError extends Error {
  constructor(
    readonly kind: string,
    readonly argv: string[],
    readonly result: Result,
    stdin?: string,
  ) {
    super(JSON.stringify({ kind, command: argv, stdin, ...result }));
  }
}

// hc's stderr is one JSON error line; anything else keeps its raw text and gets the exit code or
// signal (a deadline kill) as kind.
function errorKind(result: SpawnResult): string {
  try {
    const parsed = hcErrorSchema.safeParse(JSON.parse(result.stderr));
    if (parsed.success) return parsed.data.error.kind;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
  return result.signalCode === null ? `exit ${result.code}` : `signal ${result.signalCode}`;
}

function hcEnv(session: string): NodeJS.ProcessEnv {
  const { HC_TERMINAL_SOCKET: _socket, HC_TERMINAL_ID: _id, HC_SCOPE: _scope, ...rest } = process.env;
  return { ...rest, HC_SESSION: session };
}

// Every finite hc call ends by this deadline at the latest, so a wedged core fails a pass (which the
// listener retries) instead of hanging it and every pass queued behind it.
const HC_DEADLINE_MS: number = 60_000;

export async function hc(
  session: string,
  args: string[],
  opts: { stdin?: string; deadlineMs?: number; signal?: AbortSignal; killSignal?: NodeJS.Signals } = {},
): Promise<string> {
  const argv: string[] = ['hc', ...args];
  const result: SpawnResult = await spawnCaptured(argv, {
    env: hcEnv(session),
    stdin: opts.stdin,
    timeout: opts.deadlineMs ?? HC_DEADLINE_MS,
    signal: opts.signal,
    killSignal: opts.killSignal,
  });
  if (result.code !== 0) throw new HcError(errorKind(result), argv, result, opts.stdin);
  return result.stdout;
}

// The error branch comes first: `result: z.unknown()` would also accept a reply without a result.
const rpcReplySchema = z.union([
  z.object({
    error: z.object({ code: z.number(), message: z.string(), data: z.object({ kind: z.string() }).optional() }),
  }),
  z.object({ result: z.unknown() }),
]);

export async function rpc<T>(session: string, method: string, params: object, schema: z.ZodType<T>): Promise<T> {
  const stdin: string = JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) + '\n';
  const stdout: string = await hc(session, ['connect'], { stdin, deadlineMs: DISCOVERY_DEADLINE_MS });
  const reply = rpcReplySchema.parse(JSON.parse(stdout));
  if ('error' in reply)
    throw new HcError(
      reply.error.data?.kind ?? `rpc ${reply.error.code}`,
      ['hc', 'connect'],
      { code: 0, stdout, stderr: '' },
      stdin,
    );
  return schema.parse(reply.result);
}

// A socket that is gone, refused or reset is a stopped core: a reset is a core closing while it is probed
// (test cores stop every few seconds). Any other error, such as a live core this process may not reach,
// is raised so discovery refuses rather than miss a session.
export const GONE_CODES: ReadonlySet<string> = new Set(['ECONNREFUSED', 'ENOENT', 'ECONNRESET']);

export function listening(socket: string): Promise<boolean> {
  return new Promise<boolean>((done, fail) => {
    const probe = connect(socket);
    probe.once('connect', () => {
      probe.destroy();
      done(true);
    });
    probe.once('error', (error: NodeJS.ErrnoException) =>
      error.code !== undefined && GONE_CODES.has(error.code) ? done(false) : fail(error),
    );
  });
}

export async function sessions(): Promise<{ live: string[]; stopped: string[] }> {
  const runtime: string | undefined = process.env.XDG_RUNTIME_DIR;
  if (runtime === undefined || runtime.trim() === '')
    throw new Error('XDG_RUNTIME_DIR is not set: cannot find hc sessions');
  const dir: string = resolve(runtime, 'herdr-core');
  const names: string[] = readdirSync(dir)
    .map((entry: string) => /^([^.]+)\.sock$/.exec(entry)?.[1])
    .filter((name: string | undefined): name is string => name !== undefined)
    .sort();
  const probed: { name: string; live: boolean }[] = await Promise.all(
    names.map(async (name: string) => ({ name, live: await listening(resolve(dir, `${name}.sock`)) })),
  );
  return {
    live: probed.filter((p) => p.live).map((p) => p.name),
    stopped: probed.filter((p) => !p.live).map((p) => p.name),
  };
}

type Block = { content?: { terminal: string }; children?: Block[] };

const blockSchema: z.ZodType<Block> = z.lazy(() =>
  z.object({ content: z.object({ terminal: z.string() }).optional(), children: z.array(blockSchema).optional() }),
);

const docSchema = z.object({
  version: z.number().int(),
  value: z
    .object({
      spaces: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          folder: z.string(),
          tabs: z.array(z.object({ id: z.string(), name: z.string(), root: blockSchema })),
        }),
      ),
    })
    .nullable(),
});

export type Space = {
  id: string;
  name: string;
  folder: string;
  tabs: { id: string; name: string; terminals: string[] }[];
};

function blockTerminals(block: Block): string[] {
  return [
    ...(block.content === undefined ? [] : [block.content.terminal]),
    ...(block.children ?? []).flatMap(blockTerminals),
  ];
}

export async function docGet(session: string): Promise<{ version: number; spaces: Space[] }> {
  const doc = await rpc(session, 'doc.get', { name: 'herdr-app' }, docSchema);
  return {
    version: doc.version,
    spaces: (doc.value?.spaces ?? []).map((space) => ({
      ...space,
      tabs: space.tabs.map((tab) => ({ id: tab.id, name: tab.name, terminals: blockTerminals(tab.root) })),
    })),
  };
}

export type SpaceResolution =
  | { ok: true; session: string; space: { id: string; name: string } }
  | { ok: false; scope: 'repo' | 'invocation'; reason: string };

const spaceResolutions: Map<string, Promise<SpaceResolution>> = new Map();

export function repoSpace(repo: Repo): Promise<SpaceResolution> {
  const cached: Promise<SpaceResolution> | undefined = spaceResolutions.get(repo.name);
  if (cached !== undefined) return cached;
  const resolved: Promise<SpaceResolution> = resolveSpace(repo);
  spaceResolutions.set(repo.name, resolved);
  return resolved;
}

async function resolveSpace(repo: Repo): Promise<SpaceResolution> {
  let found: { live: string[]; stopped: string[] };
  try {
    found = await sessions();
  } catch (error) {
    return {
      ok: false,
      scope: 'invocation',
      reason: JSON.stringify({
        workspace: repo.name,
        refused: 'session list failed',
        error: error instanceof Error ? error.message : String(error),
      }),
    };
  }
  const searched: string[] = [];
  const unreadable: { session: string; error: string }[] = [];
  const duplicates: { session: string; space_id: string }[] = [];
  for (const session of found.live) {
    try {
      const doc: { version: number; spaces: Space[] } = await docGet(session);
      searched.push(session);
      for (const space of doc.spaces) if (space.name === repo.name) duplicates.push({ session, space_id: space.id });
    } catch (error) {
      if (!(error instanceof HcError || error instanceof z.ZodError || error instanceof SyntaxError)) throw error;
      unreadable.push({ session, error: error.message });
    }
  }
  const refuse = (refused: string): SpaceResolution => ({
    ok: false,
    scope: 'repo',
    reason: JSON.stringify({
      workspace: repo.name,
      refused,
      searched,
      skipped_stopped: found.stopped,
      unreadable,
      duplicates: refused === 'held by multiple sessions' ? duplicates : [],
    }),
  });
  if (duplicates.length > 1) return refuse('held by multiple sessions');
  if (unreadable.length > 0) return refuse('uniqueness unknown');
  if (duplicates.length === 0) return refuse('no running session holds it');
  return { ok: true, session: duplicates[0].session, space: { id: duplicates[0].space_id, name: repo.name } };
}

export async function terminals(
  session: string,
  labels: Record<string, string>,
  all: boolean = false,
): Promise<Seen[]> {
  const listed = await rpc(session, 'terminal.list', { all, labels }, z.object({ terminals: z.array(terminalSchema) }));
  return listed.terminals.map((t: Terminal) => seen(session, t));
}

// `signal` stops the lookup: its aborted call fails like a killed one. The kill is SIGKILL, since a
// suspended lookup holds SIGTERM until it is continued and would keep this process alive.
export async function terminal(session: string, address: string, signal?: AbortSignal): Promise<Seen> {
  return seen(
    session,
    terminalSchema.parse(JSON.parse(await hc(session, ['get', '--json', address], { signal, killSignal: 'SIGKILL' }))),
  );
}

// A direct leaf can name a stopped or nonexistent session. Probe the socket first so an hc
// lookup never boots a core for an absent session. Other hc errors do not prove absence.
export async function terminalIfPresent(session: string, address: string): Promise<Seen | null> {
  const runtime: string | undefined = process.env.XDG_RUNTIME_DIR;
  if (runtime !== undefined && runtime.trim() !== '') {
    const socket: string = resolve(runtime, 'herdr-core', `${session}.sock`);
    if (!existsSync(socket) || !(await listening(socket))) return null;
  }
  try {
    return await terminal(session, address);
  } catch (error) {
    if (error instanceof HcError && error.kind === 'not_found') return null;
    throw error;
  }
}

export async function probeTerminal(session: string, address: string): Promise<Seen | null> {
  try {
    return await terminalIfPresent(session, address);
  } catch (error) {
    if (error instanceof HcError) return null;
    throw error;
  }
}

export function screen(session: string, address: string): Promise<string> {
  return hc(session, ['read', address]);
}

export function labelArgs(labels: Record<string, string>): string[] {
  return Object.entries(labels).flatMap(([key, value]) => ['--label', `${key}=${value}`]);
}

export async function run(
  session: string,
  spec: {
    name: string;
    cwd: string;
    // outlive: the child keeps running when its parent ends. notify: hc types notes about the child (its exit)
    // into the parent.
    parent: { address: string; outlive: boolean; notify: boolean } | null;
    labels: Record<string, string>;
    argv: string[];
  },
): Promise<Seen> {
  const started = z
    .object({ address: z.string() })
    .parse(
      JSON.parse(
        await hc(session, [
          'run',
          '--bg',
          '--json',
          ...(spec.parent === null
            ? ['--no-parent']
            : [
                '--parent',
                spec.parent.address,
                ...(spec.parent.outlive ? ['--outlive-parent'] : []),
                ...(spec.parent.notify ? [] : ['--no-notify']),
              ]),
          '--name',
          spec.name,
          '--cwd',
          spec.cwd,
          ...labelArgs(spec.labels),
          '--',
          ...spec.argv,
        ]),
      ),
    );
  return terminal(session, started.address);
}

const sendSchema = z.object({ started: z.boolean().nullable(), status: z.string().nullable(), turn: z.number().int() });

export async function send(
  session: string,
  address: string,
  text: string,
  options: { if?: 'idle' } = {},
): Promise<{ started: boolean | null; status: string | null; turn: number }> {
  const condition: string[] = options.if === undefined ? [] : ['--if', options.if];
  return sendSchema.parse(JSON.parse(await hc(session, ['send', '--json', ...condition, '--', address, text])));
}

export async function keys(session: string, address: string, ...names: string[]): Promise<void> {
  await hc(session, ['keys', address, ...names]);
}

export async function label(session: string, address: string, labels: Record<string, string>): Promise<void> {
  await hc(session, ['label', address, ...Object.entries(labels).map(([key, value]) => `${key}=${value}`)]);
}

// `hc kill` of an already finished terminal exits 0, so kill then rm needs no special case.
export async function end(session: string, address: string): Promise<void> {
  await hc(session, ['kill', address]);
  await hc(session, ['rm', address]);
}

// Document changes carry no terminal and reach only unfiltered subscriptions.
export type HcLine =
  | { terminals: Seen[] }
  | { method: 'event'; params: { type: string; terminal: string; seq: number; data: Record<string, unknown> | null } }
  | { method: 'event'; params: { type: 'doc'; seq: number; data: { name: string; version: number } } };

const snapshotSchema = z.object({ terminals: z.array(terminalSchema) });
const terminalEventSchema = z.object({
  method: z.literal('event'),
  params: z.object({
    type: z.string(),
    terminal: z.string(),
    seq: z.number().int(),
    data: z.record(z.string(), z.unknown()).nullable(),
  }),
});
const docEventSchema = z.object({
  method: z.literal('event'),
  params: z.object({
    type: z.literal('doc'),
    seq: z.number().int(),
    data: z.object({ name: z.string(), version: z.number().int() }),
  }),
});

export type HcMessage = { snapshot: unknown } | { event: unknown; type: string } | null;

// One reader per event stream. hc's own discriminators classify a line: the subscribe reply carries no
// method and `missed` (sent to a subscriber that fell behind) carries a fresh snapshot in its params;
// `event` is a fact change of a type. Kinds and event types the caller does not read (heartbeats,
// notifications or event types a newer hc adds) are null, and so is an event whose seq is not above the
// latest snapshot's: hc's contract says the snapshot already covers it.
export function hcReader(types: ReadonlySet<string>): (message: unknown) => HcMessage {
  let covered: number = -1;
  return (message: unknown): HcMessage => {
    const { method, params } = z
      .object({ method: z.string().optional(), params: z.unknown().optional() })
      .parse(message);
    if (method === undefined || method === 'missed') {
      const snapshot: unknown = method === undefined ? message : params;
      covered = z.object({ seq: z.number().int() }).parse(snapshot).seq;
      return { snapshot };
    }
    if (method !== 'event') return null;
    const { type } = z.object({ type: z.string() }).parse(params);
    if (!types.has(type)) return null;
    return z.object({ seq: z.number().int() }).parse(params).seq > covered ? { event: message, type } : null;
  };
}

// The event types akrogon reads: doc, merged() below and the listener's wakes (src/listen.ts).
const eventTypes: ReadonlySet<string> = new Set([
  'doc',
  'created',
  'status',
  'turn',
  'labels',
  'foreground',
  'finished',
  'lost',
]);

// A kind or event type akrogon reads parses strictly; any other holds no fact akrogon reads and is
// skipped (null).
function lineOf(
  read: HcMessage,
): z.infer<typeof snapshotSchema> | z.infer<typeof terminalEventSchema> | z.infer<typeof docEventSchema> | null {
  if (read === null) return null;
  if ('snapshot' in read) return snapshotSchema.parse(read.snapshot);
  return read.type === 'doc' ? docEventSchema.parse(read.event) : terminalEventSchema.parse(read.event);
}

export function follow(
  session: string,
  args: string[],
  onEvent: (line: HcLine) => void | Promise<void>,
): { stop: () => void; ended: Promise<void> } {
  const argv: string[] = ['hc', 'events', '--json', ...args];
  const child = Bun.spawn(argv, { env: hcEnv(session), stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' });
  let stopped: boolean = false;
  const ended: Promise<void> = (async (): Promise<void> => {
    const decoder: TextDecoder = new TextDecoder();
    let buffer: string = '';
    const read = hcReader(eventTypes);
    for await (const chunk of child.stdout) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines: string[] = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines.filter((l: string) => l.trim() !== '')) {
        const parsed = lineOf(read(JSON.parse(line)));
        if (parsed === null) continue;
        await onEvent(
          'terminals' in parsed ? { terminals: parsed.terminals.map((t: Terminal) => seen(session, t)) } : parsed,
        );
      }
    }
    const code: number = await child.exited;
    const result: SpawnResult = {
      code,
      signalCode: child.signalCode,
      killed: child.killed,
      stdout: buffer,
      stderr: await new Response(child.stderr).text(),
    };
    if (code !== 0 && !stopped) throw new HcError(errorKind(result), argv, result);
  })().catch((error: unknown) => {
    child.kill();
    throw error;
  });
  return {
    stop: (): void => {
      stopped = true;
      child.kill();
    },
    ended,
  };
}

function merged(t: Seen, type: string, data: Record<string, unknown> | null): Seen {
  switch (type) {
    case 'created':
      return seen(t.session, terminalSchema.parse(data));
    case 'status':
      return { ...t, status: z.object({ status: statusSchema.nullable() }).parse(data).status };
    case 'turn':
      return { ...t, turn: z.object({ turn: z.number().int() }).parse(data).turn };
    case 'labels':
      return { ...t, labels: z.object({ labels: z.record(z.string(), z.string()) }).parse(data).labels };
    case 'foreground': {
      const foreground = foregroundSchema.nullable().parse(data);
      return { ...t, foreground, cwd: foreground === null ? t.cwd : foreground.cwd };
    }
    case 'finished':
      return { ...t, state: 'finished', foreground: null };
    default:
      return t;
  }
}

// An event stream whose lines queue until read. hc 0.1.22 can drop the events of a change made while a
// subscription starts, so a seat's stream opens, by its labels, before the seat runs.
export type Stream = { session: string; next: (ms: number) => Promise<HcLine | null>; stop: () => void };

// Opens the stream and resolves once its snapshot has arrived, or null when none arrives by `deadline`.
// `next` returns the oldest queued line, or null when `ms` runs out first, so a spent wait takes no line;
// once the stream has ended and its queue is read, it throws.
async function open(session: string, args: string[], deadline: number): Promise<Stream | null> {
  const queue: HcLine[] = [];
  let wake: () => void = (): void => {};
  let ended: Error | null = null;
  const stream = follow(session, args, (line: HcLine): void => {
    queue.push(line);
    wake();
  });
  stream.ended.then(
    () => {
      ended = new Error(JSON.stringify({ session, args, error: 'event stream ended' }));
      wake();
    },
    (error: Error) => {
      ended = error;
      wake();
    },
  );
  const arrival = (ms: number): Promise<void> =>
    new Promise<void>((done) => {
      const timer = setTimeout(done, ms);
      wake = (): void => {
        clearTimeout(timer);
        done();
      };
    });
  const next = async (ms: number): Promise<HcLine | null> => {
    const end: number = Date.now() + ms;
    for (;;) {
      if (queue.length === 0 && ended !== null) throw ended;
      if (Date.now() >= end) return null;
      if (queue.length > 0) return queue.splice(0, 1)[0];
      await arrival(end - Date.now());
    }
  };
  while (queue.length === 0) {
    if (ended !== null) {
      stream.stop();
      throw ended;
    }
    if (Date.now() >= deadline) {
      stream.stop();
      return null;
    }
    await arrival(deadline - Date.now());
  }
  return { session, next, stop: stream.stop };
}

// A seat's stream, whose snapshot must arrive within the hc deadline.
export async function subscribe(session: string, args: string[]): Promise<Stream> {
  const stream: Stream | null = await open(session, args, Date.now() + HC_DEADLINE_MS);
  if (stream === null) throw new Error(JSON.stringify({ session, args, error: 'no snapshot', ms: HC_DEADLINE_MS }));
  return stream;
}

// Reads the stream in order until `until` passes on the terminal at `address`, or null once `ms` runs out,
// which settles the wait even while `until` is pending: a spent wait asks `until` nothing more, and a late
// result of `until` changes nothing (a late failure is logged). The terminal starts as `start` (null: not
// seen yet); a snapshot, or its `created` event while it is unseen, sets it, and its other events merge
// into it. Lines of other terminals are skipped.
export async function waitFor(
  stream: Stream,
  address: string,
  start: Seen | null,
  until: (t: Seen, line: HcLine) => boolean | Promise<boolean>,
  ms: number,
): Promise<Seen | null> {
  const deadline: number = Date.now() + ms;
  const expired: PromiseWithResolvers<null> = Promise.withResolvers<null>();
  const timer: Timer = setTimeout(() => expired.resolve(null), ms);
  let current: Seen | null = start;
  try {
    for (;;) {
      const line: HcLine | null = await stream.next(deadline - Date.now());
      if (line === null) return null;
      if (!('terminals' in line) && (!('terminal' in line.params) || line.params.terminal !== address)) continue;
      current =
        'terminals' in line
          ? (line.terminals.find((t: Seen) => t.address === address) ?? null)
          : current === null
            ? line.params.type === 'created'
              ? seen(stream.session, terminalSchema.parse(line.params.data))
              : null
            : merged(current, line.params.type, line.params.data);
      if (current === null) continue;
      const asked: Promise<boolean> = Promise.resolve(until(current, line));
      const passed: boolean | null = await Promise.race([asked, expired.promise]);
      if (passed === null) {
        asked.catch((error: unknown) =>
          console.warn(
            JSON.stringify({
              warning: 'wait predicate failed after its deadline',
              session: stream.session,
              address,
              ...(error instanceof Error
                ? { error: error.name, message: error.message }
                : { error: Bun.inspect(error) }),
            }),
          ),
        );
        return null;
      }
      if (passed) return current;
    }
  } finally {
    clearTimeout(timer);
  }
}

// A wait on a terminal that already runs, over a stream of its own; `ms` bounds the subscription too.
// hc 0.1.22 can drop the events of a change made while the stream starts and leave it out of the
// snapshot too, so the terminal is also read once the snapshot has arrived. The read is an observation
// of its own, never merged with queued events: it ends the wait when it passes, else the events decide.
// A read that fails leaves the wait to the events, with a warning unless the terminal is gone. Once the
// wait settles, the read is stopped and nothing asks `until` again.
export async function waitForTerminal(
  session: string,
  address: string,
  until: (t: Seen) => boolean,
  ms: number,
): Promise<Seen | null> {
  const deadline: number = Date.now() + ms;
  const stream: Stream | null = await open(session, ['--terminal', address], deadline);
  if (stream === null) return null;
  let settled: boolean = false;
  const ask = (t: Seen): boolean => !settled && until(t);
  const lookup: AbortController = new AbortController();
  try {
    const events: Promise<Seen | null> = waitFor(stream, address, null, ask, deadline - Date.now());
    const read: Promise<Seen | null> = terminal(session, address, lookup.signal).then(
      (t: Seen) => (ask(t) ? t : events),
      (error: unknown) => {
        if (!settled && !(error instanceof HcError && error.kind === 'not_found'))
          console.warn(
            JSON.stringify({
              warning: 'terminal read failed',
              session,
              address,
              ...(error instanceof Error
                ? { error: error.name, message: error.message }
                : { error: Bun.inspect(error) }),
            }),
          );
        return events;
      },
    );
    return await Promise.race([events, read]);
  } finally {
    settled = true;
    lookup.abort();
    stream.stop();
  }
}

// Follows the session's events and reads the herdr-app document at subscription and on each of its
// changes; resolves the first document that passes, null at the bound.
export function waitForDoc(
  session: string,
  until: (doc: { version: number; spaces: Space[] }) => boolean,
  ms: number,
): Promise<{ version: number; spaces: Space[] } | null> {
  return new Promise<{ version: number; spaces: Space[] } | null>((done, fail) => {
    let settled: boolean = false;
    let reads: Promise<void> = Promise.resolve();
    const settle = (outcome: () => void): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      stream.stop();
      outcome();
    };
    const check = (): void => {
      reads = reads
        .then(async (): Promise<void> => {
          if (settled) return;
          const doc: { version: number; spaces: Space[] } = await docGet(session);
          if (until(doc)) settle(() => done(doc));
        })
        .catch((error: unknown) => settle(() => fail(error)));
    };
    const stream = follow(session, [], (line: HcLine) => {
      if ('terminals' in line || !('terminal' in line.params)) check();
    });
    const timer = setTimeout(() => settle(() => done(null)), ms);
    stream.ended.then(
      () => settle(() => fail(new Error(JSON.stringify({ session, error: 'event stream ended' })))),
      (error: unknown) => settle(() => fail(error)),
    );
  });
}

export function appHome(session: string): string {
  const home: string =
    session === 'default'
      ? resolve(homedir(), '.config/herdr-app')
      : resolve(homedir(), '.config/herdr-app-sessions', session);
  if (!existsSync(home)) throw new Error(`herdr-app home for session ${session} is missing: ${home}`);
  return home;
}

function app(session: string, args: string[]): Promise<SpawnResult> {
  return spawnCaptured(['herdr-app', ...args], { env: { ...process.env, HERDR_APP_HOME: appHome(session) } });
}

export async function windowOpen(session: string): Promise<boolean> {
  const result: SpawnResult = await app(session, ['ls']);
  if (result.code === 0) return true;
  if (result.stderr.includes('no Herdr window')) return false;
  throw new CommandError(['herdr-app', 'ls'], process.cwd(), result);
}

async function appDo(session: string, args: string[]): Promise<void> {
  const result: SpawnResult = await app(session, ['do', ...args]);
  if (result.code !== 0) throw new CommandError(['herdr-app', 'do', ...args], process.cwd(), result);
}

export function renameTab(session: string, tab: string, name: string): Promise<void> {
  return appDo(session, ['tab.rename', '--id', tab, '--name', name]);
}

// herdr-setup's helper: `left` keeps the left side of its tab, `stacked` share one column on its right.
// Through env, so a machine without the helper answers with an exit code.
export async function stackPanes(session: string, left: string, stacked: string[]): Promise<void> {
  const argv: string[] = ['env', 'herdr-consultant-column', left, ...stacked];
  const result: SpawnResult = await spawnCaptured(argv, { env: hcEnv(session) });
  if (result.code !== 0) throw new CommandError(argv, process.cwd(), result);
}

export function closeTab(session: string, tab: string): Promise<void> {
  return appDo(session, ['tab.close', '--id', tab]);
}

function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

// hc names are 1-32 characters; a long slug keeps its head and gains a hash of repo/slug.
export function seatName(repo: string, prefix: string, slug: string, seat: 'a' | 'b' | 'c' | 'd'): string {
  const full: string = `${prefix}-${slug}-${seat}`;
  if (full.length <= 32) return full;
  return `${prefix}-${slug.slice(0, 22).replace(/-$/, '')}-${sha256(`${repo}/${slug}`).slice(0, 4)}-${seat}`;
}

// The door's address keeps names unique when two doors on one repo run consultants in one hc session.
export function consultantName(prefix: string, letter: string, door: string): string {
  return `${prefix}-slot-${letter}-${door}`;
}

export function watchConsultName(prefix: string): string {
  return `${prefix}-watch-consult`;
}

export function leafTab(repo: string, slug: string): string {
  return 'ak' + sha256(`${repo}/${slug}`).slice(0, 30);
}
