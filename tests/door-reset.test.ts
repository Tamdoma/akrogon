// Criterion 3: the chart door's handover reset helper on a real hc core. A is the stand-in
// tests/door-agent.ts emulating claude, codex, pi or agy; the helper is started as A starts it, with
// `hc run --bg --no-notify --rm --no-parent`, while A's turn is still open.
import { test, expect } from 'bun:test';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  utimesSync,
  watch,
  writeFileSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { z } from 'zod';
import { fixture, readMarker, WAIT_MS, type Fixture } from './helpers';
import { hcCore, type HcCore, stopCoresAfterFile } from './hc-fixture';
import { spawnCaptured, type SpawnResult } from '../src/shell';

stopCoresAfterFile();

const agent: string = resolve(import.meta.dir, 'door-agent.ts');
const helper: string = resolve(import.meta.dir, '../skills/chart-issues/scripts/door-reset.ts');
const STAGES: string[] = ['started', 'wait-turn-end', 'input-check', 'name', 'reset-keys', 'start-prompt'];

type Kind = 'claude' | 'codex' | 'pi' | 'agy';
type Step = {
  t: string;
  step: string;
  result: string;
  pre?: string;
  code?: string;
  path?: string;
  name?: string;
  reason?: string;
};
type Received = { input: string; busy: boolean; label: string | null };
// left() is the time to the test's one deadline, set when A starts: every wait after it shares that budget.
type Run = { f: Fixture; core: HcCore; a: string; out: string; log: string; left: () => number };

const stepSchema = z
  .object({
    t: z.string(),
    step: z.string(),
    result: z.string(),
    pre: z.string().optional(),
    code: z.string().optional(),
    path: z.string().optional(),
    name: z.string().optional(),
    reason: z.string().optional(),
  })
  .passthrough();
const lineSchema = z.union([
  z.object({ input: z.string(), busy: z.boolean(), label: z.string().nullable() }),
  z.object({ turnEnd: z.string(), transcript: z.string() }),
]);

function lines(path: string): string[] {
  return existsSync(path) ? readFileSync(path, 'utf8').split('\n').filter(Boolean) : [];
}

function steps(log: string): Step[] {
  return lines(log).map((line: string) => stepSchema.parse(JSON.parse(line)));
}

function agentLines(run: Run): z.infer<typeof lineSchema>[] {
  return lines(resolve(run.out, 'inputs.jsonl')).map((line: string) => lineSchema.parse(JSON.parse(line)));
}

function inputs(run: Run): Received[] {
  return agentLines(run).flatMap((l) => ('input' in l ? [l] : []));
}

// The transcript the turn for `input` wrote, once that turn has ended (woken by the folder's change events).
function turnOf(run: Run, input: string): Promise<string> {
  return new Promise<string>((done, fail) => {
    const check = (): void => {
      const all = agentLines(run);
      const at: number = all.findIndex((l) => 'input' in l && l.input === input);
      const end = all.slice(at + 1).find((l) => 'turnEnd' in l);
      if (at === -1 || end === undefined || !('turnEnd' in end)) return;
      clearTimeout(timer);
      watcher.close();
      done(end.transcript);
    };
    const watcher = watch(run.out, () => check());
    const timer = setTimeout(() => {
      watcher.close();
      fail(new Error(`A never ended a turn for ${input}: ${JSON.stringify(agentLines(run))}`));
    }, run.left());
    check();
  });
}

// What chart-issues scripts/transcript.ts prints for A: asked by A itself (the HC_SESSION and HC_TERMINAL_ID
// hc gives A's process, plus the PI_SESSION_FILE pi sets for its tool commands) or from outside.
async function lookup(run: Run, own: Record<string, string> | null): Promise<string> {
  const pid: number = z.number().parse((await run.core.get(run.a)).pid);
  const session: string = z
    .string()
    .parse(
      readFileSync(`/proc/${pid}/environ`, 'utf8')
        .split('\0')
        .find((entry: string) => entry.startsWith('HC_SESSION=')),
    )
    .slice('HC_SESSION='.length);
  const looked: SpawnResult = await spawnCaptured(
    [process.execPath, resolve(import.meta.dir, '../skills/chart-issues/scripts/transcript.ts'), run.a],
    {
      cwd: run.f.root,
      env: {
        ...run.core.env,
        HOME: run.f.home,
        AKROGON_HOME: run.f.home,
        ...(own === null ? {} : { HC_SESSION: session, HC_TERMINAL_ID: run.a, ...own }),
      },
    },
  );
  expect(looked.code).toBe(0);
  return looked.stdout.trim();
}

// Resolves when the helper's log holds `step`, woken by the folder's change events; the timer only bounds it.
function logged(log: string, step: string, ms: number): Promise<Step> {
  return new Promise<Step>((done, fail) => {
    const check = (): boolean => {
      const found: Step | undefined = steps(log).find((s: Step) => s.step === step);
      if (found === undefined) return false;
      clearTimeout(timer);
      watcher.close();
      done(found);
      return true;
    };
    const watcher = watch(dirname(log), () => check());
    const timer = setTimeout(() => {
      watcher.close();
      fail(new Error(`helper log ${log} never logged ${step}: ${JSON.stringify(steps(log))}`));
    }, ms);
    check();
  });
}

async function startA(kind: Kind, mode: 'switch' | 'noswitch'): Promise<Run> {
  const end: number = Date.now() + WAIT_MS;
  const left = (): number => end - Date.now();
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  const out: string = resolve(f.home, `door-${kind}`);
  mkdirSync(resolve(out, 'tmp'), { recursive: true });
  expect((await spawnCaptured(['mkfifo', resolve(out, 'release')])).code).toBe(0);
  const started: SpawnResult = await core.hc([
    'run',
    '--bg',
    '--json',
    '--no-parent',
    '--name',
    `${f.prefix}-door-a`,
    '--cwd',
    f.root,
    '--',
    'env',
    `HOME=${f.home}`,
    `TMPDIR=${resolve(out, 'tmp')}`,
    process.execPath,
    agent,
    kind,
    mode,
    out,
    ...(kind === 'pi' ? ['--session-id', randomUUID()] : []),
    'hold first task',
  ]);
  expect(started.code).toBe(0);
  const a: string = z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
  await core.waitFor(a, (t) => t.status?.state === 'working', left());
  return { f, core, a, out, log: resolve(out, 'handover.log'), left };
}

// Starts the helper the way A's last action does (its output appended to the log) and returns its terminal.
async function reset(run: Run, start: string, env: Record<string, string> = {}): Promise<string> {
  const settings: string[] = Object.entries({
    ...Object.fromEntries(Object.entries(run.core.env).filter(([, v]) => v !== undefined && v !== '')),
    PATH: `${dirname(process.execPath)}:${z.string().parse(run.core.env.PATH)}`,
    AKROGON_HOME: run.f.home,
    HOME: run.f.home,
    ...env,
  }).map(([k, v]) => `${k}=${v}`);
  const started: SpawnResult = await run.core.hc([
    'run',
    '--bg',
    '--json',
    '--no-notify',
    '--rm',
    '--no-parent',
    '--cwd',
    run.f.root,
    '--',
    'sh',
    '-c',
    'log=$1; shift; exec "$@" >>"$log" 2>&1',
    'sh',
    run.log,
    'env',
    ...settings,
    process.execPath,
    helper,
    run.a,
    run.log,
    start,
  ]);
  expect(started.code).toBe(0);
  return z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
}

// Waits on hc until the helper has exited (its --rm terminal is then gone or finished), so its log is
// complete and nothing more can reach A. Returns the helper's exit code when the wait observed it — the
// wait's JSON carries exit_code even though --rm then removes the terminal; null when the terminal was
// already gone at attach.
async function exited(run: Run, address: string): Promise<number | null> {
  const waited: SpawnResult = await run.core.hc([
    'wait',
    '--json',
    '--timeout',
    String(Math.ceil(run.left() / 1000)),
    address,
  ]);
  const left = (await run.core.terminals({}, true)).find((t) => t.address === address);
  // --rm removes the terminal at exit; a helper done before wait attaches answers 3 for a gone address.
  expect(waited.code === 0 || waited.code === 3).toBe(true);
  expect(left === undefined || left.state === 'finished').toBe(true);
  if (waited.code !== 0) return null;
  return z.object({ exit_code: z.number().nullable() }).parse(JSON.parse(waited.stdout)).exit_code;
}

async function release(run: Run): Promise<void> {
  expect((await spawnCaptured(['sh', '-c', `printf 'go\\n' > ${resolve(run.out, 'release')}`])).code).toBe(0);
}

// The helper reads the tab holding A from the herdr-app document; the fixture's repo space starts with
// none, so a test writes its own tab whose block lists A's address (plan D8).
async function addTab(run: Run, name: string): Promise<void> {
  const docSchema = z.object({
    version: z.number(),
    value: z
      .object({
        spaces: z.array(z.object({ id: z.string(), name: z.string(), tabs: z.array(z.unknown()) }).passthrough()),
      })
      .passthrough(),
  });
  const doc = docSchema.parse(await run.core.rpc('doc.get', { name: 'herdr-app' }));
  const space = doc.value.spaces.find((s) => s.name === run.f.repo);
  if (space === undefined) throw new Error(`doc spaces: ${JSON.stringify(doc.value.spaces.map((s) => s.name))}`);
  const tab = {
    id: `tb-${name}`,
    name,
    type: 'row',
    root: {
      children: [{ content: { terminal: run.a }, id: `p-${run.a}`, type: 'block' }],
      id: `tb-${name}`,
      type: 'row',
    },
  };
  await run.core.rpc('doc.set', {
    name: 'herdr-app',
    value: {
      ...doc.value,
      spaces: doc.value.spaces.map((s) => (s.id === space.id ? { ...s, tabs: [tab] } : s)),
    },
    version: doc.version,
  });
}

test.each([
  ['claude', '/clear'],
  ['codex', '/new'],
  ['pi', '/new'],
  ['agy', '/clear'],
])(
  '%s: the reset helper runs its stages in order and fresh A gets the start prompt on a new transcript',
  async (kind: string, key: string) => {
    const run: Run = await startA(z.enum(['claude', 'codex', 'pi', 'agy']).parse(kind), 'switch');
    try {
      const start: string = `/chart-issues continue handover 2026-11-08T03:00:00Z door ${run.a} next /charts/next`;
      const address: string = await reset(run, start);
      const began: Step = await logged(run.log, 'started', run.left());
      await release(run);
      await exited(run, address);
      const log: Step[] = steps(run.log);
      expect(log.map((s: Step) => s.step)).toEqual(STAGES);
      // The name stage logs one skipped line per handover: only claude is named, and the fixture's repo
      // space holds no tab (criterion 3's no-tab and not-claude cases).
      const nameStep: Step | undefined = log.find((s: Step) => s.step === 'name');
      expect(nameStep?.result).toBe('skipped');
      expect(nameStep?.reason).toBe(
        kind === 'claude' ? 'no tab lists A or its name is blank' : 'harness is not claude',
      );
      const pre: string = z.string().parse(began.pre);
      // A logs a line only after it reads it, which can trail the helper's exit: its turn on the start
      // prompt has ended once that line is logged.
      const fresh: string = await turnOf(run, start);
      // The first task was written before the helper started, so it is no operator input past the boundary.
      expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task', key, start]);
      // Nothing reached A while a turn was open.
      expect(
        inputs(run)
          .slice(1)
          .filter((r: Received) => r.busy),
      ).toEqual([]);
      // The start prompt opened a new conversation, and fresh A's own lookup names it; afterwards an outside
      // lookup agrees (pi's argv still names the first conversation, its published label answers).
      expect(fresh).not.toBe(pre);
      expect(await lookup(run, kind === 'pi' ? { PI_SESSION_FILE: fresh } : {})).toBe(fresh);
      expect(await lookup(run, null)).toBe(fresh);
    } finally {
      await run.core.stop();
      run.f.clean();
    }
  },
);

test('claude: a label naming a transcript that is gone gives way to the conversation the session record names', async () => {
  const run: Run = await startA('claude', 'switch');
  try {
    const left: string = resolve(run.f.home, '.claude/projects/left-conversation.jsonl');
    expect((await run.core.hc(['label', run.a, `akrogon.transcript=${left}`])).code).toBe(0);
    const address: string = await reset(run, '/chart-issues continue handover t door x next /charts/next');
    const began: Step = await logged(run.log, 'started', run.left());
    await release(run);
    await exited(run, address);
    expect(steps(run.log).map((s: Step) => s.step)).toEqual(STAGES);
    const pre: string = z.string().parse(began.pre);
    expect(pre).not.toBe(left);
    expect(readFileSync(pre, 'utf8')).toContain('hold first task');
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test('claude: a session the record names wins over an older label even before its file is written', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const projects: string = resolve(f.home, '.claude/projects/-repo');
    mkdirSync(projects, { recursive: true });
    mkdirSync(resolve(f.home, '.claude/sessions'), { recursive: true });
    const old: string = resolve(projects, 'old-conversation.jsonl');
    appendFileSync(old, '{}\n');
    // A claude stand-in: its record names conversation "new", whose file does not exist yet.
    const record: string =
      'printf \'{"sessionId":"new","procStart":"%s"}\' "$(awk \'{print $22}\' /proc/$$/stat)" > "$HOME/.claude/sessions/$$.json.tmp"; mv "$HOME/.claude/sessions/$$.json.tmp" "$HOME/.claude/sessions/$$.json"; exec sleep 300';
    const started: SpawnResult = await core.hc([
      'run',
      '--bg',
      '--json',
      '--no-parent',
      '--cwd',
      f.root,
      '--',
      'env',
      `HOME=${f.home}`,
      'sh',
      '-c',
      record,
    ]);
    expect(started.code).toBe(0);
    const a: string = z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
    const pid: number = z.number().parse((await core.get(a)).pid);
    const recordPath: string = resolve(f.home, '.claude/sessions', `${pid}.json`);
    await readMarker(recordPath);
    expect((await core.hc(['label', a, `akrogon.transcript=${old}`])).code).toBe(0);
    const lookup = async (): Promise<string> =>
      (
        await spawnCaptured(
          [process.execPath, resolve(import.meta.dir, '../skills/chart-issues/scripts/transcript.ts'), a],
          { cwd: f.root, env: { ...core.env, HOME: f.home, AKROGON_HOME: f.home } },
        )
      ).stdout.trim();
    expect(await lookup()).toBe('-');
    expect((await core.get(a)).labels['akrogon.transcript']).toBe(old);
    const current: string = resolve(projects, 'new.jsonl');
    appendFileSync(current, '{}\n');
    expect(await lookup()).toBe(current);
    expect((await core.get(a)).labels['akrogon.transcript']).toBe(current);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('pi: a label older than the conversation pi started with, or a pi file from another session, does not answer for it', async () => {
  const run: Run = await startA('pi', 'switch');
  try {
    const folder: string = resolve(run.f.home, '.pi/agent/sessions', `--${run.f.root.replace(/[/.]/g, '-')}--`);
    const left: string = resolve(folder, `1_${randomUUID()}.jsonl`);
    appendFileSync(left, '{}\n');
    utimesSync(left, new Date(0), new Date(0));
    expect((await run.core.hc(['label', run.a, `akrogon.transcript=${left}`])).code).toBe(0);
    const started: string = await lookup(run, null);
    expect(started).not.toBe(left);
    expect(readFileSync(started, 'utf8')).toContain('hold first task');
    // The same address in another hc session is another terminal: its pi file is not this seat's.
    expect(await lookup(run, { HC_SESSION: 'elsewhere', PI_SESSION_FILE: left })).toBe(started);
    expect((await run.core.get(run.a)).labels['akrogon.transcript']).toBe(started);
    utimesSync(left, new Date(), new Date(Date.now() + 60_000));
    expect((await run.core.hc(['label', run.a, `akrogon.transcript=${left}`])).code).toBe(0);
    expect(await lookup(run, null)).toBe(left);
  } finally {
    await release(run);
    await run.core.stop();
    run.f.clean();
  }
});

test('a helper that fails before its first stage leaves its error in the log', async () => {
  const run: Run = await startA('claude', 'switch');
  try {
    await exited(run, await reset(run, ''));
    expect(readFileSync(run.log, 'utf8')).toMatch(/too_small|ZodError/);
    expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task']);
  } finally {
    await release(run);
    await run.core.stop();
    run.f.clean();
  }
});

test('an operator input record in A transcript after the helper started cancels the reset with nothing sent', async () => {
  const run: Run = await startA('claude', 'switch');
  try {
    // A named tab alone would send a rename: the cancel must stop before the name stage too (criterion 5).
    await addTab(run, 'c-akrogon');
    const address: string = await reset(run, '/chart-issues continue handover t door x next /charts/next');
    const began: Step = await logged(run.log, 'started', run.left());
    appendFileSync(
      z.string().parse(began.pre),
      `${JSON.stringify({ type: 'user', origin: { kind: 'human' }, message: { role: 'user', content: 'wait' } })}\n`,
    );
    await release(run);
    await exited(run, address);
    expect(steps(run.log).map((s: Step) => [s.step, s.result])).toEqual([
      ['started', expect.any(String)],
      ['wait-turn-end', expect.any(String)],
      ['input-check', 'superseded'],
    ]);
    expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task']);
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test('the helper sends nothing while A turn stays open past the bound', async () => {
  const run: Run = await startA('claude', 'switch');
  try {
    const address: string = await reset(run, '/chart-issues continue handover t door x next /charts/next', {
      DOOR_RESET_TURN_BOUND_MS: '1500',
    });
    await exited(run, address);
    expect(steps(run.log).map((s: Step) => [s.step, s.result])).toEqual([
      ['started', expect.any(String)],
      ['wait-turn-end', 'turn open'],
    ]);
    expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task']);
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test('a reset that leaves A on the same transcript lands the start prompt there, where A own lookup names the entry path', async () => {
  const run: Run = await startA('claude', 'noswitch');
  try {
    const start: string = '/chart-issues continue handover t door x next /charts/next';
    const address: string = await reset(run, start);
    const began: Step = await logged(run.log, 'started', run.left());
    await release(run);
    await exited(run, address);
    expect(steps(run.log).map((s: Step) => s.step)).toEqual(STAGES);
    expect(steps(run.log).find((s: Step) => s.step === 'name')).toMatchObject({
      result: 'skipped',
      reason: 'no tab lists A or its name is blank',
    });
    const pre: string = z.string().parse(began.pre);
    // The receiving session's check (chart-issues SKILL.md) compares this answer with the entry and stops.
    expect(await turnOf(run, start)).toBe(pre);
    expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task', '/clear', start]);
    expect(await lookup(run, {})).toBe(pre);
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test('claude: a session with its own name logs name kept and sends no rename', async () => {
  const run: Run = await startA('claude', 'switch');
  try {
    await release(run);
    const pre: string = await turnOf(run, 'hold first task');
    // The session's own name is the last custom-title in the pre-reset transcript (criterion 1).
    appendFileSync(
      pre,
      `${JSON.stringify({ type: 'custom-title', customTitle: 'first-name' })}\n${JSON.stringify({ type: 'custom-title', customTitle: 'c-Last Name_2' })}\n`,
    );
    const start: string = '/chart-issues continue handover t door x next /charts/next';
    const address: string = await reset(run, start);
    await exited(run, address);
    const nameStep: Step | undefined = steps(run.log).find((s: Step) => s.step === 'name');
    expect(nameStep).toMatchObject({ result: 'kept', name: 'c-Last Name_2' });
    expect(await turnOf(run, start)).not.toBe(pre);
    expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task', '/clear', start]);
    expect(
      inputs(run)
        .slice(1)
        .filter((r: Received) => r.busy),
    ).toEqual([]);
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test('claude: a session with no name in a named tab gets the tab name sent and the reset waits for the rename turn', async () => {
  const run: Run = await startA('claude', 'switch');
  try {
    await release(run);
    const pre: string = await turnOf(run, 'hold first task');
    // A blank customTitle counts as no name of its own, so the tab name is sent verbatim.
    appendFileSync(pre, `${JSON.stringify({ type: 'custom-title', customTitle: '' })}\n`);
    await addTab(run, 'C Tab_4');
    const start: string = '/chart-issues continue handover t door x next /charts/next';
    const address: string = await reset(run, start);
    await exited(run, address);
    expect(steps(run.log).find((s: Step) => s.step === 'name')).toMatchObject({
      result: 'sent',
      name: 'C Tab_4',
    });
    const fresh: string = await turnOf(run, start);
    const got = agentLines(run);
    const rename: number = got.findIndex((l) => 'input' in l && l.input === '/rename C Tab_4');
    const clear: number = got.findIndex((l) => 'input' in l && l.input === '/clear');
    expect(rename).toBeGreaterThan(0);
    expect(clear).toBeGreaterThan(rename);
    // The reset is typed only after the rename turn has ended, so it cannot glue to it (criterion 2).
    expect(got.slice(rename + 1, clear).some((l) => 'turnEnd' in l)).toBe(true);
    expect(
      inputs(run)
        .slice(1)
        .filter((r: Received) => r.busy),
    ).toEqual([]);
    // The receiving session reads the name from its transcript, not the log or the inputs.
    expect(fresh).not.toBe(pre);
    expect(JSON.parse(readFileSync(fresh, 'utf8').split('\n')[0])).toEqual({
      type: 'custom-title',
      customTitle: 'C Tab_4',
    });
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test.each([
  ['', 'no tab lists A or its name is blank'],
  ['Tab\tName', 'name holds a control character or line break'],
])('claude: the name stage logs skipped for tab name %j', async (tabName: string, reason: string) => {
  const run: Run = await startA('claude', 'switch');
  try {
    await release(run);
    await turnOf(run, 'hold first task');
    await addTab(run, tabName);
    const start: string = '/chart-issues continue handover t door x next /charts/next';
    const address: string = await reset(run, start);
    await exited(run, address);
    expect(steps(run.log).map((s: Step) => s.step)).toEqual(STAGES);
    expect(steps(run.log).find((s: Step) => s.step === 'name')).toMatchObject({ result: 'skipped', reason });
    await turnOf(run, start);
    expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task', '/clear', start]);
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test('claude: a rename turn still open at the bound stops the helper before the reset', async () => {
  const run: Run = await startA('claude', 'switch');
  try {
    await release(run);
    await turnOf(run, 'hold first task');
    await addTab(run, 'hold Door');
    const address: string = await reset(run, '/chart-issues continue handover t door x next /charts/next', {
      DOOR_RESET_TURN_BOUND_MS: '3000',
    });
    // Criterion 4: the helper exits non-zero, not merely finishes — the wait's JSON carries its exit code.
    const exit: number | null = await exited(run, address);
    expect(exit).toBe(1);
    expect(steps(run.log).map((s: Step) => [s.step, s.result])).toEqual([
      ['started', expect.any(String)],
      ['wait-turn-end', expect.any(String)],
      ['input-check', 'none'],
      ['name', 'turn open'],
    ]);
    expect(inputs(run).map((r: Received) => r.input)).toEqual(['hold first task', '/rename hold Door']);
  } finally {
    // The rename turn holds on the fifo; release it only if it was ever sent (a helper that stopped
    // earlier leaves no reader, and a write would block).
    if (agentLines(run).some((l) => 'input' in l && l.input === '/rename hold Door')) await release(run);
    await run.core.stop();
    run.f.clean();
  }
});

// The lock-route stand-ins (criteria 1 to 4): a real process in an hc terminal that makes itself
// non-dumpable with prctl(PR_SET_DUMPABLE, 0) when its role says refused, then holds real FLOCKs on
// lock files or open rollouts under a temp codex home. `hold <marker> <refused> <kind> <path>...`
// holds every path (kind lock takes an exclusive flock on each); `wait <marker> <lock>` writes its
// marker then blocks on the flock; `pair` runs a leader holding its path while a child moved into
// the terminal foreground (setpgid + tcsetpgrp) holds the child's path, so the terminal pid and
// the foreground pid are two different real processes. Markers are written only after the role's
// descriptors are held (for wait, before the blocking flock), so a read marker proves the setup.
const standinSource: string = `
import ctypes, fcntl, os, signal, subprocess, sys, time

def setup(refused, kind, path):
    if refused == '1':
        ctypes.CDLL(None).prctl(4, 0, 0, 0, 0)
    parent = os.path.dirname(path)
    if parent:
        os.makedirs(parent, exist_ok=True)
    fd = open(path, 'a+')
    if kind == 'lock':
        fcntl.flock(fd, fcntl.LOCK_EX)
    return fd

def sleep_forever():
    while True:
        time.sleep(3600)

mode = sys.argv[1]
if mode == 'hold':
    held = [setup(sys.argv[3], sys.argv[4], path) for path in sys.argv[5:]]
    with open(sys.argv[2], 'w') as marker:
        marker.write(str(os.getpid()))
    sleep_forever()
elif mode == 'wait':
    ctypes.CDLL(None).prctl(4, 0, 0, 0, 0)
    os.makedirs(os.path.dirname(sys.argv[3]), exist_ok=True)
    with open(sys.argv[2], 'w') as marker:
        marker.write(str(os.getpid()))
    fd = open(sys.argv[3], 'a+')
    fcntl.flock(fd, fcntl.LOCK_EX)
    sleep_forever()
elif mode == 'child':
    signal.signal(signal.SIGTTOU, signal.SIG_IGN)
    os.setpgid(0, 0)
    os.tcsetpgrp(0, os.getpgrp())
    held = setup(sys.argv[3], sys.argv[4], sys.argv[5])
    with open(sys.argv[2], 'w') as marker:
        marker.write(str(os.getpid()))
    sleep_forever()
elif mode == 'pair':
    held = setup(sys.argv[4], sys.argv[5], sys.argv[6])
    child = subprocess.Popen([sys.executable, os.path.abspath(__file__), 'child', sys.argv[3], sys.argv[7], sys.argv[8], sys.argv[9]])
    with open(sys.argv[2], 'w') as marker:
        marker.write(str(os.getpid()) + ' ' + str(child.pid))
    child.wait()
`;

function writeStandin(f: Fixture): string {
  const path: string = resolve(f.home, 'lock-standin.py');
  writeFileSync(path, standinSource);
  return path;
}

async function startStandin(core: HcCore, f: Fixture, script: string, args: string[]): Promise<string> {
  const started: SpawnResult = await core.hc([
    'run',
    '--bg',
    '--json',
    '--no-parent',
    '--cwd',
    f.root,
    '--',
    'env',
    `HOME=${f.home}`,
    z.string().parse(Bun.which('python3')),
    script,
    ...args,
  ]);
  expect(started.code).toBe(0);
  return z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
}

function codexRollout(home: string, id: string, payloadId: string = id): string {
  const dir: string = resolve(home, 'sessions', '2026', '12', '12');
  mkdirSync(dir, { recursive: true });
  const path: string = resolve(dir, `rollout-20261212T000000-${id}.jsonl`);
  writeFileSync(path, `${JSON.stringify({ type: 'session_meta', payload: { id: payloadId } })}\n`);
  return path;
}

function lockFile(home: string, id: string): string {
  return resolve(home, 'thread-writer-locks', `${id}.lock`);
}

// What a lookup through the door script prints for a terminal, with CODEX_HOME pointed at the temp home.
async function lockLookup(core: HcCore, f: Fixture, a: string, home: string): Promise<string> {
  const looked: SpawnResult = await spawnCaptured(
    [process.execPath, resolve(import.meta.dir, '../skills/chart-issues/scripts/transcript.ts'), a],
    { cwd: f.root, env: { ...core.env, HOME: f.home, AKROGON_HOME: f.home, CODEX_HOME: home } },
  );
  expect(looked.code).toBe(0);
  return looked.stdout.trim();
}

function procReadCodes(pid: number): string[] {
  const read = (name: string): string => {
    try {
      if (name === 'fd') readdirSync(`/proc/${pid}/fd`);
      else readFileSync(`/proc/${pid}/environ`);
      return 'readable';
    } catch (error) {
      return z.string().parse((error as NodeJS.ErrnoException).code);
    }
  };
  return [read('environ'), read('fd')];
}

function expectRefused(pid: number): void {
  for (const code of procReadCodes(pid)) expect(['EACCES', 'EPERM']).toContain(code);
}

function expectReadable(pid: number): void {
  expect(procReadCodes(pid)).toEqual(['readable', 'readable']);
}

async function waitLockLine(pid: number, waiter: boolean): Promise<string> {
  const deadline: number = Date.now() + 15_000;
  for (;;) {
    const lines: string[] = readFileSync('/proc/locks', 'utf8')
      .split('\n')
      .filter((line: string) => line.includes(` ${pid} `));
    const hit: string | undefined = lines.find((line: string) => (waiter ? line.includes('->') : !line.includes('->')));
    if (hit !== undefined) return hit;
    if (Date.now() > deadline)
      throw new Error(`no ${waiter ? 'waiter' : 'holder'} lock line for ${pid}: ${lines.join(';')}`);
    await Bun.sleep(50);
  }
}

async function waitForeground(core: HcCore, a: string, pid: number): Promise<void> {
  const deadline: number = Date.now() + 15_000;
  for (;;) {
    const seen = z
      .object({ foreground: z.object({ pid: z.number() }).nullable().optional() })
      .passthrough()
      .parse(JSON.parse((await core.hc(['get', '--json', a])).stdout));
    if (seen.foreground?.pid === pid) return;
    if (Date.now() > deadline)
      throw new Error(`terminal ${a} foreground never became ${pid}: ${JSON.stringify(seen.foreground)}`);
    await Bun.sleep(100);
  }
}

test('lock route: a refused seat holding one thread lock names its rollout', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const home: string = resolve(f.home, 'codex');
    const id: string = randomUUID();
    const want: string = codexRollout(home, id);
    const marker: string = resolve(f.home, 'ready');
    const a: string = await startStandin(core, f, writeStandin(f), ['hold', marker, '1', 'lock', lockFile(home, id)]);
    const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
    expect((await core.get(a)).pid).toBe(pid);
    expectRefused(pid);
    expect(await lockLookup(core, f, a, home)).toBe(want);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('lock route: a refused seat with no rollout for its thread does not answer from its label', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const home: string = resolve(f.home, 'codex');
    const id: string = randomUUID();
    const label: string = codexRollout(home, randomUUID());
    utimesSync(label, new Date(0), new Date(0));
    const marker: string = resolve(f.home, 'ready');
    const a: string = await startStandin(core, f, writeStandin(f), ['hold', marker, '1', 'lock', lockFile(home, id)]);
    const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
    expect((await core.hc(['label', a, `akrogon.transcript=${label}`])).code).toBe(0);
    expectRefused(pid);
    expect(await lockLookup(core, f, a, home)).toBe('-');
  } finally {
    await core.stop();
    f.clean();
  }
});

test('lock route: a refused seat holding two thread locks names nothing', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const home: string = resolve(f.home, 'codex');
    const ids: string[] = [randomUUID(), randomUUID()];
    for (const id of ids) codexRollout(home, id);
    const marker: string = resolve(f.home, 'ready');
    const a: string = await startStandin(core, f, writeStandin(f), [
      'hold',
      marker,
      '1',
      'lock',
      ...ids.map((id: string) => lockFile(home, id)),
    ]);
    const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
    expectRefused(pid);
    expect(await lockLookup(core, f, a, home)).toBe('-');
  } finally {
    await core.stop();
    f.clean();
  }
});

test('lock route: a rollout whose payload id differs from the lock thread names nothing', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const home: string = resolve(f.home, 'codex');
    const id: string = randomUUID();
    codexRollout(home, id, randomUUID());
    const marker: string = resolve(f.home, 'ready');
    const a: string = await startStandin(core, f, writeStandin(f), ['hold', marker, '1', 'lock', lockFile(home, id)]);
    const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
    expectRefused(pid);
    expect(await lockLookup(core, f, a, home)).toBe('-');
  } finally {
    await core.stop();
    f.clean();
  }
});

test('lock route: a refused seat blocked on another process lock names nothing', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  let holder: Bun.Subprocess | null = null;
  try {
    const home: string = resolve(f.home, 'codex');
    const id: string = randomUUID();
    codexRollout(home, id);
    mkdirSync(resolve(home, 'thread-writer-locks'), { recursive: true });
    holder = Bun.spawn([z.string().parse(Bun.which('flock')), '-xF', lockFile(home, id), 'sleep', '300'], {
      stdout: 'ignore',
      stderr: 'ignore',
    });
    expect(await waitLockLine(holder.pid, false)).not.toContain('->');
    const marker: string = resolve(f.home, 'ready');
    const a: string = await startStandin(core, f, writeStandin(f), ['wait', marker, lockFile(home, id)]);
    const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
    expectRefused(pid);
    expect(await waitLockLine(pid, true)).toContain('->');
    expect(await lockLookup(core, f, a, home)).toBe('-');
  } finally {
    holder?.kill();
    if (holder !== null) await holder.exited;
    await core.stop();
    f.clean();
  }
});

test('lock route: a readable seat with two open rollouts names nothing', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const home: string = resolve(f.home, 'codex');
    const older: string = codexRollout(home, randomUUID());
    const newer: string = codexRollout(home, randomUUID());
    utimesSync(older, new Date('2020-01-01T00:00:00Z'), new Date('2020-01-01T00:00:00Z'));
    utimesSync(newer, new Date('2021-01-01T00:00:00Z'), new Date('2021-01-01T00:00:00Z'));
    const marker: string = resolve(f.home, 'ready');
    const a: string = await startStandin(core, f, writeStandin(f), ['hold', marker, '0', 'rollout', older, newer]);
    const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
    expectReadable(pid);
    expect(await lockLookup(core, f, a, home)).toBe('-');
  } finally {
    await core.stop();
    f.clean();
  }
});

async function spawnHolder(
  script: string,
  marker: string,
  args: string[],
): Promise<{ proc: Bun.Subprocess; pid: number }> {
  const proc: Bun.Subprocess = Bun.spawn([z.string().parse(Bun.which('python3')), script, 'hold', marker, ...args], {
    stdout: 'ignore',
    stderr: 'ignore',
  });
  const pid: number = z.number().parse(parseInt((await readMarker(marker)).trim()));
  expect(proc.pid).toBe(pid);
  return { proc, pid };
}

// Readable-first cannot be built through an hc terminal: hc omits the foreground field for a
// non-dumpable foreground process, so that pid never reaches seatPids there. The brief allows this
// order at the function that combines the seat pids instead, with two real processes.
test('lock route: combining two real seat pids returns the naming path in either order', async () => {
  const f: Fixture = await fixture();
  const holders: Bun.Subprocess[] = [];
  try {
    const home: string = resolve(f.home, 'codex');
    const want: string = codexRollout(home, randomUUID());
    const script: string = writeStandin(f);
    const readable = await spawnHolder(script, resolve(f.home, 'readable-ready'), ['0', 'rollout', want]);
    holders.push(readable.proc);
    const refused = await spawnHolder(script, resolve(f.home, 'refused-ready'), [
      '1',
      'lock',
      lockFile(home, randomUUID()),
    ]);
    holders.push(refused.proc);
    expectReadable(readable.pid);
    expectRefused(refused.pid);
    const mod = (await import('../src/transcript')) as unknown as {
      fromProcess?: (pid: number) => { path: string | null } | null;
      combineNamed?: (answers: ({ path: string | null } | null)[]) => { path: string | null } | undefined;
    };
    const fromProcess = mod.fromProcess;
    const combineNamed = mod.combineNamed;
    if (fromProcess === undefined || combineNamed === undefined)
      throw new Error('transcript does not export fromProcess/combineNamed for the seat-pid combination proof');
    const readableAnswer = fromProcess(readable.pid);
    expect(readableAnswer).toEqual({ path: want });
    const refusedAnswer = fromProcess(refused.pid);
    expect(refusedAnswer).toEqual({ path: null });
    expect(combineNamed([readableAnswer, refusedAnswer])?.path).toBe(want);
    expect(combineNamed([refusedAnswer, readableAnswer])?.path).toBe(want);
  } finally {
    for (const proc of holders) proc.kill();
    for (const proc of holders) await proc.exited;
    f.clean();
  }
});

test('lock route: a refused terminal pid naming nothing gives way to a readable foreground pid naming its rollout', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const home: string = resolve(f.home, 'codex');
    const want: string = codexRollout(home, randomUUID());
    const marker: string = resolve(f.home, 'leader-ready');
    const childMarker: string = resolve(f.home, 'child-ready');
    const a: string = await startStandin(core, f, writeStandin(f), [
      'pair',
      marker,
      childMarker,
      '1',
      'lock',
      lockFile(home, randomUUID()),
      '0',
      'rollout',
      want,
    ]);
    const [leaderPid, childPid]: number[] = (await readMarker(marker))
      .trim()
      .split(' ')
      .map((part: string) => z.number().parse(parseInt(part)));
    expect(z.number().parse(parseInt((await readMarker(childMarker)).trim()))).toBe(childPid);
    await waitForeground(core, a, z.number().parse(childPid));
    expect((await core.get(a)).pid).toBe(leaderPid);
    expectRefused(z.number().parse(leaderPid));
    expectReadable(z.number().parse(childPid));
    expect(await lockLookup(core, f, a, home)).toBe(want);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('lock route: a seat whose process has exited still answers from its label', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const home: string = resolve(f.home, 'codex');
    const label: string = codexRollout(home, randomUUID());
    // The label is set from outside and the process then exits: an inner `hc label` intermittently hangs
    // the pane on repeated runs (verify logs check-test-1797095446080, check-door-reset-rerun5-1797096392059).
    const marker: string = resolve(f.home, 'exited-ready');
    const started: SpawnResult = await core.hc([
      'run',
      '--bg',
      '--json',
      '--no-parent',
      '--cwd',
      f.root,
      '--',
      'env',
      `HOME=${f.home}`,
      'sh',
      '-c',
      'printf %s $$ > "$1"; exec sleep 300',
      'sh',
      marker,
    ]);
    expect(started.code).toBe(0);
    const a: string = z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
    await readMarker(marker);
    expect((await core.hc(['label', a, `akrogon.transcript=${label}`])).code).toBe(0);
    expect((await core.hc(['kill', a])).code).toBe(0);
    await core.waitFor(a, (t) => t.state === 'finished');
    expect(await lockLookup(core, f, a, home)).toBe(label);
  } finally {
    await core.stop();
    f.clean();
  }
});
