// Finds the transcript file a seat's harness writes now (plan D18) from the seat process (claude's own
// per-process session record, codex's open rollout or held thread lock, agy's conversation lock, pi's
// argv) and keeps it on the terminal as `akrogon.transcript`, which is read only when the process names
// none or, for pi, when the seat published its current conversation there itself.
import { Database } from 'bun:sqlite';
import {
  closeSync,
  existsSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  readlinkSync,
  statSync,
  type Dirent,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join } from 'node:path';
import { z } from 'zod';
import { HcError, label, sessions, terminal, type Seen } from './hc';
import { procRoot } from './scope';

// A process that exited between the hc read and the /proc read holds no transcript.
export function gone(error: unknown): boolean {
  const code: unknown = (error as { code?: unknown }).code;
  return code === 'ENOENT' || code === 'ESRCH';
}

// EACCES or EPERM on a live pid: a hardened process (codex makes itself non-dumpable) refusing the read.
export function refused(error: unknown): boolean {
  const code: unknown = (error as { code?: unknown }).code;
  return code === 'EACCES' || code === 'EPERM';
}

type Read<T> = { state: 'ok'; value: T } | { state: 'refused' } | { state: 'gone' };

function read<T>(run: () => T): Read<T> {
  try {
    return { state: 'ok', value: run() };
  } catch (error) {
    if (refused(error)) return { state: 'refused' };
    if (gone(error)) return { state: 'gone' };
    throw error;
  }
}

// A descriptor can close during the scan. A refusal instead invalidates the entire snapshot,
// even if the process hardened after we listed its descriptors.
function proc(pid: number): Read<Proc> {
  const split = (file: string): string[] => readFileSync(`/proc/${pid}/${file}`, 'utf8').split('\0').filter(Boolean);
  const argvRead: Read<string[]> = read((): string[] => split('cmdline'));
  const envRead: Read<string[]> = read((): string[] => split('environ'));
  const fds: string = `/proc/${pid}/fd`;
  const fdRead: Read<string[]> = read((): string[] => readdirSync(fds));
  if (fdRead.state !== 'ok') return fdRead;
  if (envRead.state !== 'ok') return envRead;
  if (argvRead.state !== 'ok') return argvRead;
  const open: string[] = [];
  for (const fd of fdRead.value) {
    const target: Read<string> = read((): string => readlinkSync(join(fds, fd)));
    if (target.state === 'refused') return target;
    if (target.state === 'ok') open.push(target.value);
  }
  const env: Map<string, string> = new Map(
    envRead.value.map((entry: string): [string, string] => [
      entry.slice(0, entry.indexOf('=')),
      entry.slice(entry.indexOf('=') + 1),
    ]),
  );
  return { state: 'ok', value: { argv: argvRead.value, env, open } };
}

function piSession(home: string, id: string): string | null {
  const root: string = join(home, '.pi', 'agent', 'sessions');
  const suffix: string = `_${id}.jsonl`;
  let dirs: string[];
  try {
    dirs = readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => join(root, entry.name));
  } catch (error) {
    if (gone(error)) return null;
    throw error;
  }
  const matches: string[] = dirs.flatMap((dir: string) =>
    readdirSync(dir)
      .filter((file: string) => file.endsWith(suffix))
      .map((file: string) => join(dir, file)),
  );
  return matches.length === 1 ? matches[0] : null;
}

type Proc = { argv: string[]; env: Map<string, string>; open: string[] };

// claude keeps one record per live process, <config>/sessions/<pid>.json, naming the conversation it
// writes now: a /clear or a resume changes it, while the process's tasks folder keeps its first
// session id. procStart (field 22 of /proc/<pid>/stat) tells a reused pid apart.
const claudeRecord = z.object({ sessionId: z.string(), procStart: z.string() });
type ClaudeRecord = z.infer<typeof claudeRecord>;

// Claude rewrites its record in place, so a read can catch it partly written: that read names nothing.
function recordOf(raw: string): ClaudeRecord | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
  const record = claudeRecord.safeParse(json);
  return record.success ? record.data : null;
}

// Null once the process has exited.
function procStart(pid: number): string | null {
  let stat: string;
  try {
    stat = readFileSync(`/proc/${pid}/stat`, 'utf8');
  } catch (error) {
    if (gone(error)) return null;
    throw error;
  }
  return stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19];
}

// What a seat process says about its transcript: a harness that knows its conversation speaks for it
// even before the file exists (path null), and then no older label may answer in its place.
type Named = { path: string | null };

// A live claude process names the one <config>/projects/*/<sessionId>.jsonl (path null while that file
// is not written yet); null when the process is not claude or its record is unreadable or another
// process's.
function claudeTranscript(pid: number, p: Proc): Named | null {
  const home: string | undefined = p.env.get('HOME');
  const config: string | undefined =
    p.env.get('CLAUDE_CONFIG_DIR') ?? (home === undefined ? undefined : join(home, '.claude'));
  if (config === undefined) return null;
  let raw: string;
  try {
    raw = readFileSync(join(config, 'sessions', `${pid}.json`), 'utf8');
  } catch (error) {
    if (gone(error)) return null;
    throw error;
  }
  // An unreadable record cannot show it is this process's (records outlive their processes), so it
  // claims nothing; a live claude caught mid-rewrite answers on the next lookup.
  const record: ClaudeRecord | null = recordOf(raw);
  if (record === null || record.procStart !== procStart(pid)) return null;
  const projects: string = join(config, 'projects');
  // No projects folder yet: claude writes its record before its first conversation.
  let folders: Dirent[];
  try {
    folders = readdirSync(projects, { withFileTypes: true });
  } catch (error) {
    if (gone(error)) return { path: null };
    throw error;
  }
  const matches: string[] = folders
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(projects, entry.name, `${record.sessionId}.jsonl`))
    .filter((path: string) => existsSync(path));
  return { path: matches.length === 1 ? matches[0] : null };
}

// agy locks presence/<id>.lock for its current conversation only (after /clear it keeps the earlier
// conversation's database open too); that conversation is conversations/<id>.db beside it.
function agyConversation(p: Proc): string | null {
  const lock: string | undefined = p.open.find(
    (target: string) => basename(dirname(target)) === 'presence' && target.endsWith('.lock'),
  );
  return lock === undefined ? null : join(dirname(dirname(lock)), 'conversations', `${basename(lock, '.lock')}.db`);
}

const rollouts = (p: Proc): string[] => p.open.filter((target: string) => /^rollout-.*\.jsonl$/.test(basename(target)));

function piStart(p: Proc): string | null {
  const flag: number = p.argv.indexOf('--session-id');
  const home: string | undefined = p.env.get('HOME');
  return flag !== -1 && flag + 1 < p.argv.length && home !== undefined ? piSession(home, p.argv[flag + 1]) : null;
}

// codex holds <thread-writer-locks>/<thread-id>.lock under its home (CODEX_HOME, else ~/.codex) while it
// writes the thread's rollout under sessions/. The lock route runs even when environ and fd are refused,
// which is the only route a non-dumpable codex leaves open.
function codexHome(): string {
  const home: string | undefined = process.env.CODEX_HOME;
  return home !== undefined && home.trim() !== '' ? home : join(homedir(), '.codex');
}

// Holder lines only (a blocked waiter carries -> after <n>: and names no held lock); a line that does not
// parse as FLOCK ADVISORY WRITE for this pid is ignored.
function heldLockInodes(pid: number): Set<string> {
  const readLocks: Read<string> = read((): string => readFileSync(join(procRoot(), 'locks'), 'utf8'));
  if (readLocks.state !== 'ok') return new Set();
  const inodes: Set<string> = new Set();
  for (const line of readLocks.value.split('\n')) {
    const fields: string[] = line.split(/\s+/).filter(Boolean);
    if (fields.length < 6 || fields[1] !== 'FLOCK' || fields[2] !== 'ADVISORY' || fields[3] !== 'WRITE') continue;
    if (Number(fields[4]) !== pid) continue;
    const inode: string | undefined = fields[5].split(':')[2];
    if (inode !== undefined && /^\d+$/.test(inode)) inodes.add(inode);
  }
  return inodes;
}

function lockCandidates(pid: number, home: string): string[] {
  const inodes: Set<string> = heldLockInodes(pid);
  if (inodes.size === 0) return [];
  const folder: string = join(home, 'thread-writer-locks');
  const listed: Read<string[]> = read((): string[] => readdirSync(folder));
  if (listed.state !== 'ok') return [];
  return listed.value.flatMap((name: string): string[] => {
    const inode: Read<number> = read((): number => statSync(join(folder, name)).ino);
    return inode.state === 'ok' && inodes.has(String(inode.value)) ? [join(folder, name)] : [];
  });
}

function rolloutFiles(home: string, thread: string): string[] {
  const walk = (folder: string): string[] => {
    let entries: Dirent[];
    try {
      entries = readdirSync(folder, { withFileTypes: true });
    } catch (error) {
      if (gone(error)) return [];
      throw error;
    }
    return entries.flatMap((entry: Dirent): string[] => {
      const path: string = join(folder, entry.name);
      if (entry.isDirectory()) return walk(path);
      return entry.isFile() && entry.name.startsWith('rollout-') && entry.name.endsWith(`-${thread}.jsonl`)
        ? [path]
        : [];
    });
  };
  return walk(join(home, 'sessions'));
}

const sessionMeta = z.object({ type: z.literal('session_meta'), payload: z.object({ id: z.string() }) });

// The rollout's first line only, however long it runs; null once the file is gone.
function firstLine(path: string): string | null {
  let fd: number;
  try {
    fd = openSync(path, 'r');
  } catch (error) {
    if (gone(error)) return null;
    throw error;
  }
  try {
    const chunks: Buffer[] = [];
    const buf: Buffer = Buffer.alloc(65536);
    let done: boolean = false;
    while (!done) {
      const count: number = readSync(fd, buf, 0, buf.length, null);
      if (count === 0) break;
      const piece: Buffer = Buffer.from(buf.subarray(0, count));
      const end: number = piece.indexOf(0x0a);
      chunks.push(end === -1 ? piece : piece.subarray(0, end));
      done = end !== -1;
    }
    return Buffer.concat(chunks).toString('utf8');
  } finally {
    closeSync(fd);
  }
}

function rolloutId(path: string): string | null {
  const line: string | null = firstLine(path);
  if (line === null || line === '') return null;
  const meta: z.ZodSafeParseResult<z.infer<typeof sessionMeta>> = sessionMeta.safeParse(parsed(line));
  return meta.success ? meta.data.payload.id : null;
}

// Null when the seat holds no lock file in the codex home; one held lock names the one rollout whose
// session_meta id is its thread, and any other count (more locks, no or several such rollouts) names none.
function lockTranscript(pid: number): Named | null {
  const home: string = codexHome();
  const candidates: string[] = lockCandidates(pid, home);
  if (candidates.length === 0) return null;
  if (candidates.length > 1) return { path: null };
  const thread: string = basename(candidates[0], '.lock');
  const valid: string[] = [
    ...new Set(rolloutFiles(home, thread).filter((path: string): boolean => rolloutId(path) === thread)),
  ];
  return { path: valid.length === 1 ? valid[0] : null };
}

const harnessKinds: readonly Kind[] = ['claude', 'codex', 'pi', 'agy'];

// The harness a pid is, from its comm or argv0 basename: both stay readable for a non-dumpable pid.
export function harnessKind(pid: number): Kind | null {
  const dir: string = join(procRoot(), String(pid));
  const comm: Read<string> = read((): string => readFileSync(join(dir, 'comm'), 'utf8').trim());
  const names: string[] = comm.state === 'ok' && comm.value !== '' ? [comm.value] : [];
  const cmdline: Read<string[]> = read((): string[] =>
    readFileSync(join(dir, 'cmdline'), 'utf8').split('\0').filter(Boolean),
  );
  if (cmdline.state === 'ok' && cmdline.value.length > 0) names.push(basename(cmdline.value[0]));
  return (
    names
      .map((name: string): Kind | undefined => harnessKinds.find((kind: Kind): boolean => kind === name))
      .find((kind: Kind | undefined): kind is Kind => kind !== undefined) ?? null
  );
}

// The pid's start as epoch ms: boot time (now minus uptime) plus its stat field 22 ticks at USER_HZ 100.
function pidStartMs(pid: number): number | null {
  const uptime: Read<string> = read((): string => readFileSync(join(procRoot(), 'uptime'), 'utf8'));
  if (uptime.state !== 'ok') return null;
  const bootMs: number = Date.now() - Number(uptime.value.split(' ')[0]) * 1000;
  const stat: Read<string> = read((): string => readFileSync(join(procRoot(), String(pid), 'stat'), 'utf8'));
  if (stat.state !== 'ok') return null;
  const ticks: number = Number(stat.value.slice(stat.value.lastIndexOf(')') + 2).split(' ')[19]);
  return Number.isFinite(bootMs) && Number.isFinite(ticks) ? bootMs + ticks * 10 : null;
}

const sessionCreated = z.object({
  type: z.literal('session_meta'),
  payload: z.object({ timestamp: z.string() }).passthrough(),
});

// The thread's creation time from its first record's payload.timestamp; null when the shape changed.
function sessionCreatedMs(path: string): number | null {
  const line: string | null = firstLine(path);
  if (line === null || line === '') return null;
  const meta: z.ZodSafeParseResult<z.infer<typeof sessionCreated>> = sessionCreated.safeParse(parsed(line));
  if (!meta.success) return null;
  const ms: number = Date.parse(meta.data.payload.timestamp);
  return Number.isNaN(ms) ? null : ms;
}

const cwdRecord = z.object({
  type: z.union([z.literal('session_meta'), z.literal('turn_context')]),
  payload: z.unknown().optional(),
});
const cwdPayload = z.object({ cwd: z.string() }).passthrough();

// The newest session_meta or turn_context record in file order decides; null unless its payload.cwd is absolute.
function newestCwd(path: string): string | null {
  const text: Read<string> = read((): string => readFileSync(path, 'utf8'));
  if (text.state !== 'ok') return null;
  let newest: z.infer<typeof cwdRecord> | undefined;
  for (const line of text.value.split('\n')) {
    if (line.trim() === '') continue;
    const record: z.ZodSafeParseResult<z.infer<typeof cwdRecord>> = cwdRecord.safeParse(parsed(line));
    if (record.success) newest = record.data;
  }
  if (newest === undefined) return null;
  const payload: z.ZodSafeParseResult<z.infer<typeof cwdPayload>> = cwdPayload.safeParse(newest.payload);
  return payload.success && isAbsolute(payload.data.cwd) ? payload.data.cwd : null;
}

// The folders a codex pid's own threads place it in, or null on any doubt: not codex, no held lock, an
// unstatable lock-folder entry, no or several rollouts for a held thread, a thread created before the
// pid started, a newest cwd record without an absolute payload.cwd, or a held-lock set changed since
// the first read. The lock-to-rollout id match is lockTranscript's; this adds the guard's checks.
export function codexPlacements(pid: number): string[] | null {
  if (harnessKind(pid) !== 'codex') return null;
  const home: string = codexHome();
  const inodes: Set<string> = heldLockInodes(pid);
  if (inodes.size === 0) return null;
  const folder: string = join(home, 'thread-writer-locks');
  const listed: Read<string[]> = read((): string[] => readdirSync(folder));
  if (listed.state !== 'ok') return null;
  const threads: string[] = [];
  for (const name of listed.value) {
    const inode: Read<number> = read((): number => statSync(join(folder, name)).ino);
    if (inode.state !== 'ok') return null;
    if (inodes.has(String(inode.value))) threads.push(basename(name, '.lock'));
  }
  if (threads.length === 0) return null;
  const startMs: number | null = pidStartMs(pid);
  if (startMs === null) return null;
  const folders: string[] = [];
  for (const thread of [...new Set(threads)]) {
    const valid: string[] = [
      ...new Set(rolloutFiles(home, thread).filter((path: string): boolean => rolloutId(path) === thread)),
    ];
    if (valid.length !== 1) return null;
    const created: number | null = sessionCreatedMs(valid[0]);
    if (created === null || created < startMs) return null;
    const cwd: string | null = newestCwd(valid[0]);
    if (cwd === null) return null;
    folders.push(cwd);
  }
  const again: Set<string> = heldLockInodes(pid);
  if (again.size !== inodes.size || [...again].some((inode: string): boolean => !inodes.has(inode))) return null;
  return [...new Set(folders)];
}

// Routes in order: claude record; readable fd rollouts; held thread-writer lock; agy; pi. The first route
// yielding a candidate decides: more than one distinct candidate in it, or a refused pid no route names,
// answers { path: null } instead of letting an older label answer.
export function fromProcess(pid: number): Named | null {
  const snapshot: Read<Proc> = proc(pid);
  if (snapshot.state === 'gone') return null;
  if (snapshot.state === 'refused') return lockTranscript(pid) ?? { path: null };
  const p: Proc = snapshot.value;
  const claude: Named | null = claudeTranscript(pid, p);
  if (claude !== null) return claude;
  const openRollouts: string[] = [...new Set(rollouts(p))];
  if (openRollouts.length > 0) return { path: openRollouts.length === 1 ? openRollouts[0] : null };
  const locked: Named | null = lockTranscript(pid);
  if (locked !== null) return locked;
  const agy: string | null = agyConversation(p);
  if (agy !== null) return { path: agy };
  const pi: string | null = piStart(p);
  return pi === null ? null : { path: pi };
}

// Across seat pids, in seatPids order: a pid naming a path wins; else any answering pid ({ path: null })
// blocks the label; only when no pid answers does the label answer.
export function combineNamed(answers: (Named | null)[]): Named | undefined {
  const naming: Named | undefined = answers.find((a: Named | null): a is Named => a !== null && a.path !== null);
  return naming ?? answers.find((a: Named | null): a is Named => a !== null);
}

function seatPids(t: Seen): number[] {
  return [t.pid, t.foreground?.pid ?? null].filter(
    (pid: number | null, index: number, all: (number | null)[]): pid is number =>
      pid !== null && all.indexOf(pid) === index,
  );
}

export async function transcriptFor(seat: { session: string; address: string }): Promise<string | null> {
  if (!(await sessions()).live.includes(seat.session)) return null;
  let t: Seen;
  try {
    t = await terminal(seat.session, seat.address);
  } catch (error) {
    if (error instanceof HcError && error.kind === 'not_found') return null;
    throw error;
  }
  // The process is asked every time: a label can name a conversation the seat has since left, so it
  // answers only when no seat process speaks for its transcript.
  const recorded: string | undefined = t.labels['akrogon.transcript'];
  const named: Named | undefined = combineNamed(seatPids(t).map((pid: number) => fromProcess(pid)));
  if (named === undefined) return recorded !== undefined && existsSync(recorded) ? recorded : null;
  // pi's argv names only the conversation it started with; after /new the seat publishes its current file
  // as the label (chart-issues scripts/transcript.ts, from pi's PI_SESSION_FILE), which then answers while
  // it is not older than the argv file (an older one is left from an earlier pi in the same terminal).
  if (
    named.path !== null &&
    recorded !== undefined &&
    transcriptKind(named.path) === 'pi' &&
    transcriptKind(recorded) === 'pi' &&
    existsSync(recorded) &&
    statSync(recorded).mtimeMs >= statSync(named.path).mtimeMs
  )
    return recorded;
  if (named.path !== null && named.path !== recorded)
    await label(seat.session, seat.address, { 'akrogon.transcript': named.path });
  return named.path;
}

// pi starts a new session file after /new only at its first message, and its argv still names the file it
// started with. The successor of `retired` is the newest other .jsonl in the same folder holding a user
// message whose text is `prompt`; null while none does.
const piUserText = z.object({
  type: z.literal('message'),
  message: z.object({
    role: z.literal('user'),
    content: z.array(z.object({ type: z.string(), text: z.string().optional() })),
  }),
});

export function piSuccessor(retired: string, prompt: string): string | null {
  const folder: string = dirname(retired);
  const holds = (path: string): boolean =>
    transcriptRecords(path, 0).some((record: TranscriptRecord) => {
      const parsed = piUserText.safeParse(record.value);
      return parsed.success && parsed.data.message.content.some((part) => part.text === prompt);
    });
  const found: string[] = readdirSync(folder)
    .filter((file: string) => file.endsWith('.jsonl'))
    .map((file: string) => join(folder, file))
    .filter((path: string) => path !== retired && holds(path));
  return found.length === 0
    ? null
    : found.reduce((newest: string, path: string) =>
        statSync(path).mtimeMs > statSync(newest).mtimeMs ? path : newest,
      );
}

export type Kind = 'claude' | 'codex' | 'pi' | 'agy';

// The harness a transcript path belongs to, from the shapes the resolver returns.
export function transcriptKind(path: string): Kind | null {
  const folder: string = basename(dirname(path));
  if (folder === 'conversations' && path.endsWith('.db')) return 'agy';
  if (/^rollout-.*\.jsonl$/.test(basename(path))) return 'codex';
  if (basename(dirname(dirname(path))) === 'projects' && path.endsWith('.jsonl')) return 'claude';
  if (folder.startsWith('--') && folder.endsWith('--') && path.endsWith('.jsonl')) return 'pi';
  return null;
}

// One transcript record: its text, and its value for a harness's record schemas. A JSONL transcript has
// one per line (a line cut mid-write has no value); agy's conversation database one per step, valued by
// its step type. Positions are byte offsets into a JSONL file and step indexes into agy's database.
export type TranscriptRecord = { text: string; value: unknown };

// The steps table declares step_payload a nullable blob; a step without one has no text.
const agyStep = z.object({ step_type: z.number(), step_payload: z.instanceof(Uint8Array).nullable() });

function parsed(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

export function transcriptRecords(path: string, from: number): TranscriptRecord[] {
  if (transcriptKind(path) !== 'agy')
    return readFileSync(path)
      .subarray(from)
      .toString('utf8')
      .split('\n')
      .map((line: string) => ({ text: line, value: parsed(line) }));
  const db: Database = new Database(path, { readonly: true });
  const steps = z
    .array(agyStep)
    .parse(db.query('select step_type, step_payload from steps where idx >= ? order by idx').all(from));
  db.close();
  return steps.map((step) => ({
    text: step.step_payload === null ? '' : Buffer.from(step.step_payload).toString('utf8'),
    value: { step_type: step.step_type },
  }));
}

// The position the transcript's next record will take.
export function transcriptEnd(path: string): number {
  if (transcriptKind(path) !== 'agy') return readFileSync(path).byteLength;
  const db: Database = new Database(path, { readonly: true });
  const end: number = z
    .object({ end: z.number() })
    .parse(db.query('select coalesce(max(idx), -1) + 1 as end from steps').get()).end;
  db.close();
  return end;
}
