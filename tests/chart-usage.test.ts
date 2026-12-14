import { expect, test } from 'bun:test';
import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { spawnCaptured, type SpawnResult } from '../src/shell';
import { registerTemp } from './helpers';

const script: string = resolve(import.meta.dir, '../skills/chart-issues/scripts/chart-usage.ts');
const fixtures: string = resolve(import.meta.dir, 'fixtures/chart-usage');
const opened: string = '2026-10-06T16:34:47.701Z';
const until: string = '2026-10-06T20:16:00Z';

type RunResult = { code: number; stdout: string; stderr: string };

type Seat = { seat: string; harness: string; session: string };
type SpanEntry = { from: string; to?: string };

type World = {
  chart: string;
  parent: string;
  chartDir: (name: string) => string;
  putSeats: (chart: string, seats: Seat[], openedAt?: string, spans?: SpanEntry[]) => void;
  putTranscript: (harness: string, session: string, file: string) => void;
  putSubagents: (session: string, folder: string) => void;
  run: (...args: string[]) => Promise<RunResult>;
  clean: () => void;
};

function setup(): World {
  const dir: string = registerTemp(mkdtempSync(resolve(tmpdir(), 'chart-usage-')));
  const parent: string = resolve(dir, 'charts');
  const chart: string = resolve(parent, 'c1');
  const claudeHome: string = resolve(dir, 'claude-home');
  const codexHome: string = resolve(dir, 'codex-home');
  mkdirSync(chart, { recursive: true });
  mkdirSync(resolve(claudeHome, 'projects'), { recursive: true });
  mkdirSync(resolve(codexHome, 'sessions'), { recursive: true });
  const transcriptPath = (harness: string, session: string): string =>
    harness === 'claude'
      ? resolve(claudeHome, 'projects', `proj-${session}`, `${session}.jsonl`)
      : harness === 'codex'
        ? resolve(codexHome, 'sessions', '2026', '10', '06', `rollout-2026-10-06T00-00-00-${session}.jsonl`)
        : session.startsWith('/')
          ? session
          : resolve(dir, 'missing', `${session}.jsonl`);
  return {
    chart,
    parent,
    chartDir: (name: string): string => {
      const d: string = resolve(parent, name);
      mkdirSync(d, { recursive: true });
      return d;
    },
    // seats.yaml entries as the door writes them (plan D10): hc address, name (null for A and supplied
    // seats), launch recipe and `session` as the transcript path; claude and codex transcripts sit where
    // putTranscript copies them, any other non-path session under missing/.
    putSeats: (c: string, seats: Seat[], openedAt: string = opened, spans?: SpanEntry[]): void => {
      const lines: string[] = [`opened: '${openedAt}'`];
      if (seats.length === 0) lines.push('seats: []');
      else lines.push('seats:');
      seats.forEach((s: Seat, i: number) =>
        lines.push(
          `  - seat: ${s.seat}`,
          `    address: t${i + 1}`,
          s.seat === 'A' ? '    name: null' : `    name: ak-slot-${s.seat.toLowerCase()}`,
          '    recipe:',
          `      harness: ${s.harness}`,
          ...(s.seat === 'A' ? [] : ['      model: fixture-model', '      effort: low']),
          `    session: ${transcriptPath(s.harness, s.session)}`,
        ),
      );
      if (spans !== undefined) {
        lines.push('spans:');
        for (const sp of spans) {
          lines.push(`  - from: '${sp.from}'`);
          if (sp.to !== undefined) lines.push(`    to: '${sp.to}'`);
        }
      }
      writeFileSync(resolve(c, 'seats.yaml'), lines.join('\n') + '\n');
    },
    putTranscript: (harness: string, session: string, file: string): void => {
      const target: string = transcriptPath(harness, session);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(resolve(fixtures, file), target);
    },
    // claude keeps a session's subagent transcripts in <session folder>/<session>/subagents/
    putSubagents: (session: string, folder: string): void => {
      const target: string = resolve(dirname(transcriptPath('claude', session)), session, 'subagents');
      mkdirSync(dirname(target), { recursive: true });
      cpSync(resolve(fixtures, folder), target, { recursive: true });
    },
    run: async (...args: string[]): Promise<RunResult> => {
      const { stdout, stderr, code }: SpawnResult = await spawnCaptured([process.execPath, script, ...args], {
        env: { ...process.env, CLAUDE_CONFIG_DIR: claudeHome, CODEX_HOME: codexHome },
      });
      return { code, stdout, stderr };
    },
    clean: (): void => rmSync(dir, { recursive: true, force: true }),
  };
}

test('writes USAGE.md, counts transcripts exactly, prints summary and outcome done', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [
      { seat: 'A', harness: 'claude', session: 'claude-A' },
      { seat: 'B', harness: 'codex', session: 'codex-B' },
    ]);
    w.putTranscript('claude', 'claude-A', 'claude/claude-A.jsonl');
    w.putTranscript('codex', 'codex-B', 'codex/rollout-B.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    expect(r.stderr).toBe('');
    const lines: string[] = r.stdout.trimEnd().split('\n');
    expect(lines).toHaveLength(2);
    const summary: string = lines[0];
    expect(summary).toContain('operator wait 99.4 min');
    expect(summary).toContain('operator turns 20');
    expect(summary).toMatch(/A=\d+/);
    expect(summary).toMatch(/B=\d+/);
    expect(lines[1]).toBe('outcome done');
    // a claude seat with no subagent folder counts zero subagent usage; a codex seat names it unmeasured
    expect(summary).toContain('A=268671 (subagents 0)');
    expect(summary).toContain('B=49427 (subagents unmeasured)');
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md.split('\n')[0]).toBe(summary);
    expect(md).not.toContain('subagent usage is not counted');
    const aSub: string = md
      .split('\n\n')
      .find((s: string) => s.startsWith('seat A'))!
      .split('\n')
      .find((l: string) => l.startsWith('  subagents'))!;
    for (const pair of [
      'calls 0',
      'input_tokens 0',
      'cache_read_input_tokens 0',
      'cache_creation_input_tokens 0',
      'output_tokens 0',
    ])
      expect(aSub).toContain(pair);
    const bSub: string[] = md
      .split('\n\n')
      .find((s: string) => s.startsWith('seat B'))!
      .split('\n')
      .filter((l: string) => l.startsWith('  subagents'));
    expect(bSub).toEqual(['  subagents unmeasured (codex)']);
    // seat A: streamed records with one message.id count once (152 messages, not 346 records)
    expect(md).toContain('seat A');
    expect(md).toContain('harness claude');
    expect(md).toContain('claude-fable-5-1');
    expect(md).toContain('effort high');
    expect(md).toContain('turns 19');
    expect(md).toContain('calls 151');
    expect(md).toContain('working minutes 99.4');
    expect(md).toContain('output_tokens 268671');
    expect(md).toContain('input_tokens 324');
    expect(md).toContain('cache_read_input_tokens 19653997');
    expect(md).toContain('cache_creation_input_tokens 635593');
    expect(md).not.toContain('calls 346');
    // seat B: codex counters read as differences, never summed
    expect(md).toContain('seat B');
    expect(md).toContain('harness codex');
    expect(md).toContain('gpt-6.1-sol');
    expect(md).toContain('effort medium');
    expect(md).toContain('turns 19');
    expect(md).toContain('input_tokens 12716484');
    expect(md).toContain('cached_input_tokens 12255616');
    expect(md).toContain('output_tokens 49427');
    expect(md).toContain('reasoning_output_tokens 9681');
    // required rows and labels
    expect(md).toContain('first turn in window');
    expect(md).toContain('operator turns');
    expect(md).toContain('incomplete');
    // no transcript text leaks into stdout or USAGE.md
    expect(r.stdout).not.toContain('USAGE_LEAK_MARKER');
    expect(md).not.toContain('USAGE_LEAK_MARKER');
    // nothing else written into the chart folder
    expect(readdirSync(w.chart).sort()).toEqual(['USAGE.md', 'seats.yaml']);
  } finally {
    w.clean();
  }
});

test('USAGE.md states the required limits', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-A' }]);
    w.putTranscript('claude', 'claude-A', 'claude/claude-A.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    for (const fragment of [/tokens|token/, /not.*(dollar|cost)/i, /whole-session|whole session/i, /subagent/i]) {
      expect(md).toMatch(fragment);
    }
    // opening reply was split by compaction -> not-whole-map note on the first-turn row
    const firstRow: string = md.split('\n').find((l: string) => l.includes('first turn in window'))!;
    expect(firstRow).toMatch(/whole map/);
  } finally {
    w.clean();
  }
});

test('Codex door associates operator messages with completed turns and excludes injected context', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'A', harness: 'codex', session: 'codex-B' }]);
    w.putTranscript('codex', 'codex-B', 'codex/rollout-B.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T16:49:30Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md).toContain('operator turns 2');
    expect(md).toContain('operator wait 8.5 min');
    const rows: string[] = md.split('\n').filter((line: string) => line.startsWith('  2026'));
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('2026-10-06T16:35:54.647Z 8.5 min');
    expect(rows[1]).toContain('2026-10-06T16:49:09.345Z incomplete');
    expect(md).not.toContain('USAGE_LEAK_MARKER');
  } finally {
    w.clean();
  }
});

test('operator rows use seat A when the peer is recorded first', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [
      { seat: 'B', harness: 'codex', session: 'codex-B' },
      { seat: 'A', harness: 'claude', session: 'claude-A' },
    ]);
    w.putTranscript('claude', 'claude-A', 'claude/claude-A.jsonl');
    w.putTranscript('codex', 'codex-B', 'codex/rollout-B.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md).toContain('operator wait 99.4 min');
    expect(md).toContain('operator turns 20');
    expect(md).toContain('A=268671');
    expect(md).toContain('B=49427');
  } finally {
    w.clean();
  }
});

test('second run replaces USAGE.md and prints sibling first lines sorted', async (): Promise<void> => {
  const w: World = setup();
  try {
    const sibA: string = w.chartDir('a-sib');
    writeFileSync(resolve(sibA, 'USAGE.md'), 'sib-a summary line\nrest\n');
    const sibZ: string = w.chartDir('z-sib');
    writeFileSync(resolve(sibZ, 'USAGE.md'), 'sib-z summary line\nrest\n');
    w.chartDir('no-usage');
    writeFileSync(resolve(w.parent, 'stray-file'), 'x');
    w.putSeats(w.chart, []);
    const r1: RunResult = await w.run(w.chart);
    expect(r1.code).toBe(0);
    const lines1: string[] = r1.stdout.trimEnd().split('\n');
    expect(lines1[1]).toBe('sib-a summary line');
    expect(lines1[2]).toBe('sib-z summary line');
    expect(lines1[3]).toBe('outcome partial');
    expect(readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8')).toContain('usage unmeasured');
    writeFileSync(resolve(w.chart, 'USAGE.md'), 'stale content\n');
    const r2: RunResult = await w.run(w.chart);
    expect(r2.code).toBe(0);
    const lines2: string[] = r2.stdout.trimEnd().split('\n');
    expect(lines2[0]).toBe(lines1[0]);
    expect(readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8')).not.toContain('stale');
    expect(readdirSync(w.chart).sort()).toEqual(['USAGE.md', 'seats.yaml']);
  } finally {
    w.clean();
  }
});

test('two sessions of one seat are added and an ended session shows whole-session dollars', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [
      { seat: 'A', harness: 'claude', session: 'claude-A' },
      { seat: 'A', harness: 'claude', session: 'claude-A2' },
    ]);
    w.putTranscript('claude', 'claude-A', 'claude/claude-A.jsonl');
    w.putTranscript('claude', 'claude-A2', 'claude/claude-A2.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md).toContain('calls 152');
    expect(md).toContain('output_tokens 268861');
    expect(md).toContain('input_tokens 339');
    expect(md).toContain('totalCostUSD 1.2345');
    expect(md).toMatch(/whole[- ]session/i);
    expect(md).toContain('fixture-model-9');
    expect(md).toMatch(/effort.*max/);
    // A2 recorded only one first-turn row (first session only)
    expect(md.split('\n').filter((l: string) => l.includes('first turn in window'))).toHaveLength(1);
    expect(r.stdout.trimEnd().split('\n').at(-1)).toBe('outcome done');
    // records after until are excluded: rerun with an earlier window drops A2
    const r2: RunResult = await w.run(w.chart, '2026-10-06T19:00:00Z');
    const md2: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md2).not.toContain('totalCostUSD');
  } finally {
    w.clean();
  }
});

test('records outside the window are excluded on both sides', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'B', harness: 'codex', session: 'codex-diff' }], '2026-10-06T10:30:00Z');
    w.putTranscript('codex', 'codex-diff', 'codex/codex-diff.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    // diff of last in-window counter minus pre-window baseline, never a sum
    expect(md).toContain('input_tokens 660');
    expect(md).toContain('cached_input_tokens 260');
    expect(md).toContain('output_tokens 130');
    expect(md).toContain('reasoning_output_tokens 30');
    expect(md).toContain('turns 2');
    expect(md).not.toContain('1180');
    // widen the window: the post-until records join
    const r2: RunResult = await w.run(w.chart, '2026-10-06T12:01:00Z');
    const md2: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md2).toContain('output_tokens 240');
  } finally {
    w.clean();
  }
});

test('a codex counter reset marks the seat usage unmeasured and partial', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [
      { seat: 'A', harness: 'claude', session: 'claude-A' },
      { seat: 'C', harness: 'codex', session: 'codex-reset' },
    ]);
    w.putTranscript('claude', 'claude-A', 'claude/claude-A.jsonl');
    w.putTranscript('codex', 'codex-reset', 'codex/codex-reset.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    expect(r.stdout.trimEnd().split('\n').at(-1)).toBe('outcome partial');
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    const row: string = md.split('\n').find((l: string) => l.includes('seat C'))!;
    expect(row).toContain('usage unmeasured');
    expect(row).toMatch(/reset|decreas|counter/i);
    // seat A still measured
    expect(md).toContain('calls 151');
  } finally {
    w.clean();
  }
});

test('a counter reset wholly inside the window is reported instead of losing earlier usage', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'A', harness: 'codex', session: 'codex-reset' }], '2026-10-06T10:00:00Z');
    w.putTranscript('codex', 'codex-reset', 'codex/codex-reset.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    expect(r.stdout.trimEnd().split('\n').at(-1)).toBe('outcome partial');
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md).toContain('usage unmeasured');
    expect(md).toContain('counter reset');
    expect(md).not.toContain('output_tokens 50');
  } finally {
    w.clean();
  }
});

test('unmeasured seats name the file or field; other seats still measure', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [
      { seat: 'A', harness: 'claude', session: 'claude-A' },
      { seat: 'D', harness: 'claude', session: 'claude-missing' },
      { seat: 'F', harness: 'watson', session: 'watson-1' },
      { seat: 'G', harness: 'claude', session: 'claude-broken' },
    ]);
    w.putTranscript('claude', 'claude-A', 'claude/claude-A.jsonl');
    w.putTranscript('claude', 'claude-broken', 'claude/claude-broken.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    expect(r.stdout.trimEnd().split('\n').at(-1)).toBe('outcome partial');
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    const unmeasured: string[] = md.split('\n').filter((l: string) => l.includes('usage unmeasured'));
    expect(unmeasured).toHaveLength(3);
    expect(unmeasured.find((l: string) => l.includes('seat D'))).toMatch(/claude-missing\.jsonl/);
    expect(unmeasured.find((l: string) => l.includes('seat F'))).toMatch(/watson/);
    expect(unmeasured.find((l: string) => l.includes('seat G'))).toMatch(/claude-broken\.jsonl/);
    expect(unmeasured.find((l: string) => l.includes('seat G'))).toMatch(/message\.usage/);
    expect(md).toContain('calls 151');
  } finally {
    w.clean();
  }
});

test('non-operator user records start no turn and an unfinished turn is incomplete', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-ops' }], '2026-10-06T10:00:00Z');
    w.putTranscript('claude', 'claude-ops', 'claude/claude-ops.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md).toContain('operator turns 3');
    expect(md).toContain('operator wait 10.0 min');
    expect(md).toContain('calls 3');
    expect(md).toContain('turns 2');
    expect(md).toContain('working minutes 10.0');
    expect(md).toContain('output_tokens 810');
    const opRows: string[] = md.split('\n').filter((l: string) => /^\s+2026-10-06T10:/.test(l));
    expect(opRows).toHaveLength(3);
    const rowAt = (ts: string): string => md.split('\n').find((l: string) => l.startsWith('  2026') && l.includes(ts))!;
    expect(rowAt('10:00:00')).toContain('6.0 min');
    expect(rowAt('10:10:00')).toContain('4.0 min');
    const incomplete: string = rowAt('10:20:00');
    expect(incomplete).toContain('incomplete');
    expect(incomplete).not.toMatch(/\d+\.\d+ min/);
    // meta and tool-result user records produced no rows
    expect(md).not.toContain('10:15:00Z');
    // sidechain assistant excluded from token totals (would push output to 1809)
    expect(md).not.toContain('1809');
  } finally {
    w.clean();
  }
});

test('missing chart folder or bad seats.yaml exit non-zero with no USAGE.md', async (): Promise<void> => {
  const w: World = setup();
  try {
    const gone: RunResult = await w.run(resolve(w.parent, 'nope'));
    expect(gone.code).toBe(1);
    expect(gone.stderr).not.toBe('');
    const r2: RunResult = await w.run(w.chart);
    expect(r2.code).toBe(1);
    expect(r2.stderr).toMatch(/seats\.yaml/);
    writeFileSync(resolve(w.chart, 'seats.yaml'), 'opened: [\n');
    const r3: RunResult = await w.run(w.chart);
    expect(r3.code).toBe(1);
    expect(readdirSync(w.chart)).toEqual(['seats.yaml']);
    writeFileSync(resolve(w.chart, 'seats.yaml'), "opened: '2026-10-06T16:34:47Z'\nseats: many\n");
    const r4: RunResult = await w.run(w.chart);
    expect(r4.code).toBe(1);
    expect(r4.stderr).toMatch(/seats/);
    expect(readdirSync(w.chart)).toEqual(['seats.yaml']);
  } finally {
    w.clean();
  }
});

test('spans filter records, calls and minutes into their half-open windows', async (): Promise<void> => {
  const w: World = setup();
  try {
    // t1=10:00 t2=10:20 t3=10:30; last span open, until 12:00
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T10:00:00Z', to: '2026-10-06T10:20:00Z' },
      { from: '2026-10-06T10:30:00Z', to: '2026-10-06T10:40:00Z' },
      { from: '2026-10-06T11:00:00Z' },
    ]);
    w.putTranscript('claude', 'claude-spans', 'claude/claude-spans.jsonl');
    w.putSubagents('claude-spans', 'claude/subagents');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    // subagent records all carry isSidechain true and still count: sa1 (two streamed records, one call,
    // max output 70), sb1 and sb3 in spans; sb2 in the 10:20-10:30 gap is excluded; the seat's own rows
    // below stay the main session's alone
    const sub: string = md.split('\n').find((l: string) => l.startsWith('  subagents'))!;
    for (const pair of [
      'calls 3',
      'input_tokens 41',
      'cache_read_input_tokens 410',
      'cache_creation_input_tokens 71',
      'output_tokens 160',
    ])
      expect(sub).toContain(pair);
    // summary adds the subagent output to the seat's 1030 and names it, on stdout and USAGE.md line 1
    expect(r.stdout.split('\n')[0]).toContain('A=1190 (subagents 160)');
    expect(md.split('\n')[0]).toBe(r.stdout.split('\n')[0]);
    expect(md).toContain(
      'window 2026-10-06T10:00:00.000Z to 2026-10-06T10:20:00.000Z, 2026-10-06T10:30:00.000Z to 2026-10-06T10:40:00.000Z, 2026-10-06T11:00:00.000Z to 2026-10-06T12:00:00.000Z (open)',
    );
    expect(md).not.toContain('legacy window');
    // groups g1, g2, g4, g5 placed by final record: 4 calls; g3 (last record in gap despite in-span members) and g6 (after spans) excluded
    expect(md).toContain('calls 4');
    // context (g1 2500 + g2 3700 + g4 6200 + g5 7400) / 4 = 19800/4 = 4950
    expect(md).toContain('average context per call 4950');
    expect(md).toContain('output_tokens 1030');
    expect(md).toContain('input_tokens 1800');
    expect(md).toContain('cache_read_input_tokens 16000');
    expect(md).toContain('cache_creation_input_tokens 2000');
    // gap and edge records never leak: none of the 9000-token sentinels appear
    expect(md).not.toContain('9000');
    // turn 1 10:00-10:31 (reply ends at g4's last record in span 2) counts in-span 21 min;
    // turn 2 10:35-12:00 (reply ends at g7 exactly at until, an until-bound record) counts only its
    // in-span minutes: 5 in span 2 + all of span 3 = 65; gap minutes never count
    expect(md).toContain('turns 2');
    expect(md).toContain('working minutes 86.0');
    expect(md).toContain('first turn in window 2026-10-06T10:00:00.000Z 21.0 min');
    expect(md).toContain('operator wait 86.0 min');
    expect(md).toContain('operator turns 2');
    const opRows: string[] = md.split('\n').filter((l: string) => /^  2026-10-06T10:/.test(l));
    expect(opRows).toHaveLength(2);
    expect(opRows[0]).toContain('2026-10-06T10:00:00.000Z 21.0 min');
    expect(opRows[1]).toContain('2026-10-06T10:35:00.000Z 65.0 min');
    expect(r.stdout).not.toContain('USAGE_LEAK_MARKER');
    expect(md).not.toContain('USAGE_LEAK_MARKER');

    // a closed span ending after until stops at until: until 10:39 excludes g6 (10:45) while the recorded to is 12:30
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T10:00:00Z', to: '2026-10-06T12:30:00Z' },
    ]);
    const r2: RunResult = await w.run(w.chart, '2026-10-06T10:39:00Z');
    expect(r2.code).toBe(0);
    const md2: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md2).toContain('calls 5');
    expect(md2).toContain('output_tokens 10030');
    // turn 1 ends 10:31 -> 31 min; turn 2 ends 10:36 -> 1 min; g6 (10:45) is past until so not a call
    expect(md2).toContain('working minutes 32.0');

    // a span starting at or after until counts nothing
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T13:00:00Z', to: '2026-10-06T14:00:00Z' },
    ]);
    const r3: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r3.code).toBe(0);
    const md3: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md3).toContain('calls 0');
    expect(md3).toContain('average context per call n/a');
    expect(md3).toContain('output_tokens 0');
    expect(md3).toContain('working minutes 0.0');
    expect(md3).not.toContain('operator turns 1');
    expect(md3).not.toContain('first turn in window');

    // a record at exactly until is excluded by a closed span ending there...
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T11:00:00Z', to: '2026-10-06T12:00:00Z' },
    ]);
    const r4: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    const md4: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md4).toContain('calls 0');
    // ...and the legacy window is the same half-open [opened, until): g7 at 12:00 is excluded
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T11:00:00Z');
    const r5: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    const md5: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md5).toContain('calls 0');
    expect(md5).toContain('legacy window');

    // a span whose to equals its from is an empty half-open window: accepted and counting nothing.
    // alone, its instant equal to g5's final record (10:36, 180 output): exit 0, no calls or minutes,
    // and the record at exactly the instant is not counted
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T10:36:00Z', to: '2026-10-06T10:36:00Z' },
    ]);
    const r6: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r6.code).toBe(0);
    const md6: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md6).toContain('calls 0');
    expect(md6).toContain('working minutes 0.0');
    expect(md6).toContain('output_tokens 0');
    expect(md6).toContain('window 2026-10-06T10:36:00.000Z to 2026-10-06T10:36:00.000Z');

    // trailing after a real span: totals equal the real span alone (g1+g2), and g5's final record at
    // the empty span's instant is not counted (output would be 430, input 1200 were it in)
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T10:00:00Z', to: '2026-10-06T10:20:00Z' },
      { from: '2026-10-06T10:36:00Z', to: '2026-10-06T10:36:00Z' },
    ]);
    const r7: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r7.code).toBe(0);
    const md7: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md7).toContain('calls 2');
    expect(md7).toContain('output_tokens 250');
    expect(md7).toContain('input_tokens 500');
    expect(md7).toContain('working minutes 20.0');
    expect(md7).toContain(
      'window 2026-10-06T10:00:00.000Z to 2026-10-06T10:20:00.000Z, 2026-10-06T10:36:00.000Z to 2026-10-06T10:36:00.000Z',
    );
  } finally {
    w.clean();
  }
});

test('cumulative codex spans exclude gap increments from totals and operator output', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(
      w.chart,
      [
        { seat: 'A', harness: 'claude', session: 'claude-spans' },
        { seat: 'B', harness: 'codex', session: 'codex-diff' },
      ],
      '2026-10-06T09:30:00Z',
      [
        { from: '2026-10-06T10:00:00Z', to: '2026-10-06T10:03:00Z' },
        { from: '2026-10-06T11:30:00Z', to: '2026-10-06T11:40:00Z' },
      ],
    );
    w.putTranscript('claude', 'claude-spans', 'claude/claude-spans.jsonl');
    w.putTranscript('codex', 'codex-diff', 'codex/codex-diff.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    const section: string = md.split('\n\n').find((s: string) => s.startsWith('seat B'))!;
    expect(section).toContain('input_tokens 600');
    expect(section).toContain('cached_input_tokens 240');
    expect(section).toContain('output_tokens 80');
    expect(section).toContain('reasoning_output_tokens 20');
    expect(section).toContain('total_tokens 610');
    const row: string = md.split('\n').find((l: string) => l.startsWith('  2026-10-06T10:35:00.000Z'))!;
    expect(row).toContain('B=70');
  } finally {
    w.clean();
  }
});

test('codex operator turns crossing a span start count only in-span minutes', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'A', harness: 'codex', session: 'codex-tur' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T10:04:00Z', to: '2026-10-06T10:20:00Z' },
    ]);
    w.putTranscript('codex', 'codex-tur', 'codex/rollout-tur.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md).toContain('operator turns 1');
    expect(md).toContain('operator wait 15.0 min');
    expect(md).toContain('  2026-10-06T10:00:03.000Z 15.0 min');
    expect(md).toContain('working minutes 15.0');
  } finally {
    w.clean();
  }
});

test('invalid spans exit non-zero, name the field and write no USAGE.md', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putTranscript('claude', 'claude-spans', 'claude/claude-spans.jsonl');
    const seats: Seat[] = [{ seat: 'A', harness: 'claude', session: 'claude-spans' }];
    const cases: { name: string; spans: SpanEntry[]; field: RegExp }[] = [
      {
        name: 'to before from',
        spans: [{ from: '2026-10-06T10:30:00Z', to: '2026-10-06T10:20:00Z' }],
        field: /spans\.0\.to: to must be at or after from/,
      },
      {
        name: 'out of order',
        spans: [
          { from: '2026-10-06T10:30:00Z', to: '2026-10-06T10:40:00Z' },
          { from: '2026-10-06T10:00:00Z', to: '2026-10-06T10:10:00Z' },
        ],
        field: /spans/i,
      },
      {
        name: 'overlapping',
        spans: [
          { from: '2026-10-06T10:00:00Z', to: '2026-10-06T10:35:00Z' },
          { from: '2026-10-06T10:30:00Z', to: '2026-10-06T10:40:00Z' },
        ],
        field: /spans/i,
      },
      {
        name: 'non-last span open',
        spans: [{ from: '2026-10-06T10:00:00Z' }, { from: '2026-10-06T10:30:00Z', to: '2026-10-06T10:40:00Z' }],
        field: /spans.*to|to.*required|open/i,
      },
    ];
    for (const c of cases) {
      w.putSeats(w.chart, seats, '2026-10-06T09:30:00Z', c.spans);
      const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
      expect(r.code).not.toBe(0);
      expect(r.stderr).toMatch(/spans/);
      expect(r.stderr).toMatch(c.field);
      expect(readdirSync(w.chart)).toEqual(['seats.yaml']);
    }
  } finally {
    w.clean();
  }
});

test('claude calls and average context per call', async (): Promise<void> => {
  const w: World = setup();
  try {
    // no spans: legacy window, window line named, records at exactly until excluded
    w.putSeats(w.chart, [{ seat: 'A', harness: 'claude', session: 'claude-spans' }], '2026-10-06T10:00:00Z');
    w.putTranscript('claude', 'claude-spans', 'claude/claude-spans.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T10:45:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    expect(md).toContain('legacy window 2026-10-06T10:00:00.000Z to 2026-10-06T10:45:00.000Z');
    // g1..g5 inside; g6 lands exactly at until and the legacy [opened, until) window excludes it -> 5 calls
    expect(md).toContain('calls 5');
    // context: g1 200+2000+300, g2 300+3000+400, g3 9000+9000+9000, g4 600+5000+600, g5 700+6000+700
    // = 2500 + 3700 + 27000 + 6200 + 7400 = 46800 / 5 = 9360
    expect(md).toContain('average context per call 9360');
    // output is max per group: 100 + 150 + 9000 + 600 + 180 = 10030
    expect(md).toContain('output_tokens 10030');
  } finally {
    w.clean();
  }
});

test('codex token_usage_record calls skip compacted copies', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'A', harness: 'codex', session: 'codex-tur' }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T10:00:00Z', to: '2026-10-06T10:20:00Z' },
      { from: '2026-10-06T10:30:00Z' },
    ]);
    w.putTranscript('codex', 'codex-tur', 'codex/rollout-tur.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    // resp-1, resp-2, resp-4 count; resp-3 sits in the gap; the embedded copy inside compacted is never counted
    expect(md).toContain('calls 3');
    // context = input_tokens only (cached never added): 100+200+300 = 600 / 3 = 200
    expect(md).toContain('average context per call 200');
    expect(md).toContain('input_tokens 600');
    expect(md).toContain('cached_input_tokens 330');
    expect(md).toContain('output_tokens 180');
    expect(md).toContain('reasoning_output_tokens 60');
    // token_count cumulative line is ignored in this mode: none of its 9000 values leak
    expect(md).not.toContain('9000');
    expect(md).toContain('fixture-codex');
    expect(md).toContain('turns 2');
    expect(md).toContain('operator turns 1');
  } finally {
    w.clean();
  }
});

test('cumulative-only rollout prints calls unavailable', async (): Promise<void> => {
  const w: World = setup();
  try {
    w.putSeats(w.chart, [{ seat: 'B', harness: 'codex', session: 'codex-diff' }], '2026-10-06T10:30:00Z');
    w.putTranscript('codex', 'codex-diff', 'codex/codex-diff.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    // cumulative counters still measured; no per-response records exist
    expect(md).toContain('calls unavailable (cumulative-only rollout)');
    expect(md).toContain('input_tokens 660');
    expect(md).toContain('output_tokens 130');
    expect(md).not.toContain('average context per call');
    expect(md).toContain('legacy window');
  } finally {
    w.clean();
  }
});

test('pi calls, compaction and error entries', async (): Promise<void> => {
  const w: World = setup();
  try {
    const session: string = resolve(fixtures, 'pi/pi-A.jsonl');
    w.putSeats(w.chart, [{ seat: 'A', harness: 'pi', session }], '2026-10-06T09:30:00Z', [
      { from: '2026-10-06T10:00:00Z', to: '2026-10-06T10:20:00Z' },
      { from: '2026-10-06T10:30:00Z', to: '2026-10-06T10:40:00Z' },
    ]);
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    // calls: 3 stop/toolUse assistants + the nonzero-usage error at 10:15 + compaction with usage;
    // the zero-usage error is skipped; gap record 10:25 and post-span 10:45 excluded -> 5
    expect(md).toContain('calls 5');
    expect(md).toContain('seat A (harness pi');
    // context: a1 1300, comp 3700, err-nonzero 610, a3 2500, a5 4900 -> 13010/5 = 2602
    expect(md).toContain('average context per call 2602');
    expect(md).toContain('input_tokens 1050');
    expect(md).toContain('cache_read_input_tokens 10500');
    expect(md).toContain('cache_creation_input_tokens 1460');
    expect(md).toContain('output_tokens 290');
    // usage.reasoning maps to reasoning_output_tokens, kept out of context and output: 2+2+3+1+2=10
    expect(md).toContain('reasoning_output_tokens 10');
    expect(md).not.toContain('9000');
    expect(md).toContain('harness pi');
    expect(md).toContain('fixture-pi-1');
    expect(md).toContain('effort high');
    // turns mirror claude: user at 10:00 -> last assistant before the next user is the gap record 10:25,
    // clipped to span end 10:20 = 20 min; user at 10:35 -> reply ends 10:45 past the span end,
    // clipped to 10:40 = 5 min; 20+5 = 25
    expect(md).toContain('operator turns 2');
    expect(md).toContain('operator wait 25.0 min');
    expect(md).toContain('turns 2');
    expect(md).toContain('working minutes 25.0');
    expect(md).toContain(
      'first turn in window 2026-10-06T10:00:00.000Z 20.0 min (opening reply was split across turns; not the whole map cost)',
    );
    expect(md).not.toContain('USAGE_LEAK_MARKER');
    // pi subagent storage is not read: the seat says so and the outcome word stays done
    expect(md).toContain('  subagents unmeasured (pi)');
    expect(r.stdout).toContain('A=290 (subagents unmeasured)');
    expect(r.stdout.trimEnd().split('\n').at(-1)).toBe('outcome done');
  } finally {
    w.clean();
  }
});

test('mixed sessions print calls unavailable; zero calls print n/a; missing pi path is unmeasured', async (): Promise<void> => {
  const w: World = setup();
  try {
    const piA: string = resolve(fixtures, 'pi/pi-A.jsonl');
    // seat B: one measurable pi session + one cumulative-only codex rollout -> calls unavailable, tokens still print
    w.putSeats(
      w.chart,
      [
        { seat: 'B', harness: 'pi', session: piA },
        { seat: 'B', harness: 'codex', session: 'codex-diff' },
        { seat: 'D', harness: 'pi', session: resolve(fixtures, 'pi/pi-nousage.jsonl') },
        { seat: 'E', harness: 'pi', session: resolve(fixtures, 'pi/pi-zero.jsonl') },
        { seat: 'F', harness: 'pi', session: resolve(w.parent, 'pi-does-not-exist.jsonl') },
      ],
      '2026-10-06T09:30:00Z',
      [{ from: '2026-10-06T10:00:00Z', to: '2026-10-06T12:30:00Z' }],
    );
    w.putTranscript('codex', 'codex-diff', 'codex/codex-diff.jsonl');
    const r: RunResult = await w.run(w.chart, '2026-10-06T12:00:00Z');
    expect(r.code).toBe(0);
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    const bSection: string = md.split('\n\n').find((s: string) => s.startsWith('seat B'))!;
    expect(bSection).toContain('calls unavailable');
    expect(bSection).toContain('input_tokens');
    expect(bSection).not.toContain('average context per call');
    // pi assistant without usage -> unmeasured naming the field
    const dRow: string = md.split('\n').find((l: string) => l.includes('seat D'))!;
    expect(dRow).toContain('usage unmeasured');
    expect(dRow).toMatch(/usage/);
    // pi session with only a zero-usage error -> measured, zero calls, n/a average
    const eSection: string = md.split('\n\n').find((s: string) => s.startsWith('seat E'))!;
    expect(eSection).toContain('calls 0');
    expect(eSection).toContain('average context per call n/a');
    // missing pi path -> unmeasured naming the path
    const fRow: string = md.split('\n').find((l: string) => l.includes('seat F'))!;
    expect(fRow).toContain('usage unmeasured');
    expect(fRow).toContain('pi-does-not-exist.jsonl');
    expect(r.stdout.trimEnd().split('\n').at(-1)).toBe('outcome partial');
  } finally {
    w.clean();
  }
});

test('agy bad transcripts are unmeasured, a tokenless record is skipped, and other seats still measure', async (): Promise<void> => {
  const w: World = setup();
  try {
    const root: string = resolve(w.parent, '..', 'agy-home');
    const putAgy = (id: string, records: Record<string, unknown>[]): string => {
      const session: string = resolve(root, 'conversations', `${id}.db`);
      mkdirSync(dirname(session), { recursive: true });
      writeFileSync(session, '');
      const dir: string = resolve(root, 'brain', id, '.system_generated', 'logs');
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        resolve(dir, 'transcript.jsonl'),
        records.map((r: Record<string, unknown>) => JSON.stringify(r)).join('\n') + '\n',
      );
      return session;
    };
    const badShape: string = resolve(root, 'sessions', 'agy-bad-shape.db');
    mkdirSync(dirname(badShape), { recursive: true });
    writeFileSync(badShape, '');
    const missingTranscript: string = resolve(root, 'conversations', 'agy-missing.db');
    mkdirSync(dirname(missingTranscript), { recursive: true });
    writeFileSync(missingTranscript, '');
    w.putSeats(w.chart, [
      { seat: 'A', harness: 'claude', session: 'claude-A' },
      {
        seat: 'D',
        harness: 'agy',
        session: putAgy('agy-partial-in', [
          { type: 'USER_INPUT', created_at: '2026-10-06T17:00:00Z' },
          {
            type: 'PLANNER_RESPONSE',
            created_at: '2026-10-06T17:01:00Z',
            input_tokens: 100,
            output_tokens: 30,
            model: 'fixture-agy',
          },
        ]),
      },
      {
        seat: 'E',
        harness: 'agy',
        session: putAgy('agy-partial-out', [
          { type: 'USER_INPUT', created_at: '2026-10-06T17:00:00Z' },
          {
            type: 'PLANNER_RESPONSE',
            created_at: '2026-10-06T17:01:00Z',
            input_tokens: 100,
            cache_read_tokens: 200,
            output_tokens: 30,
          },
          { type: 'PLANNER_RESPONSE', created_at: '2026-10-06T21:00:00Z', input_tokens: 100, cache_read_tokens: 200 },
        ]),
      },
      {
        seat: 'F',
        harness: 'agy',
        session: putAgy('agy-bad-created-at', [
          { type: 'USER_INPUT' },
          {
            type: 'PLANNER_RESPONSE',
            created_at: '2026-10-06T17:01:00Z',
            input_tokens: 100,
            cache_read_tokens: 200,
            output_tokens: 30,
          },
        ]),
      },
      { seat: 'G', harness: 'agy', session: badShape },
      { seat: 'H', harness: 'agy', session: missingTranscript },
      {
        seat: 'I',
        harness: 'agy',
        session: putAgy('agy-valid', [
          { type: 'USER_INPUT', created_at: '2026-10-06T17:00:00Z' },
          { type: 'CHECKPOINT', created_at: '2026-10-06T17:00:30Z' },
          {
            type: 'PLANNER_RESPONSE',
            created_at: '2026-10-06T17:01:00Z',
            input_tokens: 100,
            cache_read_tokens: 200,
            output_tokens: 30,
            model: 'fixture-agy',
          },
        ]),
      },
      {
        seat: 'J',
        harness: 'agy',
        session: putAgy('agy-non-numeric', [
          { type: 'USER_INPUT', created_at: '2026-10-06T17:00:00Z' },
          {
            type: 'PLANNER_RESPONSE',
            created_at: '2026-10-06T17:01:00Z',
            input_tokens: 100,
            cache_read_tokens: 200,
            output_tokens: '30',
          },
        ]),
      },
    ]);
    w.putTranscript('claude', 'claude-A', 'claude/claude-A.jsonl');
    const r: RunResult = await w.run(w.chart, until);
    expect(r.code).toBe(0);
    expect(r.stdout.trimEnd().split('\n').at(-1)).toBe('outcome partial');
    const md: string = readFileSync(resolve(w.chart, 'USAGE.md'), 'utf8');
    const row = (seat: string): string => md.split('\n').find((l: string) => l.includes(`seat ${seat}:`))!;
    expect(row('D')).toContain('usage unmeasured');
    expect(row('D')).toContain('cache_read_tokens');
    expect(row('E')).toContain('usage unmeasured');
    expect(row('E')).toContain('output_tokens');
    expect(row('F')).toContain('usage unmeasured');
    expect(row('F')).toContain('created_at');
    expect(row('G')).toContain('usage unmeasured');
    expect(row('G')).toContain(badShape);
    expect(row('H')).toContain('usage unmeasured');
    expect(row('H')).toContain(resolve(root, 'brain', 'agy-missing', '.system_generated', 'logs', 'transcript.jsonl'));
    expect(row('J')).toContain('usage unmeasured');
    expect(row('J')).toContain('output_tokens');
    // the claude seat still measures and the valid agy seat measures its one token record:
    // the tokenless CHECKPOINT is skipped, the turn runs 17:00 to the 17:01 record
    expect(md).toContain('calls 151');
    const iSection: string = md.split('\n\n').find((s: string) => s.startsWith('seat I'))!;
    expect(iSection).toContain('harness agy');
    expect(iSection).toContain('fixture-agy');
    expect(iSection).toContain('turns 1');
    expect(iSection).toContain('calls 1');
    expect(iSection).toContain('working minutes 1.0');
    expect(iSection).toContain('input_tokens 100');
    expect(iSection).toContain('cache_read_input_tokens 200');
    expect(iSection).toContain('output_tokens 30');
    expect(iSection).toContain('subagents unmeasured (agy)');
  } finally {
    w.clean();
  }
});
