import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, relative, resolve, sep } from 'node:path';
import { z } from 'zod';
import {
  currentRepo,
  expandPath,
  globalHome,
  readGlobal,
  readRepo,
  requireRepo,
  seats,
  SeatIndexError,
  worktreeStore,
  type GlobalConfig,
  type Repo,
  type SlotConfig,
} from './config';
import {
  broadcastPending,
  findLeaf,
  hasLeafFolder,
  isParked,
  readInventory,
  repoInventory,
  RepoMismatchError,
  sourcePattern,
  type DeliveryError,
  type Inventory,
  type Leaf,
  type LeafFailure,
  type SeatRef,
  type State,
} from './state';
import { mergedSlugs, readLog, type LogRecord } from './log';
import { seedFiles } from './pull';
import { readTimings, type TimingEvent } from './timing';
import { mergeQueue, unmergedDeps, type QueueEntry } from './turn';
import { issueFolders } from './park';
import { gaps, readReadiness, type Gap, type Readiness } from './readiness';
import { readPaused } from './pause';
import { readStopped } from './stop';
import { readHostKept, readKept, type KeptEntry } from './reconcile';
import { currentLink, currentReleaseCommit, deployRecordPath, readDeployRecord } from './release';
import { landAlive, landUnit } from './land';
import { leafRoute, requiredSlots } from './routing';
import { lineRuns, type RunRecord } from './admission';
import { docGet, repoSpace, type SpaceResolution } from './hc';
import { expectedTabName } from './seat';
import { sessionBusEnv } from './scope';
import { spawnCaptured, type SpawnResult } from './shell';
import { forkTaken, lastEndMarker, provenanceLines, section, waitingCharts, type EndMarker } from './waiting';

type ScannedLeaf = Leaf & {
  missing: Gap[];
  seatSources: { a: string; b: string; c?: string; d?: string };
  resolved: { a: SlotConfig; b: SlotConfig; c?: SlotConfig; d?: SlotConfig };
};
type Scan =
  | {
      ok: true;
      repo: Repo;
      leaves: ScannedLeaf[];
      closed: Leaf[];
      parked: string[];
      log: LogRecord[];
      timings: TimingEvent[];
      queue: QueueEntry[];
      failures: LeafFailure[];
    }
  | { ok: false; repo: string; path: string; root: string; error: string };

class ReadinessError extends Error {}

function leafGaps(global: GlobalConfig, leaf: Leaf): Gap[] {
  try {
    const readiness: Readiness | null = readReadiness(leaf.path);
    return readiness === null ? [] : gaps(global, readiness);
  } catch (error) {
    throw new ReadinessError(error instanceof Error ? error.message : String(error));
  }
}

function scanRepo(name: string, registeredPath: string, global: GlobalConfig): Scan {
  let path: string = expandPath(registeredPath, globalHome());
  try {
    readdirSync(path);
    path = resolve(path, 'issues/config.yaml');
    const repo: Repo = readRepo(name, registeredPath);
    const open: string = resolve(repo.root, 'issues/open');
    const inventory: Inventory = repoInventory(repo, ['open', 'closed']);
    // Include closed leaves while their broadcast is pending, even though the owner already moved.
    const scanned = (leaf: Leaf): boolean => leaf.path.startsWith(open + sep) || broadcastPending(leaf.state);
    const closed: Leaf[] = inventory.leaves.filter((leaf) => !scanned(leaf));
    const leaves: ScannedLeaf[] = inventory.leaves.filter(scanned).map((leaf) => {
      path = resolve(leaf.path, 'readiness.yaml');
      const seat = seats(global, repo, leaf);
      return {
        ...leaf,
        missing: leafGaps(global, leaf),
        seatSources: seat.source,
        resolved: {
          a: seat.a,
          b: seat.b,
          ...(seat.c === undefined ? {} : { c: seat.c }),
          ...(seat.d === undefined ? {} : { d: seat.d }),
        },
      };
    });
    const failures: LeafFailure[] = [
      ...inventory.unreadable.map((failure) => ({
        path: resolve(failure.path, 'state.yaml'),
        error: failure.error,
      })),
      ...inventory.foreign.map((leaf) => ({
        path: resolve(leaf.path, 'state.yaml'),
        error: new RepoMismatchError(leaf.path, leaf.stored, repo.name).message,
      })),
      ...inventory.unknown,
    ];
    path = resolve(repo.root, 'issues/log.jsonl');
    const log: LogRecord[] = readLog(repo.root);
    const queue: QueueEntry[] = mergeQueue(global, repo, inventory.leaves, () => log);
    const timings: TimingEvent[] = readTimings(repo.root);
    return {
      ok: true,
      repo,
      leaves,
      closed,
      parked: issueFolders(repo.root, 'issues/parked'),
      log,
      timings,
      queue,
      failures,
    };
  } catch (error) {
    if (error instanceof SeatIndexError) path = error.file;
    if (
      error instanceof SeatIndexError ||
      error instanceof RepoMismatchError ||
      error instanceof ReadinessError ||
      error instanceof z.ZodError ||
      error instanceof SyntaxError ||
      (error instanceof Error && 'code' in error && typeof error.code === 'string' && /^E[A-Z]+$/.test(error.code))
    ) {
      return { ok: false, repo: name, path, root: expandPath(registeredPath, globalHome()), error: error.message };
    }
    throw error;
  }
}

const header: string[] = ['LEAF', 'PHASE', 'TIME', 'BLOCKED BY', 'NOTE', 'TURN'];

function clock(ms: number): string {
  const minutes: number = Math.max(0, Math.floor(ms / 60000));
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
}

// Each slug's first delivered seat prompt, when work on the leaf began.
function starts(timings: TimingEvent[]): Map<string, number> {
  return timings.reduce(
    (map, event) =>
      event.kind === 'prompt' && event.outcome === 'delivered'
        ? map.set(event.slug, Math.min(map.get(event.slug) ?? Infinity, Date.parse(event.ts)))
        : map,
    new Map<string, number>(),
  );
}

// When work on the leaf began: a direct leaf starts at creation since no seat prompt
// is ever delivered for it, a lifecycle leaf at its first delivered prompt.
export function leafStart(state: State, started: Map<string, number>): number | undefined {
  return state.direct === true ? Date.parse(state.created) : started.get(state.slug);
}

function note(state: State, now: number, seatSources: { a: string; b: string }): string {
  const busy: string[] =
    state.phase === 'failed' || state.phase === 'merged'
      ? []
      : (['A', 'B', 'C', 'D'] as const).flatMap((seat) => {
          const since: string | undefined = state.busy_since[seat];
          return since === undefined ? [] : [`busy ${seat} ${clock(now - Date.parse(since))}`];
        });
  const attemptsTotal: number = state.attempts.A + state.attempts.B + (state.attempts.C ?? 0) + (state.attempts.D ?? 0);
  const attempts: string[] =
    attemptsTotal > 0
      ? [
          `A:${state.attempts.A} B:${state.attempts.B}${state.attempts.C === undefined ? '' : ` C:${state.attempts.C}`}${state.attempts.D === undefined ? '' : ` D:${state.attempts.D}`}`,
        ]
      : [];
  const fixes: string[] = state.fix_rounds > 0 ? [`fix rounds ${state.fix_rounds}`] : [];
  const verdicts: string[] = Object.entries(state.verdict).map(([slot, value]) => `${slot}:${value}`);
  const verdict: string[] = verdicts.length > 0 ? [`verdict ${verdicts.join(' ')}`] : [];
  const done: string[] = state.done.length > 0 ? [`done ${state.done.join(' ')}`] : [];
  const prompt: string[] = (['A', 'B', 'C', 'D'] as const).flatMap((seat) => {
    const err: DeliveryError | undefined = state.delivery_error[seat];
    return err !== undefined && state.busy_since[seat] === undefined ? [`${seat} prompt ${err.code}`] : [];
  });
  const failed: string[] =
    state.phase === 'failed'
      ? [state.failure === undefined ? 'failed' : `failed ${state.failure.cause} ${state.failure.reason}`]
      : [];
  const indexNames: string[] = [seatSources.a, seatSources.b]
    .map((file) => basename(file))
    .filter((name) => name === 'ISSUE.md' || name === 'EPIC.md')
    .filter((name, index, all) => all.indexOf(name) === index);
  const land: string[] = state.phase === 'merge' && state.batch !== undefined ? ['land'] : [];
  const broadcast: string[] = broadcastPending(state) ? ['broadcast pending'] : [];
  return [
    ...failed,
    ...land,
    ...(state.harden?.dropped === undefined ? [] : [`D dropped ${JSON.stringify(state.harden.dropped)}`]),
    ...broadcast,
    ...done,
    ...prompt,
    ...attempts,
    ...fixes,
    ...verdict,
    ...busy,
    ...indexNames.map((name) => 'seats ' + name),
  ].join(' · ');
}

// The moment the leaf entered its current phase, from the last record into it.
function phaseEntry(log: LogRecord[], state: State): LogRecord | undefined {
  return log.findLast(({ record }) => record.slug === state.slug && record.to === state.phase);
}

// The command-owned land attempt when the leaf is in one.
function landAttempt(state: State): string | undefined {
  return state.phase === 'merge' && state.batch !== undefined ? state.batch.attempt : undefined;
}

function cells(
  leaf: ScannedLeaf,
  log: LogRecord[],
  start: number | undefined,
  now: number,
  indent: string,
  queue: Map<string, QueueEntry>,
  stopped: boolean,
  unnamed: boolean,
): string[] {
  const state: State = leaf.state;
  const last: LogRecord | undefined = phaseEntry(log, state);
  const end: number | undefined =
    state.phase !== 'merged' && state.phase !== 'failed'
      ? now
      : last === undefined
        ? undefined
        : Date.parse(last.record.ts);
  const time: string = start === undefined || end === undefined || end < start ? '-' : clock(end - start);
  const entry: QueueEntry | undefined = queue.get(state.slug);
  const detail: string = [note(state, now, leaf.seatSources), ...(unnamed ? ['tab unnamed'] : [])]
    .filter((part: string) => part !== '')
    .join(' · ');
  const turn: string =
    entry === undefined
      ? ''
      : `${entry.place === 1 ? 'holder' : entry.place}${entry.noRecord ? ' no merge record' : ''}`;
  return [
    `${indent}${state.slug}`,
    state.phase,
    time,
    state['blocked-by'].join(' '),
    stopped ? (detail === '' ? 'stopped' : `stopped; ${detail}`) : detail,
    turn,
  ];
}

function leafGroup(repo: Repo, leaf: Leaf): string[] {
  return relative(resolve(repo.root, 'issues'), leaf.path).split(sep).slice(1, -1);
}

function rows(scan: Scan & { ok: true }, now: number, stopped: Set<string>, unnamed: Set<string>): string[][] {
  const queue: Map<string, QueueEntry> = new Map(scan.queue.map((entry) => [entry.leaf.state.slug, entry]));
  const started: Map<string, number> = starts(scan.timings);
  let previous: string[] = [];
  return scan.leaves.flatMap((leaf) => {
    const groups: string[] = leafGroup(scan.repo, leaf);
    let shared: number = 0;
    while (shared < groups.length && shared < previous.length && groups[shared] === previous[shared]) shared++;
    const separator: string[][] = previous.length > 0 && shared < groups.length ? [['', '', '', '', '', '']] : [];
    previous = groups;
    // An open leaf waiting on an unmerged blocker is not in work: no running TIME and no busy note.
    // A failed or merged leaf keeps its frozen TIME.
    const waiting: boolean =
      leaf.state.phase !== 'failed' &&
      leaf.state.phase !== 'merged' &&
      unmergedDeps(scan.repo, leaf, scan.leaves).length > 0;
    return [
      ...separator,
      ...groups.slice(shared).map((group, offset) => [`${indent(shared + offset)}${group}`, '', '', '', '', '']),
      cells(
        waiting ? { ...leaf, state: { ...leaf.state, busy_since: {} } } : leaf,
        scan.log,
        waiting ? undefined : leafStart(leaf.state, started),
        now,
        indent(groups.length),
        queue,
        stopped.has(`${scan.repo.name}/${leaf.state.slug}`),
        unnamed.has(leaf.state.slug),
      ),
    ];
  });
}

function indent(depth: number): string {
  return `  ${'   '.repeat(depth)}`;
}

const colorEnabled: boolean =
  process.stdout.isTTY === true && (process.env.NO_COLOR ?? '') === '' && process.env.TERM !== 'dumb';

function paint(code: string, text: string): string {
  return colorEnabled && code !== '' && text !== '' ? `\x1b[${code}m${text}\x1b[0m` : text;
}

const phaseColor: Record<string, string> = {
  plan: '34',
  implement: '33',
  check: '35',
  merge: '32',
  failed: '31',
  parked: '2',
};

const stageColor: Record<string, string> = { 'handed off': '32', charting: '33', empty: '2' };

const lineColor: Record<string, string> = { running: '32', waiting: '33', ended: '2' };

function style(title: string, text: string, kind: 'header' | 'group' | 'leaf'): string {
  if (kind === 'header') return paint('2', text);
  if (title === 'LEAF' || title === 'CHART') return kind === 'group' ? paint('1', text) : text;
  if (title === 'PHASE') return paint(phaseColor[text.split('.')[0]] ?? '', text);
  if (title === 'STAGE') return paint(stageColor[text] ?? '', text);
  if (title === 'BLOCKED BY') return paint('2', text);
  if (title === 'STATE') return paint(lineColor[text.split(' ')[0]] ?? '', text);
  return text;
}

function wrap(text: string, width: number, separator: string): string[] {
  const lines: string[] = [];
  for (const token of text.split(separator)) {
    const last: string | undefined = lines.at(-1);
    if (last !== undefined && `${last}${separator}${token}`.length <= width)
      lines[lines.length - 1] = `${last}${separator}${token}`;
    else lines.push(token);
  }
  return lines;
}

function widths(titles: string[], lines: string[][]): number[] {
  const natural: number[] = titles.map((title, column) =>
    Math.max(title.length, ...lines.map((line) => line[column].length)),
  );
  const columns: number | undefined = process.stdout.isTTY === true ? process.stdout.columns : undefined;
  if (columns === undefined || titles !== header) return natural;
  const budget: number = columns - natural[0] - natural[1] - natural[2] - natural[5] - 10;
  const half: number = Math.floor(budget / 2);
  if (natural[3] + natural[4] <= budget || half < 16) return natural;
  const blocked: number = natural[3] <= half ? natural[3] : Math.max(half, budget - natural[4]);
  return [natural[0], natural[1], natural[2], blocked, budget - blocked, natural[5]];
}

function stacked(titles: string[], lines: string[][]): string[] {
  return lines.slice(1).flatMap((line) => {
    const kind: 'group' | 'leaf' = line[1] === '' ? 'group' : 'leaf';
    const pad: string = ' '.repeat(line[0].length - line[0].trimStart().length + 2);
    return [
      style(titles[0], line[0], kind),
      ...titles.slice(1).flatMap((title, offset) => {
        const text: string = line[offset + 1];
        return text === '' ? [] : [`${pad}${paint('2', title.toLowerCase())}  ${style(title, text, kind)}`];
      }),
    ];
  });
}

function render(titles: string[], lines: string[][]): string[] {
  const width: number[] = widths(titles, lines);
  const columns: number | undefined = process.stdout.isTTY === true ? process.stdout.columns : undefined;
  if (columns !== undefined && width.reduce((sum, w) => sum + w + 2, -2) > columns) return stacked(titles, lines);
  return lines.flatMap((line) => {
    const kind: 'header' | 'group' | 'leaf' = line[1] === titles[1] ? 'header' : line[1] === '' ? 'group' : 'leaf';
    const cell: string[][] = line.map((text, column) =>
      titles[column] === 'BLOCKED BY'
        ? wrap(text, width[column], ' ')
        : titles[column] === 'NOTE'
          ? wrap(text, width[column], ' · ')
          : [text],
    );
    const height: number = Math.max(...cell.map((part) => part.length));
    return Array.from({ length: height }, (_, row) =>
      titles
        .map((title, column) => {
          const text: string = cell[column][row] ?? '';
          return `${style(title, text, kind)}${' '.repeat(Math.max(0, width[column] - text.length))}`;
        })
        .join('  ')
        .trimEnd(),
    );
  });
}

const chartHeader: string[] = ['CHART', 'TAKEN', 'FOG', 'STAGE', 'AGE'];

// Shown only while a listed run waits: one block per repo, started runs first,
// then waiters by arrival. Arrival is not admission order (a land's own runs go
// first), so waiters carry no position.
function lineText(runs: RunRecord[], now: number): string[] {
  return [...new Set(runs.map((run) => run.repo))].flatMap((repo: string): string[] => [
    `  ${paint('1', repo)}`,
    ...runs
      .filter((run) => run.repo === repo)
      .map((run) => {
        const state: string = run.state === 'waiting' ? 'waiting' : run.state === 'ended' ? 'ended' : 'running';
        return `    ${paint(lineColor[state], state.padEnd(7))}  ${run.leaf} · ${run.check} · queued ${clock(now - Date.parse(run.since))} ago  ${paint('2', run.run)}`;
      }),
  ]);
}

function chartFolders(root: string): string[] {
  const store: string = resolve(root, 'issues/chart');
  if (!existsSync(store)) return [];
  if (existsSync(resolve(store, 'CHART.md'))) return [store];
  return readdirSync(store, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(resolve(store, entry.name, 'CHART.md')))
    .map((entry) => resolve(store, entry.name))
    .sort((a, b) => a.localeCompare(b));
}

export type Closing = { path: string; command: string | null };

// Leftover .closing markers: a close or its retry died between writing the
// marker and removing it after the move. The marker is inert once the owner
// sits in closed/ or a chart ended; nothing clears it automatically, so the
// report shows it for manual removal. An open owner's marker means completion
// is mid-retry and the command names the leaf to rerun.
function closingEntries(root: string): Closing[] {
  const entries: Closing[] = [];
  const closing = (folder: string): boolean => existsSync(resolve(folder, '.closing'));
  for (const owner of issueFolders(root, 'issues/closed')) {
    const folder: string = resolve(root, 'issues/closed', owner);
    if (closing(folder)) entries.push({ path: relative(root, folder), command: null });
  }
  for (const folder of chartFolders(root)) {
    if (folder === resolve(root, 'issues/chart')) continue;
    if (closing(folder)) entries.push({ path: relative(root, folder), command: null });
  }
  const open: string = resolve(root, 'issues/open');
  const owners: string[] =
    statSync(open, { throwIfNoEntry: false })?.isDirectory() === true ? issueFolders(root, 'issues/open') : [];
  for (const owner of owners) {
    const folder: string = resolve(open, owner);
    if (!closing(folder)) continue;
    const leaves: Leaf[] = readInventory(folder, open).leaves;
    const slug: string | undefined =
      leaves.find((leaf) => leaf.state.phase === 'merged')?.state.slug ?? leaves[0]?.state.slug;
    if (slug !== undefined) entries.push({ path: relative(root, folder), command: `akrogon next ${slug}` });
  }
  return entries;
}

function since(ms: number): string {
  const minutes: number = Math.max(0, Math.floor(ms / 60000));
  return minutes < 60
    ? `${minutes}m`
    : minutes < 1440
      ? `${Math.floor(minutes / 60)}h`
      : `${Math.floor(minutes / 1440)}d`;
}

function chartRow(folder: string, name: string, now: number): string[] {
  const chart: string = resolve(folder, 'CHART.md');
  const markdown: string = readFileSync(chart, 'utf8');
  const forks: string = resolve(folder, 'forks');
  const files: string[] = existsSync(forks) ? readdirSync(forks).filter((entry) => entry.endsWith('.md')) : [];
  const taken: number = files.filter((entry) => forkTaken(readFileSync(resolve(forks, entry), 'utf8'))).length;
  const fog: number = section(markdown, 'Fog').length;
  const stage: string = lastEndMarker(markdown)?.kind ?? (files.length + fog > 0 ? 'charting' : 'empty');
  return [`  ${name}`, `${taken}/${files.length}`, String(fog), stage, since(now - statSync(chart).mtimeMs)];
}

function chartRows(root: string, now: number): string[][] {
  const store: string = resolve(root, 'issues/chart');
  return chartFolders(root).map((folder) => chartRow(folder, folder === store ? 'chart' : basename(folder), now));
}

type Holders = { leaves: string[]; charts: string[]; ended: string[] };

function provenanceSources(intake: string): string[] {
  return [
    ...new Set(
      provenanceLines(intake).flatMap((line) => {
        const source: string | undefined = /^- GitHub: (\S+)/.exec(line)?.[1];
        return source !== undefined && sourcePattern.test(source) ? [source] : [];
      }),
    ),
  ];
}

// Owners come only from files that still act on a report: open or parked leaves, charts with no
// end marker, and held charts. Closed leaves and charts ended by Closed or Handed off are named
// on a no-owner line, never counted as owners.
function reportHolders(global: GlobalConfig, now: number): { holders: Map<string, Holders>; failures: LeafFailure[] } {
  const holders: Map<string, Holders> = new Map();
  const failures: LeafFailure[] = [];
  const add = (source: string, kind: keyof Holders, label: string): void => {
    const entry: Holders = holders.get(source) ?? { leaves: [], charts: [], ended: [] };
    entry[kind].push(label);
    holders.set(source, entry);
  };
  for (const [name, path] of Object.entries(global.repos).sort(([a], [b]) => a.localeCompare(b))) {
    const repo: Repo = readRepo(name, path);
    const inventory: Inventory = repoInventory(repo, ['open', 'parked', 'closed']);
    failures.push(
      ...inventory.unreadable,
      ...inventory.unknown,
      ...inventory.foreign.map((leaf) => ({
        path: leaf.path,
        error: new RepoMismatchError(leaf.path, leaf.stored, repo.name).message,
      })),
    );
    const area = (leaf: Leaf, folder: string): boolean =>
      leaf.path.startsWith(resolve(repo.root, 'issues', folder) + sep);
    for (const leaf of inventory.leaves)
      for (const source of leaf.state.sources ?? [])
        if (area(leaf, 'closed')) add(source, 'ended', `closed leaf ${name}/${leaf.state.slug}`);
        else add(source, 'leaves', `${area(leaf, 'parked') ? 'parked leaf' : 'leaf'} ${name}/${leaf.state.slug}`);
    for (const folder of chartFolders(repo.root)) {
      const intake: string = resolve(folder, 'INTAKE.md');
      if (!existsSync(intake)) continue;
      const chart: string = resolve(folder, 'CHART.md');
      const label: string = `${name}/${basename(folder)}`;
      const end: EndMarker | null = lastEndMarker(readFileSync(chart, 'utf8'));
      for (const source of provenanceSources(readFileSync(intake, 'utf8')))
        if (end?.kind === 'held') add(source, 'charts', `held chart ${label} ${since(now - statSync(chart).mtimeMs)}`);
        else if (end !== null) add(source, 'ended', `ended chart ${label}`);
        else add(source, 'charts', `chart ${label} ${since(now - statSync(chart).mtimeMs)}`);
    }
  }
  return { holders, failures };
}

function ownerText(holders: Holders | undefined): string {
  if (holders === undefined) return 'none';
  if (holders.leaves.length > 0) return holders.leaves.join(', ');
  if (holders.charts.length > 0) return holders.charts.join(', ');
  return `none: ${holders.ended.join(', ')}`;
}

export async function reportsCommand(): Promise<void> {
  const global: GlobalConfig = readGlobal();
  const now: number = Date.now();
  const current: Repo | null = await currentRepo(global, process.cwd());
  const { holders, failures } = reportHolders(global, now);
  for (const failure of failures) console.log(JSON.stringify({ unreadable: failure.path, error: failure.error }));
  for (const [name, path] of Object.entries(global.repos)
    .filter(([name]) => current === null || name === current.name)
    .sort(([a], [b]) => a.localeCompare(b))) {
    console.log(paint('1;4', name));
    const seeds: { path: string; source: string }[] = seedFiles(readRepo(name, path).root);
    if (seeds.length === 0) console.log('  no open reports');
    for (const { source } of seeds) console.log(`  ${source}  ${ownerText(holders.get(source))}`);
  }
  if (failures.length > 0) process.exitCode = 1;
}

type JsonLeaf = {
  harden_drop?: string;
  slug: string;
  group: string[];
  phase: string;
  phase_since: number | null;
  first_prompt: number | null;
  stopped: boolean;
  blocked_by: { slug: string; label: string }[];
  broadcast_pending: boolean;
  land: { alive: boolean; unit: string } | null;
  busy_since: { a: number | null; b: number | null; c?: number | null; d?: number | null };
  done: State['done'];
  attempts: State['attempts'];
  fix_rounds: number;
  verdict: State['verdict'];
  delivery_errors: {
    a: DeliveryError | null;
    b: DeliveryError | null;
    c?: DeliveryError | null;
    d?: DeliveryError | null;
  };
  failure: State['failure'] | null;
  missing: Gap[];
  attention: string[];
  waits_on: ('A' | 'B' | 'C' | 'D')[];
  worktree: string;
  plan: string;
  red: boolean;
  seats: {
    a: { harness: string; command: string; source: string };
    b: { harness: string; command: string; source: string };
    c?: { harness: string; command: string; source: string };
    d?: { harness: string; command: string; source: string };
  };
  history: string[];
};

type JsonRepo = {
  name: string;
  root: string;
  paused: boolean;
  error: string | null;
  unreadable: LeafFailure[];
  closing: Closing[];
  queue: { slug: string; place: number; no_record: boolean }[];
  kept: { path: string; reason: string }[];
  charts: string[][];
  parked: string[];
  leaves: JsonLeaf[];
};

type JsonEnvelope = {
  schema: 1;
  generated: number;
  red: number;
  watch: { folders: string[]; files: string[] };
  deploy: {
    failed: boolean;
    attempted: string | null;
    active: string | null;
    step: string | null;
    error: string | null;
  } | null;
  run: string | null;
  kept: { path: string; reason: string }[];
  merges: { repo: string; slug: string; merged: number | null; total_ms: number | null }[];
  repos: JsonRepo[];
};

function seatJson(global: GlobalConfig, seat: SlotConfig, source: string): JsonLeaf['seats']['a'] {
  return { harness: seat.harness, command: global.harnesses[seat.harness].split(' ')[0], source };
}

// Every raw blocked-by slug labelled the way unmergedDeps labels its blockers,
// plus 'merged' for an already satisfied dependency. A slug whose folder prune
// cut resolves as merged through its surviving to: merged row in log.jsonl.
function blockedBy(repo: Repo, state: State, leaves: Leaf[]): JsonLeaf['blocked_by'] {
  let merged: Set<string> | undefined;
  const byLog = (slug: string): boolean => {
    merged ??= mergedSlugs(repo.root);
    return merged.has(slug);
  };
  return state['blocked-by'].map((slug) => {
    const dependency: Leaf | undefined = leaves.find((leaf) => leaf.state.slug === slug);
    if (dependency !== undefined) return { slug, label: dependency.state.phase };
    if (isParked(repo, slug)) return { slug, label: 'parked' };
    if (hasLeafFolder(repo, slug)) return { slug, label: 'unreadable' };
    if (byLog(slug)) return { slug, label: 'merged' };
    return { slug, label: 'missing' };
  });
}

// The recorded facts that make this leaf need the operator; leaf.red is
// attention.length > 0 so the envelope, the panel dot and the board share one
// predicate. The prompt entries keep the note() condition: a recorded delivery
// error whose seat is not busy.
function leafAttention(
  leaf: ScannedLeaf,
  deps: JsonLeaf['blocked_by'],
  attempt: string | undefined,
  alive: boolean,
): string[] {
  const state: State = leaf.state;
  const facts: string[] = [];
  if (state.phase === 'failed')
    facts.push(state.failure === undefined ? 'failed' : `failed: ${state.failure.cause}: ${state.failure.reason}`);
  for (const gap of leaf.missing) facts.push(`missing ${gap.kind} ${gap.name}`);
  for (const seat of ['A', 'B', 'C', 'D'] as const) {
    const err: DeliveryError | undefined = state.delivery_error[seat];
    if (err !== undefined && state.busy_since[seat] === undefined) facts.push(`${seat} prompt ${err.code}`);
  }
  for (const dep of deps)
    if (dep.label === 'parked' || dep.label === 'missing' || dep.label === 'unreadable')
      facts.push(`waiting on ${dep.slug} (${dep.label})`);
  if (attempt !== undefined && !alive && state.batch?.recorded !== true) facts.push('merge job stopped');
  return facts;
}

async function leafJson(
  global: GlobalConfig,
  scan: Scan & { ok: true },
  leaf: ScannedLeaf,
  started: Map<string, number>,
  stopped: Set<string>,
  worktree: string,
): Promise<JsonLeaf> {
  const state: State = leaf.state;
  const entry: LogRecord | undefined = phaseEntry(scan.log, state);
  const attempt: string | undefined = landAttempt(state);
  const alive: boolean = attempt !== undefined && (await landAlive(attempt));
  const deps: JsonLeaf['blocked_by'] = blockedBy(scan.repo, state, [...scan.leaves, ...scan.closed]);
  const attention: string[] = leafAttention(leaf, deps, attempt, alive);
  // C shows beside A and B only where a C visit or recipe is in play (plan D7), so a
  // leaf that never charges C serializes no C key in the busy and delivery maps.
  const cRecipe: SlotConfig | undefined = leaf.resolved.c;
  const hasC: boolean =
    cRecipe !== undefined ||
    state.seat.C !== undefined ||
    state.busy_since.C !== undefined ||
    state.delivery_error.C !== undefined;
  const dRecipe: SlotConfig | undefined = leaf.resolved.d;
  const hasD: boolean =
    state.phase === 'harden' ||
    dRecipe !== undefined ||
    state.seat.D !== undefined ||
    state.busy_since.D !== undefined ||
    state.delivery_error.D !== undefined;
  return {
    slug: state.slug,
    group: leafGroup(scan.repo, leaf),
    harden_drop: state.harden?.dropped,
    phase: state.phase,
    phase_since: entry === undefined ? null : Date.parse(entry.record.ts),
    first_prompt: leafStart(state, started) ?? null,
    stopped: stopped.has(`${scan.repo.name}/${state.slug}`),
    blocked_by: deps,
    attention,
    waits_on: requiredSlots(state.phase, state.fix_rounds, leafRoute(state), state.c_recipe !== undefined).filter(
      (seat) => !state.done.includes(seat) && state.busy_since[seat] === undefined,
    ),
    broadcast_pending: broadcastPending(state),
    land: attempt === undefined ? null : { alive, unit: landUnit(attempt) },
    busy_since: {
      a: state.busy_since.A === undefined ? null : Date.parse(state.busy_since.A),
      b: state.busy_since.B === undefined ? null : Date.parse(state.busy_since.B),
      ...(hasC ? { c: state.busy_since.C === undefined ? null : Date.parse(state.busy_since.C) } : {}),
      ...(hasD ? { d: state.busy_since.D === undefined ? null : Date.parse(state.busy_since.D) } : {}),
    },
    done: state.done,
    attempts: state.attempts,
    fix_rounds: state.fix_rounds,
    verdict: state.verdict,
    delivery_errors: {
      a: state.delivery_error.A ?? null,
      b: state.delivery_error.B ?? null,
      ...(hasC ? { c: state.delivery_error.C ?? null } : {}),
      ...(hasD ? { d: state.delivery_error.D ?? null } : {}),
    },
    failure: state.failure ?? null,
    missing: leaf.missing,
    worktree,
    plan: resolve(leaf.path, 'plan.md'),
    red: attention.length > 0,
    seats: {
      a: seatJson(global, leaf.resolved.a, leaf.seatSources.a),
      b: seatJson(global, leaf.resolved.b, leaf.seatSources.b),
      ...(cRecipe === undefined
        ? {}
        : {
            c: seatJson(global, cRecipe, leaf.seatSources.c as string),
          }),
      ...(dRecipe === undefined
        ? {}
        : {
            d: seatJson(global, dRecipe, leaf.seatSources.d as string),
          }),
    },
    history: scan.log
      .filter(({ record }) => record.slug === state.slug)
      .slice(-10)
      .map((record) => record.text),
  };
}

async function jsonRepo(
  global: GlobalConfig,
  scan: Scan,
  paused: Set<string>,
  stopped: Set<string>,
  now: number,
): Promise<JsonRepo> {
  if (!scan.ok) {
    return {
      name: scan.repo,
      root: scan.root,
      paused: paused.has(scan.repo),
      error: scan.error,
      unreadable: [{ path: scan.path, error: scan.error }],
      closing: [],
      queue: [],
      kept: [],
      charts: [],
      parked: [],
      leaves: [],
    };
  }
  const store: string = worktreeStore(scan.repo);
  const started: Map<string, number> = starts(scan.timings);
  return {
    name: scan.repo.name,
    root: scan.repo.root,
    paused: paused.has(scan.repo.name),
    error: null,
    unreadable: scan.failures,
    closing: closingEntries(scan.repo.root),
    queue: scan.queue.map((entry) => ({
      slug: entry.leaf.state.slug,
      place: entry.place,
      no_record: entry.noRecord,
    })),
    kept: readKept(scan.repo).map((entry: KeptEntry) => ({ path: entry.path, reason: entry.reason })),
    charts: chartRows(scan.repo.root, now),
    parked: scan.parked,
    leaves: await Promise.all(
      scan.leaves.map((leaf) => leafJson(global, scan, leaf, started, stopped, resolve(store, leaf.state.slug))),
    ),
  };
}

// Slugs of leaves whose recorded tab is in the herdr-app document under another name than expected.
async function unnamedTabs(repo: Repo, leaves: Leaf[]): Promise<Set<string>> {
  const space: SpaceResolution = await repoSpace(repo);
  if (!space.ok) return new Set();
  const names: Map<string, string> = new Map(
    (await docGet(space.session)).spaces.flatMap((s) => s.tabs.map((tab): [string, string] => [tab.id, tab.name])),
  );
  return new Set(
    leaves
      .filter((leaf: Leaf) => {
        const name: string | undefined = leaf.state.tab === undefined ? undefined : names.get(leaf.state.tab);
        return name !== undefined && name !== expectedTabName(leaf.state);
      })
      .map((leaf: Leaf) => leaf.state.slug),
  );
}

async function listenerLine(): Promise<string> {
  const result: SpawnResult = await spawnCaptured(['systemctl', '--user', 'is-active', 'akrogon-listener.service'], {
    env: sessionBusEnv(),
  });
  return `Listener: ${result.code === 0 ? 'live' : 'down'}`;
}

export async function statusCommand(
  slug: string | undefined,
  charts: boolean = false,
  json: boolean = false,
): Promise<void> {
  const global: GlobalConfig = readGlobal();
  const paused: Set<string> = readPaused();
  const stopped: Set<string> = readStopped();
  if (slug !== undefined) {
    const repo: Repo = await requireRepo(global, process.cwd());
    const inventory: Inventory = repoInventory(repo, ['open', 'closed']);
    const invalidRoot: LeafFailure | undefined = inventory.unreadable.find((failure) =>
      ['open', 'closed'].some((area) => failure.path === resolve(repo.root, 'issues', area)),
    );
    if (invalidRoot !== undefined) throw new Error(invalidRoot.error);
    const leaf: Leaf = findLeaf(repo, slug);
    const flagged: LeafFailure | undefined = inventory.unreadable.find((failure) => failure.path === leaf.path);
    if (flagged !== undefined) throw new Error(flagged.error);
    const log: LogRecord[] = readLog(repo.root)
      .filter(({ record }) => record.slug === slug)
      .slice(-10);
    const missing: Gap[] = leafGaps(global, leaf);
    console.log(Bun.YAML.stringify(leaf.state, null, 2).trimEnd());
    if (paused.has(repo.name)) console.log(`paused: ${repo.name}`);
    if (stopped.has(`${repo.name}/${slug}`)) console.log(`stopped: ${repo.name}/${slug}`);
    const attempt: string | undefined = landAttempt(leaf.state);
    if (attempt !== undefined)
      console.log(`land ${(await landAlive(attempt)) ? 'alive' : 'dead'}: ${landUnit(attempt)}`);
    if (broadcastPending(leaf.state)) console.log(`broadcast pending: ${repo.name}/${slug}`);
    if ((await unnamedTabs(repo, [leaf])).size > 0) console.log(`tab unnamed: ${leaf.state.tab}`);
    for (const entry of readKept(repo)) console.log(`Kept: ${entry.path} — ${entry.reason}`);
    for (const entry of readHostKept()) console.log(`Kept: ${entry.path} — ${entry.reason}`);
    for (const gap of missing)
      console.log(`Missing: ${repo.name}/${slug} ${gap.kind} ${gap.name} in ${gap.holder}: ${gap.steps}`);
    console.log('History:');
    console.log(log.length === 0 ? 'unavailable' : log.map((entry) => entry.text).join('\n'));
    console.log(resolve(leaf.path, 'plan.md'));
    if (leaf.state.direct === true) {
      const ref = (slot: 'A' | 'B'): string | undefined => {
        const seat: SeatRef | undefined = leaf.state.seat[slot];
        return seat === undefined ? undefined : `${seat.session}/${seat.address}`;
      };
      console.log('Seats:');
      console.log(Bun.YAML.stringify({ a: ref('A'), b: ref('B') }, null, 2).trimEnd());
    } else {
      const resolved: {
        a: SlotConfig;
        b: SlotConfig;
        c?: SlotConfig;
        d?: SlotConfig;
        source: { a: string; b: string; c?: string; d?: string };
      } = seats(global, repo, leaf);
      const cRecipe: SlotConfig | undefined = resolved.c;
      const dRecipe: SlotConfig | undefined = resolved.d;
      console.log('Seats for the next agent start:');
      console.log(
        Bun.YAML.stringify(
          {
            a: { ...resolved.a, source: resolved.source.a },
            b: { ...resolved.b, source: resolved.source.b },
            ...(cRecipe === undefined ? {} : { c: { ...cRecipe, source: resolved.source.c } }),
            ...(dRecipe === undefined ? {} : { d: { ...dRecipe, source: resolved.source.d } }),
          },
          null,
          2,
        ).trimEnd(),
      );
    }
    return;
  }
  const now: number = Date.now();
  const current: Repo | null = json ? null : await currentRepo(global, process.cwd());
  const scans: Scan[] = Object.entries(global.repos)
    .sort(([a], [b]) => a.localeCompare(b))
    .filter(([name]) => current === null || name === current.name)
    .map(([name, path]) => scanRepo(name, path, global));
  if (json) {
    const home: string = globalHome();
    const deploy: ReturnType<typeof readDeployRecord> = readDeployRecord();
    const repos: JsonRepo[] = await Promise.all(scans.map((scan) => jsonRepo(global, scan, paused, stopped, now)));
    const merges: JsonEnvelope['merges'] = scans
      .filter((scan): scan is Scan & { ok: true } => scan.ok)
      .flatMap((scan) => {
        const started: Map<string, number> = starts(scan.timings);
        return [...scan.leaves, ...scan.closed]
          .filter((leaf) => leaf.state.phase === 'merged')
          .map((leaf) => {
            const record: LogRecord | undefined = scan.log.findLast(
              ({ record }) => record.slug === leaf.state.slug && record.to === 'merged',
            );
            const merged: number | null = record === undefined ? null : Date.parse(record.record.ts);
            const first: number | undefined = leafStart(leaf.state, started);
            return {
              repo: scan.repo.name,
              slug: leaf.state.slug,
              merged,
              total_ms: merged === null || first === undefined ? null : merged - first,
            };
          });
      })
      .sort((a, b) => (b.merged ?? 0) - (a.merged ?? 0))
      .slice(0, 5);
    const runs: RunRecord[] = lineRuns();
    const run: string | null = runs.some((record) => record.state === 'waiting')
      ? ['run line (one queue per repo)', ...lineText(runs, now)].join('\n')
      : null;
    const leafReds: number = repos.reduce((sum, repo) => sum + repo.leaves.filter((leaf) => leaf.red).length, 0);
    const unreadables: number = repos.reduce((sum, repo) => sum + repo.unreadable.length, 0);
    const envelope: JsonEnvelope = {
      schema: 1,
      generated: now,
      red: leafReds + unreadables + (deploy !== null && !deploy.ok ? 1 : 0),
      watch: {
        folders: [
          ...Object.keys(global.repos)
            .sort((a, b) => a.localeCompare(b))
            .map((name) => resolve(expandPath(global.repos[name], home), 'issues')),
          resolve(home, 'runs'),
        ],
        files: [
          resolve(home, 'config.yaml'),
          resolve(home, 'paused.yaml'),
          resolve(home, 'stopped.yaml'),
          resolve(home, 'reconcile-host.json'),
          deployRecordPath(),
          currentLink(),
        ],
      },
      deploy:
        deploy === null
          ? null
          : {
              failed: !deploy.ok,
              attempted: deploy.attempted ?? null,
              active: currentReleaseCommit(),
              step: deploy.step ?? null,
              error: deploy.error ?? null,
            },
      run,
      kept: readHostKept().map((entry: KeptEntry) => ({ path: entry.path, reason: entry.reason })),
      merges,
      repos,
    };
    console.log(JSON.stringify(envelope));
    if (scans.some((scan) => !scan.ok || scan.failures.length > 0)) process.exitCode = 1;
    return;
  }
  for (const scan of scans) {
    if (!scan.ok) console.log(JSON.stringify({ unreadable: scan.repo, path: scan.path, error: scan.error }));
    else
      for (const failure of scan.failures)
        console.log(JSON.stringify({ unreadable: scan.repo.name, path: failure.path, error: failure.error }));
  }
  const deploy: ReturnType<typeof readDeployRecord> = readDeployRecord();
  const active: string | null = currentReleaseCommit();
  if (deploy !== null && !deploy.ok && deploy.attempted !== undefined)
    console.log(
      `deploy failed: attempted ${deploy.attempted.slice(0, 12)}, active ${active?.slice(0, 12) ?? 'none'}, step ${deploy.step ?? 'unknown'}: ${(deploy.error ?? '').replaceAll('\n', ' ').slice(0, 120)}`,
    );
  for (const scan of scans) {
    if (scan.ok) {
      for (const leaf of scan.leaves.filter((leaf) => leaf.state.phase === 'failed'))
        console.log(`Failed: ${scan.repo.name}/${leaf.state.slug}`);
    }
  }
  for (const scan of scans) {
    if (scan.ok) {
      for (const leaf of scan.leaves.filter((leaf) => leaf.state.phase !== 'merged')) {
        for (const gap of leaf.missing)
          console.log(
            `Missing: ${scan.repo.name}/${leaf.state.slug} ${gap.kind} ${gap.name} in ${gap.holder}: ${gap.steps}`,
          );
      }
    }
  }
  for (const scan of scans) {
    if (scan.ok)
      for (const entry of closingEntries(scan.repo.root))
        console.log(`Closing: ${entry.path}${entry.command === null ? '' : `: run ${entry.command}`}`);
  }
  console.log(await listenerLine());
  for (const scan of scans) {
    const name: string = scan.ok ? scan.repo.name : scan.repo;
    const root: string = scan.ok ? scan.repo.root : scan.root;
    const waiting: string[] = charts ? [] : waitingCharts(root);
    if (!scan.ok && waiting.length === 0) continue;
    console.log(paint('1;4', paused.has(name) ? `${name} (paused)` : name));
    if (charts) {
      const lines: string[][] = chartRows(root, now);
      if (lines.length > 0)
        console.log(render(chartHeader, [['  CHART', ...chartHeader.slice(1)], ...lines]).join('\n'));
      else console.log('  no charts');
      continue;
    }
    if (waiting.length > 0) console.log(`  waiting steps: ${waiting.join(', ')}`);
    if (!scan.ok) continue;
    const parked: string[][] = scan.parked.map((name) => [`${indent(0)}${name}`, 'parked', '', '', '', '']);
    const separator: string[][] = scan.leaves.length > 0 && parked.length > 0 ? [['', '', '', '', '', '']] : [];
    const lines: string[][] = [
      ...rows(scan, now, stopped, await unnamedTabs(scan.repo, scan.leaves)),
      ...separator,
      ...parked,
    ];
    if (lines.length > 0) console.log(render(header, [['  LEAF', ...header.slice(1)], ...lines]).join('\n'));
    else if (scan.failures.length === 0) console.log('  no open leaves');
  }
  const runs: RunRecord[] = lineRuns().filter((run) => current === null || run.repo === current.name);
  if (runs.some((run) => run.state === 'waiting')) {
    console.log(paint('1;4', 'run line (one queue per repo)'));
    console.log(lineText(runs, now).join('\n'));
  }
  if (scans.some((scan) => !scan.ok || scan.failures.length > 0)) process.exitCode = 1;
}
