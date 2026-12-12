// Criterion 4 of leaf rule-split, attended paid tier under the leaf's standing grant: a real No autopilot
// door (the machine's claude template, claude-opus-5-5, effort high) loads chart-issues from this
// worktree by absolute path in the throwaway session akr-e2e-door, opens a chart from a fixture operator
// note and runs until its first consultant exchange, where the run stops. The text its tools returned
// before that exchange must hold no heading of its own from a handoff-only, operator-round-only or
// autopilot-only file, and none of the brief's handoff-only or tie block headings.
// Run: akrogon run-check --name door-reads -- env AKROGON_SESSIONS=4 AKROGON_SESSION_MINUTES=40
//      AKROGON_E2E=door-reads AKROGON_E2E_ROOT=<short temp> AKROGON_E2E_OUT=<leaf>/implementation/door-reads
//      bun test --timeout=2400000 ./tests/e2e/door-reads.e2e.ts
// Planned sessions: the door and at most one consultant it starts.
import { test, expect } from 'bun:test';
import { once } from 'node:events';
import { mkdirSync, readFileSync, watch, writeFileSync, type FSWatcher } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { globalSchema, type GlobalConfig } from '../../src/config';
import { subscribe, terminals, type Seen, type Stream } from '../../src/hc';
import { harnessArgv } from '../../src/seat';
import { quote } from '../../src/shell';
import { realHome, required, reservedSessions, startTier, stopTier, tierSession, type Tier } from './tier';

const skill: string = resolve(import.meta.dir, '../../skills/chart-issues');
const entry: string = resolve(import.meta.dir, '../../src/akrogon.ts');
const door = tierSession('akr-e2e-door');
const minutes: number = 30;

// The files rule-split gives to later steps or to autopilot alone (plan.md gap decisions).
const laterFiles: readonly string[] = ['assets/handoff.md', 'assets/round.md', 'assets/autopilot.md'];
// The brief's handoff-only sections and the late autopilot tie block, as headings.
const laterHeadings: readonly string[] = [
  '## Handoff tree',
  '## Leaf files',
  '### readiness.yaml',
  '## Preflight and validation',
  '## Direct route',
  '## Tie block',
];

const toolUse = z.object({ type: z.literal('tool_use'), name: z.string(), input: z.record(z.string(), z.unknown()) });
const toolResult = z.object({
  type: z.literal('tool_result'),
  content: z.union([z.string(), z.array(z.looseObject({ type: z.string(), text: z.string().optional() }))]),
});
const record = z.looseObject({
  message: z.looseObject({ content: z.union([z.string(), z.array(z.looseObject({ type: z.string() }))]) }).optional(),
});
// The door's tool calls and what they returned, in transcript order.
type Step = { kind: 'use'; name: string; input: Record<string, unknown> } | { kind: 'result'; text: string };

function steps(path: string): Step[] {
  const text: string = readFileSync(path, 'utf8');
  return text
    .slice(0, text.lastIndexOf('\n') + 1)
    .split('\n')
    .filter((line: string) => line.trim() !== '')
    .flatMap((line: string): Step[] => {
      const content = record.parse(JSON.parse(line)).message?.content;
      if (content === undefined || typeof content === 'string') return [];
      return content.flatMap((part): Step[] => {
        const use = toolUse.safeParse(part);
        if (use.success) return [{ kind: 'use', name: use.data.name, input: use.data.input }];
        const result = toolResult.safeParse(part);
        if (!result.success) return [];
        const body = result.data.content;
        return [{ kind: 'result', text: typeof body === 'string' ? body : body.map((b) => b.text ?? '').join('\n') }];
      });
    });
}

// The first consultant exchange starts with the first ask: a door-created consultant's start verb or the
// pointer sent to a supplied one. A brief's report line (`hc send <door> "done ..."`) is not an ask.
function firstAsk(all: Step[]): number {
  return all.findIndex(
    (step: Step) =>
      step.kind === 'use' &&
      step.name === 'Bash' &&
      /akrogon\s+seat\s+--slot|hc\s+send\s+--json\s+\S+\s+["']You are slot/.test(z.string().parse(step.input.command)),
  );
}

// The child can start before Claude flushes the Bash call to the door transcript.
async function throughAsk(path: string): Promise<Step[]> {
  const changes: FSWatcher = watch(path);
  const signal: AbortSignal = AbortSignal.timeout(60_000);
  try {
    let all: Step[] = steps(path);
    while (firstAsk(all) === -1) {
      await once(changes, 'change', { signal });
      all = steps(path);
    }
    return all;
  } finally {
    changes.close();
  }
}

// Every line the door's tools returned, a Read tool's line numbers removed.
function returnedLines(before: Step[]): Set<string> {
  return new Set<string>(
    before.flatMap((step: Step) =>
      step.kind === 'result'
        ? step.text.split('\n').map((line: string) => line.replace(/^\s*\d+(\t|→)/, '').trim())
        : [],
    ),
  );
}

// A skill file's heading lines that no other chart-issues file holds: one of them returned means the
// door read that file's text, whatever command or path it used.
function ownHeadings(): Map<string, string[]> {
  const files: string[] = [...new Bun.Glob('**/*.md').scanSync({ cwd: skill, followSymlinks: true })].sort();
  const headings: Map<string, string[]> = new Map(
    files.map((rel: string) => [
      rel,
      readFileSync(resolve(skill, rel), 'utf8')
        .split('\n')
        .map((line: string) => line.trim())
        .filter((line: string) => /^#{1,3} /.test(line)),
    ]),
  );
  return new Map(
    files.map((rel: string) => [
      rel,
      z
        .array(z.string())
        .parse(headings.get(rel))
        .filter((line: string) =>
          files.every((other: string) => other === rel || !headings.get(other)?.includes(line)),
        ),
    ]),
  );
}

function delivered(seats: Seen[], address: string): Seen | undefined {
  return seats.find(
    (seat: Seen) =>
      seat.parent === address &&
      seat.labels['akrogon.seat'] === 'b' &&
      seat.state === 'live' &&
      seat.status?.state !== 'error' &&
      (seat.status?.state === 'working' || seat.turn > 0),
  );
}

test(
  'door reads: a No autopilot door reads no later-step file before its first consultant exchange',
  async () => {
    expect(required('AKROGON_E2E')).toBe('door-reads');
    const leafTemp: string = required('AKROGON_E2E_ROOT');
    reservedSessions(2);
    const machine: GlobalConfig = globalSchema.parse(
      Bun.YAML.parse(readFileSync(resolve(realHome, '.akrogon/config.yaml'), 'utf8')),
    );
    const consultant = { harness: 'claude', model: 'claude-haiku-5-5', effort: 'high' };
    const bin: string = resolve(leafTemp, 'akr-e2e-door-bin');
    mkdirSync(bin, { recursive: true });
    const tier: Tier = await startTier(
      door,
      'reads',
      { claude: machine.harnesses.claude },
      { a: consultant, b: consultant, consultant },
      { bin, dir: bin },
    );
    try {
      // The core launches both seats. Their direct Bun calls bypass the akrogon shim.
      const claude: string = z.string().parse(Bun.which('claude', { PATH: tier.env.PATH }));
      writeFileSync(
        resolve(bin, 'claude'),
        `#!/bin/sh\nexport AKROGON_HOME=${quote(tier.home)} XDG_RUNTIME_DIR=${quote(tier.runtime)}\nexec ${quote(claude)} "$@"\n`,
        { mode: 0o755 },
      );
      writeFileSync(resolve(bin, 'akrogon'), `#!/bin/sh\nexec ${quote(process.execPath)} ${quote(entry)} "$@"\n`, {
        mode: 0o755,
      });
      process.env.XDG_RUNTIME_DIR = tier.runtime;
      const { transcriptFor } = await import('../../src/transcript');
      const note: string = [
        'Operator note, no autopilot.',
        'Chart this for the registered repo akre2e: the repo has no README.md; add one that names the repo.',
        'Consultants: create one consultant, harness claude, model claude-haiku-5-5, effort high.',
        `The akrogon command on PATH runs ${entry}; use it, never another install.`,
      ].join(' ');
      const prompt: string = `Read and follow ${skill}/SKILL.md, the chart-issues skill loaded from that folder. ${note}`;
      const argv: string[] = harnessArgv(machine, { harness: 'claude', model: 'claude-opus-5-5', effort: 'high' }).argv;
      const ran = await tier.hc(['run', '--bg', '--json', '--no-parent', '--name', 'door', '--', ...argv, prompt]);
      tier.record('door-start.txt', `${ran.stdout}\n${ran.stderr}`);
      expect(ran.code).toBe(0);
      const address: string = z.object({ address: z.string() }).parse(JSON.parse(ran.stdout)).address;
      let path: string | null = null;
      for (let attempt: number = 0; attempt < 120 && path === null; attempt += 1) {
        const screen: string = (await tier.hc(['read', address])).stdout;
        const trust: string | undefined = screen
          .split('\n')
          .find((l: string) => l.includes('Yes, I trust this folder'));
        if (trust !== undefined)
          await tier.hc(['keys', address, ...(/[❯›>]/.test(trust) ? ['enter'] : ['down', 'enter'])]);
        await Bun.sleep(1000);
        path = await transcriptFor({ session: door.name, address });
      }
      tier.record('transcript.txt', String(path));
      const transcript: string = z.string().parse(path);
      const events: Stream = await subscribe(door.name, []);
      const deadline: number = Date.now() + minutes * 60_000;
      let seats: Seen[] = [];
      try {
        while (await events.next(deadline - Date.now())) {
          seats = await terminals(door.name, {});
          if (delivered(seats, address)) break;
          const seen: Seen | undefined = seats.find((seat: Seen) => seat.address === address);
          if (!seen || seen.turn > 0 || seen.status?.state === 'error') break;
        }
      } finally {
        events.stop();
      }
      tier.record('door-screen.txt', (await tier.hc(['read', address])).stdout);
      const child: Seen | undefined = delivered(seats, address);
      expect(child, 'the consultant started its first task').toBeDefined();
      tier.record('delivery.json', child);
      const all: Step[] = await throughAsk(transcript);
      tier.record('steps.json', all);
      const at: number = firstAsk(all);
      expect(at, 'the door asked its consultant').toBeGreaterThan(-1);
      tier.record('first-ask.json', all[at]);
      const lines: Set<string> = returnedLines(all.slice(0, at));
      const own: Map<string, string[]> = ownHeadings();
      const read: string[] = [...own]
        .filter(([, heads]) => heads.some((h: string) => lines.has(h)))
        .map(([rel]) => rel);
      tier.record('read-before-first-exchange.json', read);
      for (const rel of laterFiles)
        expect(own.get(rel)?.length ?? 0, `${rel} exists with its own headings`).toBeGreaterThan(0);
      expect(read.filter((rel: string) => laterFiles.includes(rel))).toEqual([]);
      expect(laterHeadings.filter((heading: string) => lines.has(heading))).toEqual([]);
    } finally {
      const left: string[] = await stopTier(tier, [bin]);
      tier.record('absence.txt', JSON.stringify({ left }));
      expect(left).toEqual([]);
    }
  },
  (minutes + 10) * 60_000,
);
