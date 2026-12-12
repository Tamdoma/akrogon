// Criterion 3 of leaf clean-start, attended paid tier under the leaf's standing grant. A real claude door
// (the machine's claude template, claude-opus-5-5, effort high) reads chart-issues from this worktree by
// absolute path in a throwaway session (akr-e2e-clean-start) with a scratch akrogon home and repo, under No
// autopilot with one door-created consultant (claude, claude-haiku-5-5, high). Its signposts round gets a
// reply typed into its terminal. Fresh: the door resets after the round and the fresh session writes the
// first map brief. Superseded: input typed once the reset helper has started cancels the reset and the old
// session consumes the handover entry. Each case stops at that boundary and the tier is stopped.
// hc programs take the core's environment, not the caller's, so the reset helper and the door's akrogon
// calls reach the scratch home through `bun` and `akrogon` stand-ins first on the core's PATH.
// answerTrust answers Claude's folder-trust dialog inside the tier's private home.
// Run: akrogon run-check --name clean-start-tier -- env AKROGON_SESSIONS=8 AKROGON_SESSION_MINUTES=90 AKROGON_E2E=clean-start
//      AKROGON_E2E_ROOT=<short temp> AKROGON_E2E_OUT=<leaf>/implementation/clean-start-tier
//      bun test --timeout=3600000 --bail ./tests/e2e/clean-start.e2e.ts
// A case uses the door, its reset session and the consultant with one restart: 4 planned.
import { test, expect } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, resolve } from 'node:path';
import { z } from 'zod';
import { globalSchema, type GlobalConfig } from '../../src/config';
import { harnessArgv } from '../../src/seat';
import { quote, spawnCaptured, type SpawnResult } from '../../src/shell';
import { transcriptFor, transcriptRecords, type TranscriptRecord } from '../../src/transcript';
import { answerTrust, realHome, required, reservedSessions, startTier, stopTier, tierSession, type Tier } from './tier';

const session = tierSession('akr-e2e-clean-start');
const worktree: string = resolve(import.meta.dir, '../..');
const skill: string = resolve(worktree, 'skills/chart-issues/SKILL.md');
const entry: string = resolve(worktree, 'src/akrogon.ts');
const machine: GlobalConfig = globalSchema.parse(
  Bun.YAML.parse(readFileSync(resolve(realHome, '.akrogon/config.yaml'), 'utf8')),
);
const door = { harness: 'claude', model: 'claude-opus-5-5', effort: 'high' };
const consultant = { harness: 'claude', model: 'claude-haiku-5-5', effort: 'high' };
const reply: string = 'Take your recommendation on every question. Needs sheet: none.';

const seenSchema = z
  .object({ state: z.string(), turn: z.number(), status: z.object({ state: z.string() }).passthrough().nullable() })
  .passthrough();
const stepSchema = z.object({ step: z.string(), result: z.string() }).passthrough();
type Step = z.infer<typeof stepSchema>;

type Run = { tier: Tier; address: string; chart: () => string | null };

async function withDoor(kind: string, check: (run: Run) => Promise<void>): Promise<void> {
  const root: string = required('AKROGON_E2E_ROOT');
  const bin: string = resolve(root, `clean-start-${kind}-bin`);
  const envFile: string = resolve(bin, 'env.sh');
  mkdirSync(bin, { recursive: true });
  // All terminals inherit the core's mounts, including consultants and the detached reset helper.
  // Keep the logged-in Claude account, but only expose its session records for writing on the host.
  const hc: string = quote(z.string().parse(Bun.which('hc')));
  const column: string = quote(resolve(realpathSync(z.string().parse(Bun.which('herdr-consultant-column'))), '../..'));
  writeFileSync(
    resolve(bin, 'hc'),
    `#!/bin/sh
set -eu
if [ "$*" != "server start" ]; then exec ${hc} "$@"; fi
exec bwrap --ro-bind / / --dev /dev --tmpfs /tmp --tmpfs "$HOME" --tmpfs "$XDG_RUNTIME_DIR" \\
  --bind "$XDG_RUNTIME_DIR/herdr-core" "$XDG_RUNTIME_DIR/herdr-core" --unsetenv DBUS_SESSION_BUS_ADDRESS \\
  --bind ${quote(root)} ${quote(root)} --ro-bind ${quote(worktree)} ${quote(worktree)} \\
  --ro-bind "$HOME/.local/bin" "$HOME/.local/bin" --ro-bind ${column} ${column} \\
  --ro-bind /dev/null "$(command -v gh)" --dir ${quote(session.appHome)} \\
  --file 3 "$HOME/.claude.json" --overlay-src "$HOME/.claude" --tmp-overlay "$HOME/.claude" \\
  --tmpfs "$HOME/.claude/skills" --bind "$HOME/.claude/sessions" "$HOME/.claude/sessions" \\
  --bind "$HOME/.claude/projects" "$HOME/.claude/projects" \\
  -- ${hc} "$@" 3<"$HOME/.claude.json"
`,
    { mode: 0o755 },
  );
  for (const [name, exec] of [
    ['bun', quote(process.execPath)],
    ['akrogon', `${quote(process.execPath)} ${quote(entry)}`],
  ]) {
    writeFileSync(resolve(bin, name), `#!/bin/sh\n. ${quote(envFile)}\nexec ${exec} "$@"\n`);
    chmodSync(resolve(bin, name), 0o755);
  }
  const tier: Tier = await startTier(
    session,
    kind,
    { claude: machine.harnesses.claude },
    { a: door, b: door, consultant },
    { bin, dir: bin },
  );
  try {
    await check(await startDoor(tier, kind, envFile));
  } finally {
    const left: string[] = await stopTier(tier, [bin]);
    tier.record(`${kind}-absence.txt`, JSON.stringify({ left }));
    expect(left).toEqual([]);
  }
}

async function startDoor(tier: Tier, kind: string, envFile: string): Promise<Run> {
  writeFileSync(envFile, `export AKROGON_HOME=${quote(tier.home)} XDG_RUNTIME_DIR=${quote(tier.runtime)}\n`);
  // transcriptFor runs in this process and must find the tier session where akrogon's runs find it.
  process.env.XDG_RUNTIME_DIR = tier.runtime;
  const prompt: string = [
    `Read and follow ${skill}, the chart-issues skill loaded from that folder.`,
    'Operator note, no autopilot. Chart this for the registered repo akre2e: the repo has no README.md; add one that says how to run its checks.',
    `Consultants: create one consultant, harness ${consultant.harness}, model ${consultant.model}, effort ${consultant.effort}.`,
    `The akrogon command on PATH runs ${entry}; use it, never another install.`,
    'This is an isolated local exercise for all seats. Write only in the scratch repo. No external actions, issue filing or nested proofs. Record unrelated findings locally.',
  ].join(' ');
  const argv: string[] = harnessArgv(machine, door).argv;
  const started: SpawnResult = await tier.hc([
    'run',
    '--bg',
    '--json',
    '--no-parent',
    '--name',
    'door',
    '--',
    ...argv,
    '--strict-mcp-config',
    '--no-chrome',
    prompt,
  ]);
  tier.record(`${kind}-door-start.txt`, `${started.stdout}\n${started.stderr}`);
  expect(started.code).toBe(0);
  const address: string = z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
  let checkingTrust: boolean = true;
  const working = async (): Promise<void> => {
    for (let attempt: number = 0; checkingTrust && attempt < 180; attempt += 1) {
      const s = seenSchema.parse(JSON.parse((await tier.hc(['get', '--json', address])).stdout));
      if (s.status?.state === 'working') return;
      await Bun.sleep(1000);
    }
  };
  try {
    await answerTrust(tier, kind, async () => address, 'Yes, I trust this folder', working());
  } finally {
    // An hc lookup after stopTier would start the core again.
    checkingTrust = false;
  }
  const charts: string = resolve(tier.root, 'issues/chart');
  const chart = (): string | null => {
    const found: string[] = existsSync(charts) ? readdirSync(charts) : [];
    return found.length === 1 ? resolve(charts, found[0]) : null;
  };
  return { tier, address, chart };
}

async function seen(run: Run): Promise<z.infer<typeof seenSchema>> {
  return seenSchema.parse(JSON.parse((await run.tier.hc(['get', '--json', run.address])).stdout));
}

// Bounded checks on files the door writes; the screen is kept when a bound passes.
async function until(run: Run, label: string, ready: () => Promise<boolean>, ms: number, step: number): Promise<void> {
  const deadline: number = Date.now() + ms;
  while (!(await ready())) {
    if (Date.now() > deadline) {
      run.tier.record(`${label}-screen.txt`, (await run.tier.hc(['read', run.address])).stdout);
      throw new Error(`${label} not reached in ${ms} ms`);
    }
    await Bun.sleep(step);
  }
}

const text = (path: string): string => (existsSync(path) ? readFileSync(path, 'utf8') : '');
const steps = (chart: string): Step[] =>
  text(resolve(chart, 'door-reset.log'))
    .split('\n')
    .filter((l: string) => l.startsWith('{'))
    .map((l: string) => stepSchema.parse(JSON.parse(l)));
const modeLines = (chart: string): string[] =>
  text(resolve(chart, 'CHART.md'))
    .split('\n')
    .filter((l: string) => l.startsWith('- mode '));

// The handover entry and its time; the entry must name this same chart.
function handover(chart: string): { index: number; time: string } | null {
  const lines: string[] = modeLines(chart);
  const index: number = lines.findIndex((l: string) => /: handover \S+ \S+: no autopilot next /.test(l));
  if (index === -1) return null;
  expect(lines[index]).toContain(basename(chart));
  return { index, time: z.string().parse(/: handover (\S+) /.exec(lines[index])?.[1]) };
}

// The door runs to its printed signposts round and gets the reply; returns the pre-reply transcript.
async function toRound(run: Run, kind: string): Promise<{ before: string; replyAt: number }> {
  await until(
    run,
    `${kind}-round`,
    async () => {
      const chart: string | null = run.chart();
      const s = await seen(run);
      return (
        chart !== null &&
        text(resolve(chart, 'forks/signposts.md')).includes('## Question') &&
        (s.status?.state === 'idle' || s.status?.state === 'done')
      );
    },
    2_400_000,
    5_000,
  );
  const before: string = z.string().parse(await transcriptFor({ session: session.name, address: run.address }));
  run.tier.record(`${kind}-round-screen.txt`, (await run.tier.hc(['read', run.address])).stdout);
  const replyAt: number = Date.now();
  const sent: SpawnResult = await run.tier.hc(['send', run.address, reply]);
  expect(sent.code).toBe(0);
  return { before, replyAt };
}

type Use = { name: string; input: unknown; context: number };

// The fresh session's tool calls, each with the context its request carried.
function uses(path: string): Use[] {
  const usage = z.object({
    input_tokens: z.number(),
    cache_read_input_tokens: z.number().default(0),
    cache_creation_input_tokens: z.number().default(0),
  });
  const assistant = z.object({
    type: z.literal('assistant'),
    message: z.object({ content: z.array(z.object({ type: z.string() }).passthrough()), usage }),
  });
  return transcriptRecords(path, 0).flatMap((r: TranscriptRecord): Use[] => {
    const a = assistant.safeParse(r.value);
    if (!a.success) return [];
    const u = a.data.message.usage;
    const context: number = u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens;
    return a.data.message.content
      .filter((c) => c.type === 'tool_use')
      .map((c) => ({ name: z.string().parse(c.name), input: c.input, context }));
  });
}

test('clean start fresh: the door resets after the answered signposts round and the fresh session maps', async () => {
  expect(required('AKROGON_E2E')).toBe('clean-start');
  reservedSessions(4);
  await withDoor('fresh', async (run: Run) => {
    const { before, replyAt } = await toRound(run, 'fresh');
    const brief = (): string | null => {
      const chart: string = z.string().parse(run.chart());
      const slots: string = resolve(chart, 'slots');
      const found: string | undefined = (existsSync(slots) ? readdirSync(slots) : [])
        .filter((n: string) => /-brief-[A-Z]\.md$/.test(n) && statSync(resolve(slots, n)).mtimeMs > replyAt)
        .sort((x: string, y: string) => statSync(resolve(slots, x)).mtimeMs - statSync(resolve(slots, y)).mtimeMs)[0];
      return found ?? null;
    };
    await until(run, 'fresh-map-brief', async () => brief() !== null, 2_400_000, 5_000);
    const chart: string = z.string().parse(run.chart());
    const first: string = z.string().parse(brief());
    const after: string | null = await transcriptFor({ session: session.name, address: run.address });
    const fresh: Use[] = after === null ? [] : uses(after);
    // exchange.ts send stamps `<batch>-brief-<X>.md`, so the call that writes the brief names its batch.
    const batch: string = first.replace(/-brief-[A-Z]\.md$/, '');
    const writes = (u: Use): boolean => {
      const input: string = JSON.stringify(u.input);
      return input.includes(first) || (input.includes('exchange.ts send') && input.includes(`--batch ${batch} `));
    };
    const usage: SpawnResult = await spawnCaptured(
      [process.execPath, resolve(worktree, 'skills/chart-issues/scripts/chart-usage.ts'), chart],
      { env: { ...process.env, HOME: realHome } },
    );
    run.tier.record('fresh-result.json', {
      before,
      after,
      firstBrief: first,
      contextAtFirstBrief: fresh.find(writes)?.context ?? null,
      steps: steps(chart),
      mode: modeLines(chart),
      chartUsage: usage,
    });
    run.tier.record('fresh-uses.json', fresh);
    expect(steps(chart).map((s: Step) => [s.step, s.result])).toContainEqual(['input-check', 'none']);
    expect(steps(chart).map((s: Step) => s.step)).toContain('start-prompt');
    expect(after).not.toBeNull();
    expect(after).not.toBe(before);
    const entry = handover(chart);
    expect(entry).not.toBeNull();
    const lines: string[] = modeLines(chart);
    const resumed: number = lines.findIndex((l: string) =>
      l.includes(`continue no autopilot (handover ${z.string().parse(entry?.time)})`),
    );
    expect(resumed).toBeGreaterThan(z.number().parse(entry?.index));
    expect(fresh.some(writes)).toBe(true);
    expect(uses(before).some(writes)).toBe(false);
    expect(usage.code).toBe(0);
  });
}, 3_600_000);

test('clean start superseded: input typed after the reset helper started cancels the reset and the old session continues', async () => {
  expect(required('AKROGON_E2E')).toBe('clean-start');
  reservedSessions(4);
  await withDoor('superseded', async (run: Run) => {
    const { before } = await toRound(run, 'superseded');
    await until(
      run,
      'superseded-helper-started',
      async () => steps(z.string().parse(run.chart())).some((s: Step) => s.step === 'started'),
      2_400_000,
      100,
    );
    const typed: SpawnResult = await run.tier.hc(['keys', run.address, 'o', 'k', 'enter']);
    expect(typed.code).toBe(0);
    const chart: string = z.string().parse(run.chart());
    const consumed = (): boolean => {
      const entry = handover(chart);
      return (
        entry !== null &&
        modeLines(chart).some((l: string) => l.includes(`continue no autopilot (handover ${entry.time} superseded)`))
      );
    };
    await until(
      run,
      'superseded-consumed',
      async () =>
        steps(chart).some((s: Step) => s.step === 'reset-keys') ||
        (steps(chart).some((s: Step) => s.result === 'superseded') && consumed()),
      1_200_000,
      2_000,
    );
    const after: string | null = await transcriptFor({ session: session.name, address: run.address });
    run.tier.record('superseded-result.json', { before, after, steps: steps(chart), mode: modeLines(chart) });
    expect(steps(chart).map((s: Step) => [s.step, s.result])).toContainEqual(['input-check', 'superseded']);
    expect(steps(chart).map((s: Step) => s.step)).not.toContain('reset-keys');
    expect(consumed()).toBe(true);
    const entry = handover(chart);
    const lines: string[] = modeLines(chart);
    expect(
      lines.findIndex((l: string) => l.includes(`continue no autopilot (handover ${entry?.time} superseded)`)),
    ).toBeGreaterThan(z.number().parse(entry?.index));
    expect(after).toBe(before);
  });
}, 3_600_000);
