// Criterion 2 of leaf consultant-launch, attended paid tier under the leaf's standing grant: a real No
// autopilot door (the machine's claude template, claude-opus-5-5, effort high) loads chart-issues from
// this worktree by absolute path in a throwaway session and starts its consultant (claude,
// claude-haiku-5-5, effort high) through this worktree's `akrogon seat --slot`.
// - drop: beside that consultant the test starts its own argv without the consultant-only MCP and
//   Chrome flags, so the same recipe gets the same task; the consultant's context at its second call
//   must sit at least 10,000 tokens below the unflagged one's (measured 15,419 at charting).
// - mcp: the scratch repo's .mcp.json names a stub stdio server; once the consultant's first turn
//   ends the test asks it to call probe_ping, and its transcript must hold that call answered `pong`.
// Each case runs as its own process, side by side, in its own tier session:
// akrogon run-check --name <label> -- env AKROGON_SESSIONS=8 AKROGON_SESSION_MINUTES=30
//   AKROGON_E2E=consultant-launch AKROGON_E2E_ROOT=<short temp> AKROGON_E2E_OUT=<leaf>/implementation/consultant-launch
//   sh -c 'bun test --timeout=2400000 ./tests/e2e/consultant-launch.e2e.ts -t drop & d=$!;
//          bun test --timeout=2400000 ./tests/e2e/consultant-launch.e2e.ts -t mcp & m=$!;
//          wait $d; a=$?; wait $m; b=$?; exit $((a | b))'
// Planned sessions: drop 3 (door, consultant, unflagged recipe), mcp 2 (door, consultant).
import { test, expect } from 'bun:test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { globalSchema, type GlobalConfig } from '../../src/config';
import { harnessArgv } from '../../src/seat';
import { quote } from '../../src/shell';
import { realHome, required, reservedSessions, startTier, stopTier, tierSession, type Tier } from './tier';

const skill: string = resolve(import.meta.dir, '../../skills/chart-issues');
const entry: string = resolve(import.meta.dir, '../../src/akrogon.ts');
const consultant = { harness: 'claude', model: 'claude-haiku-5-5', effort: 'high' };

const terminal = z.looseObject({
  address: z.string(),
  parent: z.string().nullable(),
  state: z.string(),
  turn: z.number(),
  cwd: z.string(),
  labels: z.record(z.string(), z.string()),
  argv: z.array(z.string()).nullable().default(null),
  status: z.looseObject({ state: z.string() }).nullable(),
});
type Terminal = z.infer<typeof terminal>;

const assistant = z.looseObject({
  type: z.literal('assistant'),
  isSidechain: z.boolean().optional(),
  message: z.looseObject({
    id: z.string(),
    usage: z.looseObject({
      input_tokens: z.number(),
      cache_read_input_tokens: z.number(),
      cache_creation_input_tokens: z.number(),
    }),
  }),
});
const toolUse = z.looseObject({ type: z.literal('tool_use'), id: z.string(), name: z.string() });
const toolResult = z.looseObject({
  type: z.literal('tool_result'),
  tool_use_id: z.string(),
  content: z.union([z.string(), z.array(z.looseObject({ text: z.string().optional() }))]),
});
const contentRecord = z.looseObject({
  message: z.looseObject({ content: z.union([z.string(), z.array(z.looseObject({ type: z.string() }))]) }).optional(),
});

// Whole transcript lines only: the last line can still be mid-write.
function lines(path: string): unknown[] {
  const text: string = readFileSync(path, 'utf8');
  return text
    .slice(0, text.lastIndexOf('\n') + 1)
    .split('\n')
    .filter((line: string) => line.trim() !== '')
    .map((line: string): unknown => JSON.parse(line));
}

// The context a model call carried (input plus both cache buckets), one entry per call in order; a
// call's records share its message id and its last record holds the final usage.
function calls(path: string): number[] {
  const byId = new Map<string, number>();
  for (const line of lines(path)) {
    const parsed = assistant.safeParse(line);
    if (!parsed.success || parsed.data.isSidechain === true) continue;
    const u = parsed.data.message.usage;
    byId.set(parsed.data.message.id, u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens);
  }
  return [...byId.values()];
}

// Whether a call of `tool` was answered with a result holding `text`.
function answered(path: string, tool: string, text: string): boolean {
  const parts = lines(path).flatMap((line: unknown) => {
    const content = contentRecord.parse(line).message?.content;
    return content === undefined || typeof content === 'string' ? [] : content;
  });
  const ids: string[] = parts.flatMap((part) => {
    const use = toolUse.safeParse(part);
    return use.success && use.data.name === tool ? [use.data.id] : [];
  });
  return parts.some((part) => {
    const result = toolResult.safeParse(part);
    if (!result.success || !ids.includes(result.data.tool_use_id)) return false;
    const body = result.data.content;
    return (typeof body === 'string' ? body : body.map((b) => b.text ?? '').join('\n')).includes(text);
  });
}

async function listed(tier: Tier): Promise<Terminal[]> {
  return z.object({ terminals: z.array(terminal) }).parse(await tier.rpc('terminal.list', { all: true, labels: {} }))
    .terminals;
}

// Polls until `found` returns a value or the deadline passes; the deadline bounds the paid run.
async function until<T>(deadline: number, found: () => Promise<T | null>): Promise<T | null> {
  for (;;) {
    const value: T | null = await found();
    if (value !== null || Date.now() > deadline) return value;
    await Bun.sleep(2000);
  }
}

type Run = { tier: Tier; bin: string; door: string; deadline: number; machine: GlobalConfig };

// Starts the tier and its door on an operator note, answering Claude's folder-trust dialog, and
// returns once the door's transcript exists.
async function startDoor(kind: string): Promise<Run> {
  expect(required('AKROGON_E2E')).toBe('consultant-launch');
  reservedSessions(kind === 'drop' ? 3 : 2);
  const minutes: number = z.coerce.number().positive().parse(required('AKROGON_SESSION_MINUTES'));
  const deadline: number = Date.now() + minutes * 60_000;
  const machine: GlobalConfig = globalSchema.parse(
    Bun.YAML.parse(readFileSync(resolve(realHome, '.akrogon/config.yaml'), 'utf8')),
  );
  const bin: string = resolve(required('AKROGON_E2E_ROOT'), `akr-e2e-launch-${kind}-bin`);
  mkdirSync(bin, { recursive: true });
  const tier: Tier = await startTier(
    tierSession(`akr-e2e-launch-${kind}`),
    kind,
    { claude: machine.harnesses.claude },
    { a: consultant, b: consultant, consultant },
    { bin, dir: bin },
  );
  // Every claude the core starts gets the scratch home; the door's akrogon is this worktree's entry.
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
  const note: string = [
    'Operator note, no autopilot.',
    'Chart this for the registered repo akre2e: the repo has no README.md; add one that names the repo.',
    'Consultants: create one consultant, harness claude, model claude-haiku-5-5, effort high.',
    `The akrogon command on PATH runs ${entry}; use it, never another install.`,
  ].join(' ');
  const prompt: string = `Read and follow ${skill}/SKILL.md, the chart-issues skill loaded from that folder. ${note}`;
  const argv: string[] = harnessArgv(machine, { harness: 'claude', model: 'claude-opus-5-5', effort: 'high' }).argv;
  const ran = await tier.hc(['run', '--bg', '--json', '--no-parent', '--name', 'door', '--', ...argv, prompt]);
  tier.record(`${kind}-door-start.txt`, `${ran.stdout}\n${ran.stderr}`);
  expect(ran.code).toBe(0);
  const door: string = z.object({ address: z.string() }).parse(JSON.parse(ran.stdout)).address;
  const { transcriptFor } = await import('../../src/transcript');
  const transcript: string | null = await until(deadline, async () => {
    const screen: string = (await tier.hc(['read', door])).stdout;
    const trust: string | undefined = screen.split('\n').find((l: string) => l.includes('Yes, I trust this folder'));
    if (trust !== undefined) await tier.hc(['keys', door, ...(/[❯›>]/.test(trust) ? ['enter'] : ['down', 'enter'])]);
    return transcriptFor({ session: tier.session.name, address: door });
  });
  tier.record(`${kind}-door-transcript.txt`, String(transcript));
  expect(transcript, 'the door started').not.toBeNull();
  return { tier, bin, door, deadline, machine };
}

// The consultant the door started through the start verb, once hc reports its launch argv.
async function consultantOf(run: Run): Promise<Terminal> {
  const child: Terminal | null = await until(
    run.deadline,
    async () =>
      (await listed(run.tier)).find(
        (t: Terminal) => t.parent === run.door && t.labels['akrogon.seat'] !== undefined && t.argv !== null,
      ) ?? null,
  );
  run.tier.record(`consultant-${run.tier.session.name}.json`, child);
  expect(child, 'the door started a consultant').not.toBeNull();
  return terminal.parse(child);
}

async function finish(run: Run): Promise<void> {
  run.tier.record(`${run.tier.session.name}-door-screen.txt`, (await run.tier.hc(['read', run.door])).stdout);
  const left: string[] = await stopTier(run.tier, [run.bin]);
  run.tier.record(`${run.tier.session.name}-absence.txt`, JSON.stringify({ left }));
  expect(left).toEqual([]);
}

test(
  'drop: a door-started claude consultant carries at least 10,000 fewer tokens at its second call than the unflagged recipe',
  async () => {
    const run: Run = await startDoor('drop');
    try {
      const child: Terminal = await consultantOf(run);
      const flagged: string[] = z.array(z.string()).parse(child.argv);
      const unflaggedArgv: string[] = flagged.filter(
        (arg: string, i: number) =>
          arg !== '--strict-mcp-config' &&
          arg !== '--no-chrome' &&
          arg !== '--mcp-config' &&
          flagged[i - 1] !== '--mcp-config',
      );
      run.tier.record('drop-argv.json', { flagged, unflagged: unflaggedArgv });
      const ran = await run.tier.hc([
        'run',
        '--bg',
        '--json',
        '--no-parent',
        '--name',
        'unflagged',
        '--cwd',
        child.cwd,
        '--',
        ...unflaggedArgv,
      ]);
      expect(ran.code).toBe(0);
      const unflagged: string = z.object({ address: z.string() }).parse(JSON.parse(ran.stdout)).address;
      const { transcriptFor } = await import('../../src/transcript');
      const seconds: { flagged: number; unflagged: number } | null = await until(run.deadline, async () => {
        const paths = await Promise.all(
          [child.address, unflagged].map((address: string) =>
            transcriptFor({ session: run.tier.session.name, address }),
          ),
        );
        if (paths[0] === null || paths[1] === null) return null;
        const [a, b]: number[][] = [calls(paths[0]), calls(paths[1])];
        run.tier.record('drop-calls.json', { flagged: a, unflagged: b, paths });
        return a.length >= 2 && b.length >= 2 ? { flagged: a[1], unflagged: b[1] } : null;
      });
      run.tier.record('drop-second-call.json', seconds);
      expect(seconds, 'both sessions reached a second call').not.toBeNull();
      const pair = z.object({ flagged: z.number(), unflagged: z.number() }).parse(seconds);
      console.log(`second-call context: flagged ${pair.flagged}, unflagged ${pair.unflagged}`);
      expect(pair.unflagged - pair.flagged).toBeGreaterThanOrEqual(10_000);
    } finally {
      await finish(run);
    }
  },
  40 * 60_000,
);

// A stdio MCP server with one tool, probe_ping, answering `pong`.
const stub: string = `for await (const line of console) {
  const msg = JSON.parse(line);
  if (msg.id === undefined) continue;
  const result =
    msg.method === 'initialize'
      ? { protocolVersion: msg.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'probestub', version: '1.0.0' } }
      : msg.method === 'tools/list'
        ? { tools: [{ name: 'probe_ping', description: 'Returns pong.', inputSchema: { type: 'object', properties: {} } }] }
        : msg.method === 'tools/call'
          ? { content: [{ type: 'text', text: 'pong' }] }
          : {};
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\\n');
}
`;

test(
  "mcp: a door-started claude consultant calls the stub server named in the repo's .mcp.json",
  async () => {
    const run: Run = await startDoor('mcp');
    try {
      // Written after the door started, so only the consultant's launch can pick the file up.
      const server: string = resolve(run.tier.home, 'probe-stub.ts');
      writeFileSync(server, stub);
      writeFileSync(
        resolve(run.tier.root, '.mcp.json'),
        JSON.stringify({ mcpServers: { probestub: { command: process.execPath, args: [server] } } }),
      );
      const child: Terminal = await consultantOf(run);
      const idle: Terminal | null = await until(
        run.deadline,
        async () =>
          (await listed(run.tier)).find(
            (t: Terminal) => t.address === child.address && t.turn > 0 && t.status?.state !== 'working',
          ) ?? null,
      );
      expect(idle, "the consultant's first turn ended").not.toBeNull();
      const sent = await run.tier.hc([
        'send',
        child.address,
        'Call the probe_ping tool now (find it with ToolSearch if it is deferred) and reply with its output.',
      ]);
      run.tier.record('mcp-send.txt', `${sent.stdout}\n${sent.stderr}`);
      expect(sent.code).toBe(0);
      const { transcriptFor } = await import('../../src/transcript');
      const called: string | null = await until(run.deadline, async () => {
        const path: string | null = await transcriptFor({ session: run.tier.session.name, address: child.address });
        return path !== null && answered(path, 'mcp__probestub__probe_ping', 'pong') ? path : null;
      });
      run.tier.record('mcp-call.txt', String(called));
      run.tier.record('mcp-consultant-screen.txt', (await run.tier.hc(['read', child.address])).stdout);
      expect(called, 'the consultant called probe_ping and got pong').not.toBeNull();
    } finally {
      await finish(run);
    }
  },
  40 * 60_000,
);
