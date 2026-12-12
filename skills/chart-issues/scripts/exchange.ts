#!/usr/bin/env bun
// The chart door's consultant exchange, run by A from its own terminal by the pinned skill-folder path:
//   bun exchange.ts send|run --chart <abs chart> --batch <batch> --mode no|semi|full --deadline <seconds>
//     --task <shared task file> [--note <A note path>] --seat <X>=<spec>...
//   bun exchange.ts collect --chart <abs chart> --batch <batch> --mode no|semi|full --deadline <seconds> [--note <path>]
// <spec>: <address> (ask an existing consultant once it is idle), fresh:<address> (the same, its brief says
// fresh), restart:<address> (door-created: killed and started again with its letter's latest seats.yaml recipe)
// or start:<harness>,<model>,<effort> (door-created, first start).
// send stamps each seat's brief from the shared task, then starts, restarts or asks every seat; collect waits
// for each seat's stamped report and non-empty return, nudges once, drops at a second stop, then runs the
// transcript lookups, appends changed seats.yaml entries and relabels; run is send then collect.
// stdout carries one JSON receipt and nothing else; launcher output and progress go to stderr. Any input
// reaching A that is not a counted report (an operator's keys or message, any other hc message, a prompted
// seat's question or a late report) ends the call at once with the receipt. Every delivery is recorded in
// slots/<batch>-exchange.json as in flight before it and done after it, so a rerun resumes from disk, repeats
// nothing delivered and stops on a delivery it cannot know.
import { existsSync, readFileSync, renameSync, statSync, watch, writeFileSync, type FSWatcher } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { readGlobal, requireRepo, type GlobalConfig, type Repo, type SlotConfig } from '../../../src/config';
import {
  end as endTerminal,
  follow,
  repoSpace,
  send as hcSend,
  terminal,
  terminalIfPresent,
  type HcLine,
  type SpaceResolution,
} from '../../../src/hc';
import { startConsultant, type Place, type Started } from '../../../src/seat';
import { spawnCaptured, type SpawnResult } from '../../../src/shell';
import {
  transcriptEnd,
  transcriptKind,
  transcriptRecords,
  type Kind,
  type TranscriptRecord,
} from '../../../src/transcript';
import { inputSchema } from './input-records';
import { transcriptOf } from './transcript';

// startConsultant announces each start on stdout; the receipt owns stdout.
console.log = (...parts: unknown[]): void => console.error(...parts);

const began: number = performance.timeOrigin;
const skill: string = resolve(import.meta.dir, '..');

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: {
    chart: { type: 'string' },
    batch: { type: 'string' },
    mode: { type: 'string' },
    deadline: { type: 'string' },
    task: { type: 'string' },
    note: { type: 'string' },
    seat: { type: 'string', multiple: true },
  },
});
const form: 'send' | 'collect' | 'run' = z.tuple([z.enum(['send', 'collect', 'run'])]).parse(positionals)[0];
const opts = z
  .object({
    chart: z.string().min(1),
    batch: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    mode: z.enum(['no', 'semi', 'full']),
    deadline: z.coerce.number().positive(),
    task: z.string().min(1).optional(),
    note: z.string().min(1).optional(),
    seat: z.array(z.string()).default([]),
  })
  .parse(values);
if (form !== 'collect' && (opts.task === undefined || opts.seat.length === 0))
  throw new Error(`exchange.ts ${form} needs --task and at least one --seat`);
const door: string = z
  .string({ message: 'exchange.ts runs only from the door terminal: HC_TERMINAL_ID is not set' })
  .min(1)
  .parse(process.env.HC_TERMINAL_ID);

const slots: string = resolve(opts.chart, 'slots');
const statePath: string = resolve(slots, `${opts.batch}-exchange.json`);
const briefPath = (x: string): string => resolve(slots, `${opts.batch}-brief-${x}.md`);
const returnPath = (x: string): string => resolve(slots, `${opts.batch}-${x}.md`);
const reportLine = (x: string): string => `done ${x}: ${returnPath(x)}`;
const prompt = (x: string): string => `You are slot ${x}. Read and follow ${briefPath(x)}`;

// A seat in flight (starting, sending, nudging) has a delivery whose result is not recorded yet.
const seatState = z.enum([
  'briefed',
  'busy',
  'removing',
  'removed',
  'starting',
  'sending',
  'sent',
  'nudging',
  'nudged',
  'reported',
  'blocked',
  'errored',
  'exited',
  'failed',
  'dropped',
]);
type SeatState = z.infer<typeof seatState>;
const recipeSchema = z.object({ harness: z.string(), model: z.string().optional(), effort: z.string().optional() });
type Recipe = z.infer<typeof recipeSchema>;
const seatSchema = z.object({
  letter: z.string(),
  address: z.string().nullable(),
  name: z.string().nullable(),
  // Door-created: started or restarted by the door, or asked with a seats.yaml entry that has an hc name.
  created: z.boolean(),
  fresh: z.boolean(),
  recipe: recipeSchema.nullable(),
  // The turn the last delivery went in at; a stop counts only past it.
  turn: z.number().int(),
  state: seatState,
  reason: z.string().nullable(),
});
type Seat = z.infer<typeof seatSchema>;
const batchSchema = z.object({
  transcript: z.string(),
  boundary: z.number().int(),
  seats: z.array(seatSchema),
  column: z.enum(['plain', 'restart']).optional(),
});
type Batch = z.infer<typeof batchSchema>;

const inFlight = (s: Seat): boolean => ['starting', 'sending', 'nudging'].includes(s.state);
const settled = (s: Seat): boolean => s.state === 'reported' || s.state === 'dropped';
const unsent = (s: Seat): boolean => ['briefed', 'busy', 'removing', 'removed'].includes(s.state);
const prompted = (s: Seat): boolean => ['starting', 'sending', 'sent', 'nudging', 'nudged'].includes(s.state);

let batch: Batch = existsSync(statePath)
  ? batchSchema.parse(JSON.parse(readFileSync(statePath, 'utf8')))
  : { transcript: '', boundary: 0, seats: [] };
// Seats whose delivery was in flight when this call began: a rerun cannot know whether it landed.
let unknown: Set<string> = new Set(batch.seats.filter(inFlight).map((s: Seat) => s.letter));

function save(next: Batch): void {
  writeFileSync(`${statePath}.tmp`, JSON.stringify(next, null, 2));
  renameSync(`${statePath}.tmp`, statePath);
  batch = next;
}

function update(letter: string, change: Partial<Seat>): void {
  save({ ...batch, seats: batch.seats.map((s: Seat) => (s.letter === letter ? { ...s, ...change } : s)) });
}

// The single exit with a receipt: everything it names is already on disk.
type Input = { from: string; text: string };
let stopWait: (() => void) | null = null;
function finishWith(outcome: string, extra: Record<string, unknown> = {}, checkIn?: Seat): never {
  stopWait?.();
  const seats = batch.seats.map((record: Seat) => {
    const s: Seat = checkIn?.letter === record.letter ? checkIn : record;
    return {
      letter: s.letter,
      address: s.address,
      state: unknown.has(s.letter) && inFlight(s) ? 'unknown' : s.state,
      reason: s.reason,
    };
  });
  process.stdout.write(
    `${JSON.stringify({ form, outcome, ...(outcome === 'collected' ? {} : { seats }), ...extra })}\n`,
  );
  process.exit(0);
}

// Include discovery in the budget and reserve time to flush the receipt.
const deadline: number = began + opts.deadline * 1000 - 50;
function checkDeadline(): void {
  if (Date.now() >= deadline) finishWith('pending');
}
setTimeout(() => finishWith('pending'), Math.max(0, deadline - Date.now())).unref();

// --- A's transcript: reports and input ---

// The complete records after `from` and the position after them; a JSONL line still being written waits.
function recordsFrom(path: string, from: number): { records: TranscriptRecord[]; next: number } {
  const records: TranscriptRecord[] = transcriptRecords(path, from);
  if (transcriptKind(path) === 'agy') return { records, next: from + records.length };
  const complete: TranscriptRecord[] = records.slice(0, -1);
  return { records: complete, next: from + complete.reduce((n, r) => n + Buffer.byteLength(r.text) + 1, 0) };
}

const parts = z
  .union([z.string(), z.array(z.object({ text: z.string().optional() }).passthrough())])
  .transform((p) => (typeof p === 'string' ? p : p.map((x) => x.text ?? '').join('')));
const textOf: Record<Kind, (record: TranscriptRecord) => string> = {
  claude: (r) =>
    z
      .union([
        z.object({ attachment: z.object({ prompt: parts }) }).transform((e) => e.attachment.prompt),
        z.object({ content: parts }).transform((e) => e.content),
        z.object({ message: z.object({ content: parts }) }).transform((e) => e.message.content),
      ])
      .catch('')
      .parse(r.value),
  codex: (r) =>
    z
      .object({ payload: z.object({ content: parts }) })
      .transform((e) => e.payload.content)
      .catch('')
      .parse(r.value),
  pi: (r) =>
    z
      .object({ message: z.object({ content: parts }) })
      .transform((e) => e.message.content)
      .catch('')
      .parse(r.value),
  agy: (r) => r.text,
};

// hc types a message as `<hc from="<address> <name>">text</hc>`; anything else was typed at A's terminal.
function heard(kind: Kind, record: TranscriptRecord): Input {
  const text: string = textOf[kind](record);
  const wrapped: RegExpMatchArray | null = text.match(/<hc from="([^" ]+)[^"]*">([\s\S]*?)<\/hc>/);
  return wrapped === null ? { from: 'terminal', text: text.trim() } : { from: wrapped[1], text: wrapped[2].trim() };
}

const nonEmpty = (path: string): boolean => (statSync(path, { throwIfNoEntry: false })?.size ?? 0) > 0;

// The return path identifies the batch. Only the prompted address identifies its writer.
function reportOf(input: Input): Seat | undefined {
  return batch.seats.find(
    (s: Seat) =>
      (prompted(s) || s.state === 'reported') &&
      s.address === input.from &&
      input.text === reportLine(s.letter) &&
      nonEmpty(returnPath(s.letter)),
  );
}

function count(seat: Seat): void {
  if (seat.state !== 'reported') update(seat.letter, { state: 'reported', reason: null });
  unknown.delete(seat.letter);
}

// Reads A's input records after `position`: a counted report is recorded, anything else ends the call
// unless `reportsOnly` (records from before this call began, which A has already seen).
const timestamp = z.object({ timestamp: z.string() });
function scan(path: string, from: number | 'startup', reportsOnly: boolean): number {
  const kind: Kind = z.enum(['claude', 'codex', 'pi', 'agy']).parse(transcriptKind(path));
  const { records, next } = recordsFrom(path, from === 'startup' ? 0 : from);
  for (const record of records) {
    if (!inputSchema[kind].safeParse(record.value).success) continue;
    if (from === 'startup') {
      const time = timestamp.safeParse(record.value);
      if (!time.success || Date.parse(time.data.timestamp) < began) continue;
    }
    const input: Input = heard(kind, record);
    const seat: Seat | undefined = reportOf(input);
    if (seat !== undefined) count(seat);
    else if (!reportsOnly) finishWith('input', { input });
  }
  return next;
}

// --- seats.yaml ---

const seatsYaml: string = resolve(opts.chart, 'seats.yaml');
const entrySchema = z
  .object({
    seat: z.string(),
    address: z.string(),
    name: z.string().nullable(),
    recipe: recipeSchema,
    session: z.string(),
  })
  .passthrough();
type Entry = z.infer<typeof entrySchema>;
const recordSchema = z.object({ seats: z.array(entrySchema).default([]) }).passthrough();
const readRecord = (): z.infer<typeof recordSchema> =>
  recordSchema.parse(Bun.YAML.parse(readFileSync(seatsYaml, 'utf8')));
const latest = (letter: string): Entry | undefined =>
  readRecord()
    .seats.filter((e: Entry) => e.seat === letter)
    .at(-1);

// Open records A before the first exchange. Watch that file during discovery,
// then switch to the live lookup if the harness has changed conversations.
const recorded: Entry | undefined = latest('A');
const initial: string =
  process.env.PI_SESSION_FILE ?? (recorded?.address === door ? recorded.session : batch.transcript);
let progress: () => void = (): void => {};
let position: number = 0;
function watchInput(path: string): FSWatcher {
  return watch(dirname(path), () => {
    position = scan(path, position, false);
    progress();
  });
}
const early: FSWatcher | null = existsSync(initial) ? watchInput(initial) : null;
if (early !== null) position = transcriptEnd(initial);
const global: GlobalConfig = readGlobal();
const repo: Repo = await requireRepo(global, process.cwd());
const space: SpaceResolution = await repoSpace(repo);
if (!space.ok) throw new Error(space.reason);
const place: Place = { session: space.session, space: space.space.id };
const aTranscript: string = z
  .string({ message: `exchange.ts: A's transcript is unknown for ${door}; input cannot be watched` })
  .parse(await transcriptOf(place.session, door));
if (early === null || initial !== aTranscript) {
  early?.close();
  watchInput(aTranscript);
  position = scan(aTranscript, 'startup', false);
}
position = scan(aTranscript, position, false);
checkDeadline();

// --- send ---

type Spec =
  | { kind: 'start'; recipe: SlotConfig }
  | { kind: 'restart'; old: string; recipe: SlotConfig }
  | { kind: 'ask'; address: string; fresh: boolean };

function parseSpec(letter: string, spec: string): Spec {
  if (spec.startsWith('start:')) {
    const [harness, model, effort] = z
      .tuple([z.string().min(1), z.string().min(1), z.string().min(1)])
      .parse(spec.slice(6).split(','));
    return { kind: 'start', recipe: { harness, model, effort } };
  }
  if (spec.startsWith('restart:')) {
    const recorded: Recipe | undefined = latest(letter)?.recipe;
    if (recorded?.model === undefined || recorded.effort === undefined)
      throw new Error(`exchange.ts: no recorded recipe with model and effort for seat ${letter} in ${seatsYaml}`);
    return {
      kind: 'restart',
      old: spec.slice(8),
      recipe: { harness: recorded.harness, model: recorded.model, effort: recorded.effort },
    };
  }
  return spec.startsWith('fresh:')
    ? { kind: 'ask', address: spec.slice(6), fresh: true }
    : { kind: 'ask', address: spec, fresh: false };
}

function brief(letter: string, fresh: boolean, task: string, rule: string): string {
  return (
    [
      `You are slot ${letter}. Fresh context: ${fresh ? 'yes, you have done no earlier work in this chart' : 'no, you may hold earlier work from this chart'}.`,
      task.trim(),
      `Return: write your whole return to ${returnPath(letter)}, the exact return path for this task.`,
      'The body of your return names no seat letter, model or harness of its writer.',
      rule,
      `Report: once the return file is written, run \`hc send ${door} "${reportLine(letter)}"\` as your last step.`,
    ].join('\n\n') + '\n'
  );
}

async function column(args: string[]): Promise<void> {
  const ran: SpawnResult = await spawnCaptured(['herdr-consultant-column', ...args]);
  if (ran.code !== 0)
    console.error(
      JSON.stringify({ warning: 'herdr-consultant-column failed', args, code: ran.code, stderr: ran.stderr }),
    );
}

// A report counted while its delivery was still in flight stays counted.
const delivered = (letter: string): SeatState =>
  batch.seats.find((s: Seat) => s.letter === letter)?.state === 'reported' ? 'reported' : 'sent';

const createdAddresses = (): string[] =>
  batch.seats
    .filter((s: Seat) => s.created && s.address !== null && s.state !== 'dropped')
    .sort((a: Seat, b: Seat) => a.letter.localeCompare(b.letter))
    .map((s: Seat) => z.string().parse(s.address));

async function finishColumn(): Promise<void> {
  if (batch.column === undefined) return;
  await column([...(batch.column === 'restart' ? ['--restart'] : []), door, ...createdAddresses()]);
  save({ ...batch, column: undefined });
}

async function start(letter: string, recipe: SlotConfig): Promise<void> {
  update(letter, { state: 'starting', address: null });
  const started: Started | null = await startConsultant(
    global,
    repo,
    place,
    door,
    letter.toLowerCase(),
    recipe,
    prompt(letter),
  );
  const seat: Started = z.custom<Started>((v) => v !== null).parse(started);
  if (seat.outcome === 'confirmed')
    update(letter, { state: delivered(letter), address: seat.seat.address, name: seat.seat.name, turn: seat.turn });
  else if (seat.outcome === 'unconfirmed')
    update(letter, {
      address: seat.seat.address,
      name: seat.seat.name,
      reason: `start not confirmed: ${seat.screen.trim().slice(-400)}`,
    });
  else
    update(letter, {
      state: opts.mode === 'no' ? 'failed' : 'dropped',
      address: seat.seat.address,
      name: seat.seat.name,
      reason: `start failed: ${seat.screen.trim().slice(-400)}`,
    });
}

async function ask(letter: string, address: string): Promise<void> {
  update(letter, { state: 'sending' });
  const sent = await hcSend(place.session, address, prompt(letter));
  if (sent.started === false)
    update(letter, {
      state: opts.mode === 'no' ? 'failed' : 'dropped',
      reason: `send answered started: false (status ${sent.status})`,
    });
  else update(letter, { state: delivered(letter), turn: sent.turn });
}

async function send(): Promise<string> {
  const taskPath: string = z.string().parse(opts.task);
  const task: string = existsSync(taskPath) ? readFileSync(taskPath, 'utf8') : '';
  if (task.trim() === '')
    throw new Error(`exchange.ts: the shared task ${taskPath} is missing or empty; nothing written or started`);
  const rule: string | undefined = readFileSync(resolve(skill, 'assets/questions.md'), 'utf8')
    .split('\n\n')
    .find((p: string) => p.startsWith('A consultant reads process text by named section'));
  if (rule === undefined) throw new Error(`exchange.ts: no reading-rule paragraph in ${skill}/assets/questions.md`);
  if (unknown.size > 0) return 'unknown';
  const specs: { letter: string; spec: Spec }[] = opts.seat.map((arg: string) => {
    const [letter, spec] = z
      .tuple([z.string().regex(/^[B-Z]$/), z.string().min(1)])
      .parse([arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)]);
    return { letter, spec: parseSpec(letter, spec) };
  });
  const open = (letter: string): boolean => {
    const s: Seat | undefined = batch.seats.find((x: Seat) => x.letter === letter);
    return s === undefined || unsent(s);
  };
  const todo = specs.filter((s) => open(s.letter));
  const busy: string[] = [];
  for (const s of todo)
    if (s.spec.kind === 'ask') {
      const state: string | undefined = (await terminal(place.session, s.spec.address)).status?.state;
      if (state !== 'idle' && state !== 'done') busy.push(s.letter);
    }
  const seatOf = (s: { letter: string; spec: Spec }): Seat => {
    const entry: Entry | undefined = latest(s.letter);
    return s.spec.kind === 'ask'
      ? {
          letter: s.letter,
          address: s.spec.address,
          name: entry?.name ?? null,
          created: (entry?.name ?? null) !== null && entry?.address === s.spec.address,
          fresh: s.spec.fresh,
          recipe: entry?.recipe ?? null,
          turn: 0,
          state: busy.includes(s.letter) ? 'busy' : 'briefed',
          reason: busy.includes(s.letter) ? 'still working: nothing sent' : null,
        }
      : {
          letter: s.letter,
          address: s.spec.kind === 'restart' ? s.spec.old : null,
          name: null,
          created: true,
          fresh: true,
          recipe: s.spec.recipe,
          turn: 0,
          state: 'briefed',
          reason: null,
        };
  };
  checkDeadline();
  for (const s of todo) writeFileSync(briefPath(s.letter), brief(s.letter, seatOf(s).fresh, task, rule));
  save({
    ...batch,
    transcript: batch.transcript === '' ? aTranscript : batch.transcript,
    boundary: batch.transcript === '' ? position : batch.boundary,
    seats: [...batch.seats.filter((s: Seat) => !todo.some((t) => t.letter === s.letter)), ...todo.map(seatOf)].sort(
      (a: Seat, b: Seat) => a.letter.localeCompare(b.letter),
    ),
  });
  if (busy.length > 0) return 'check-in';
  const restarts = todo.flatMap(({ letter, spec }) => (spec.kind === 'restart' ? [{ letter, old: spec.old }] : []));
  const resuming: boolean = batch.column === 'restart';
  if (restarts.length > 0 && !resuming) {
    await column(['--save', door, ...createdAddresses()]);
    save({ ...batch, column: 'restart' });
  } else if (batch.column === undefined && todo.some((s) => s.spec.kind === 'start')) {
    save({ ...batch, column: 'plain' });
  }
  for (const { letter, old } of restarts) {
    checkDeadline();
    update(letter, { state: 'removing' });
    // An interruption can land between hc rm and recording its success.
    if (!resuming || (await terminalIfPresent(place.session, old)) !== null) await endTerminal(place.session, old);
    update(letter, { state: 'removed', address: null });
  }
  checkDeadline();
  await Promise.all(
    todo.map((s) => (s.spec.kind === 'ask' ? ask(s.letter, s.spec.address) : start(s.letter, s.spec.recipe))),
  );
  await finishColumn();
  const seats: Seat[] = batch.seats;
  if (seats.some(inFlight)) {
    unknown = new Set(seats.filter(inFlight).map((s: Seat) => s.letter));
    return 'unknown';
  }
  return seats.some((s: Seat) => s.state === 'failed') ? 'check-in' : 'sent';
}

// --- collect ---

const childSchema = z
  .object({ terminal: z.string(), status: z.string().nullable().optional(), turn: z.number().int().optional() })
  .passthrough();
const wakeSchema = z
  .object({ reason: z.string(), from: z.string().nullable().optional(), children: z.array(childSchema).default([]) })
  .passthrough();
type Child = z.infer<typeof childSchema>;

// One seat's news, from the wait (a door child) or hc get (a supplied consultant).
async function news(seat: Seat, status: string | null, turn: number | undefined): Promise<void> {
  if (settled(seat) || !prompted(seat) || inFlight(seat)) return;
  const stopped: boolean = status === 'idle' || status === 'done';
  if (stopped && turn !== undefined && turn <= seat.turn) return;
  if (stopped) {
    position = scan(aTranscript, position, false);
    const now: Seat = z
      .custom<Seat>((v) => v !== undefined)
      .parse(batch.seats.find((s: Seat) => s.letter === seat.letter));
    if (now.state === 'reported') return;
    if (now.state === 'nudged')
      return update(seat.letter, { state: 'dropped', reason: 'stopped twice without its return and report' });
    const ret: string = returnPath(seat.letter);
    const missing: string = nonEmpty(ret)
      ? `your report has not arrived: run \`hc send ${door} "${reportLine(seat.letter)}"\``
      : `your return file ${ret} is missing or empty and your report has not arrived: write the return, then run \`hc send ${door} "${reportLine(seat.letter)}"\``;
    checkDeadline();
    update(seat.letter, { state: 'nudging' });
    const sent = await hcSend(place.session, z.string().parse(seat.address), `You are slot ${seat.letter}. ${missing}`);
    return update(seat.letter, {
      state: delivered(seat.letter) === 'reported' ? 'reported' : 'nudged',
      turn: sent.turn,
    });
  }
  if (status === 'working') return;
  const hit: SeatState = status === 'blocked' ? 'blocked' : status === 'error' ? 'errored' : 'exited';
  if (opts.mode === 'no') {
    // A check-in describes the stop. Keep the delivery (including any nudge) on disk.
    finishWith('check-in', {}, { ...seat, state: hit, reason: `${hit} (status ${status})` });
  }
  update(seat.letter, { state: 'dropped', reason: `${hit} (status ${status})` });
}

async function supplied(): Promise<void> {
  for (const seat of batch.seats.filter((s: Seat) => !s.created && prompted(s) && !inFlight(s))) {
    const t = await terminal(place.session, z.string().parse(seat.address));
    const current: Seat = batch.seats.find((s: Seat) => s.letter === seat.letter)!;
    await news(current, t.state === 'finished' ? 'exited' : (t.status?.state ?? null), t.turn);
  }
}

// With no children, hc wait returns immediately. Wake on supplied terminals'
// status changes instead, including the snapshot to cover the subscription gap.
async function collectSupplied(): Promise<void> {
  const stream = follow(place.session, [], async (line: HcLine): Promise<void> => {
    if (!('terminals' in line)) {
      const event = line.params;
      if (!('terminal' in event) || !['status', 'turn', 'finished', 'lost'].includes(event.type)) return;
      if (!batch.seats.some((s: Seat) => !settled(s) && s.address === event.terminal)) return;
    }
    await supplied();
    progress();
  });
  stopWait = stream.stop;
  progress = (): void => {
    if (batch.seats.every(settled)) stream.stop();
  };
  await stream.ended;
  stopWait = null;
  if (!batch.seats.every(settled))
    throw new Error('exchange.ts: supplied consultant event stream ended before collection');
}

async function collect(): Promise<never> {
  if (opts.note !== undefined && !nonEmpty(opts.note) && !existsSync(resolve(slots, 'keys', `${opts.batch}.b64`)))
    throw new Error(`exchange.ts: A's note ${opts.note} is missing or empty`);
  if (batch.transcript === '') throw new Error(`exchange.ts: no batch state at ${statePath}; run send first`);
  // Reports that landed before this call, A's own earlier input aside.
  if (batch.transcript === aTranscript) scan(batch.transcript, batch.boundary, true);
  unknown = new Set(batch.seats.filter(inFlight).map((s: Seat) => s.letter));
  if (unknown.size > 0) finishWith('unknown');
  if (batch.seats.some(unsent)) finishWith('check-in');
  await finishColumn();
  await supplied();
  while (!batch.seats.every(settled)) {
    if (!batch.seats.some((s: Seat) => s.created && !settled(s))) {
      await collectSupplied();
      break;
    }
    const abort: AbortController = new AbortController();
    stopWait = (): void => abort.abort();
    const all: Promise<'done'> = new Promise((done) => {
      progress = (): void => {
        if (batch.seats.every(settled)) done('done');
      };
    });
    // The door's own identity: hc reports this terminal's children and messages typed into it.
    const waited: Promise<SpawnResult> = spawnCaptured(
      ['hc', 'wait', '--children', 'any', '--json', '--timeout', String(Math.ceil(opts.deadline + 10))],
      { signal: abort.signal, killSignal: 'SIGKILL', timeout: (opts.deadline + 20) * 1000 },
    );
    const woke: SpawnResult | 'done' = await Promise.race([waited, all]);
    abort.abort();
    stopWait = null;
    if (woke === 'done') break;
    position = scan(aTranscript, position, false);
    const wake = wakeSchema.parse(JSON.parse(woke.stdout));
    console.error(JSON.stringify({ wake }));
    if (wake.reason === 'message' && !batch.seats.some((s: Seat) => s.address === wake.from))
      finishWith('input', { input: { from: wake.from, text: '' } });
    for (const child of wake.children as Child[]) {
      const seat: Seat | undefined = batch.seats.find((s: Seat) => s.address === child.terminal);
      if (seat !== undefined) await news(seat, child.status ?? null, child.turn);
    }
    await supplied();
  }
  return finish();
}

async function finish(): Promise<never> {
  const record = readRecord();
  const known: Map<string, string> = new Map();
  const additions: Entry[] = [];
  const lookups: { letter: string; address: string; name: string | null; recipe: Recipe | null }[] = [
    { letter: 'A', address: door, name: null, recipe: latest('A')?.recipe ?? null },
    ...batch.seats.flatMap((s: Seat) =>
      s.address === null
        ? []
        : [{ letter: s.letter, address: s.address, name: s.created ? s.name : null, recipe: s.recipe }],
    ),
  ];
  for (const l of lookups) {
    const path: string | null = await transcriptOf(place.session, l.address);
    if (path === null) continue;
    known.set(l.letter, path);
    const last: Entry | undefined = record.seats.filter((e: Entry) => e.seat === l.letter).at(-1);
    if (last?.address === l.address && last.session === path) continue;
    const kind: Kind | null = transcriptKind(path);
    const recipe: Recipe | null = l.recipe ?? last?.recipe ?? (kind === null ? null : { harness: kind });
    if (recipe !== null) additions.push({ seat: l.letter, address: l.address, name: l.name, recipe, session: path });
  }
  if (additions.length > 0)
    writeFileSync(seatsYaml, Bun.YAML.stringify({ ...record, seats: [...record.seats, ...additions] }));
  const reported: Seat[] = batch.seats.filter((s: Seat) => s.state === 'reported');
  const dropped = batch.seats
    .filter((s: Seat) => s.state === 'dropped')
    .map((s: Seat) => ({ letter: s.letter, address: s.address ?? 'unknown', reason: s.reason ?? 'dropped' }));
  if (reported.length < 2)
    finishWith('collected', { returns: reported.map((s: Seat) => returnPath(s.letter)), dropped });
  const group = (path: string, letter: string, address: string): string[] => [
    path,
    letter,
    address,
    known.get(letter) ?? 'unknown',
  ];
  const relabel: SpawnResult = await spawnCaptured([
    process.execPath,
    resolve(import.meta.dir, 'relabel.ts'),
    slots,
    opts.batch,
    ...(opts.note === undefined ? [] : group(resolve(opts.note), 'A', door)),
    ...reported.flatMap((s: Seat) => group(returnPath(s.letter), s.letter, z.string().parse(s.address))),
  ]);
  if (relabel.code !== 0)
    throw new Error(`exchange.ts: relabel.ts failed (rerun collect to finish from its key): ${relabel.stderr}`);
  return finishWith('collected', { returns: relabel.stdout.split('\n').filter(Boolean), dropped });
}

const outcome: string = form === 'collect' ? 'sent' : await send();
if (form === 'send' || outcome !== 'sent') finishWith(outcome);
await collect();
