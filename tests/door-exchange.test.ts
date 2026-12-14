// Criterion 1: the chart door's exchange wiring on a real hc core with stand-in consultants. The
// raw-wait cases below run `hc wait --children any` directly from a door terminal: they prove the
// contract skills/watch-issues/SKILL.md's Wait step relies on, not the exchange runner, which wakes
// on the hc event stream and never waits.
import { test, expect } from 'bun:test';
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  watch,
  writeFileSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import { basename, resolve } from 'node:path';
import { z } from 'zod';
import { cli, fixture, WAIT_MS, type Fixture } from './helpers';
import { hcCore, procFile, type HcCore, type Terminal, stopCoresAfterFile } from './hc-fixture';
import { descendantsOf } from './isolation';
import { spawnCaptured, writeYaml, type SpawnResult } from '../src/shell';
import { hcReader } from '../src/hc';

stopCoresAfterFile();

// Each consultant's task names a key; its hook holds on the fifo go-<key> until the test opens it,
// then does the scripted thing. `hold-<key>` is never written, so a holding consultant keeps working.
const HOOK: string = `#!/bin/sh
dir=$(dirname "$0")
key=\${2##* }
hold() { [ -p "$dir/hold-$key" ] || mkfifo "$dir/hold-$key"; read _ < "$dir/hold-$key"; }
read _ < "$dir/go-$key"
case "$2" in
report*) printf 'notes\\n' > "$dir/return-$key"; door=\${2#report }; hc send "\${door% *}" "done $key: $dir/return-$key"; hold ;;
block*) printf '\\033]7501;state=blocked:kind=permission:msg=Allow?\\007'; hold ;;
error*) printf '\\033]7501;state=error\\007'; hold ;;
exit*) kill -9 "$PPID" ;;
hold*) hold ;;
stop*) : ;;
esac
`;

type Door = { address: string; dir: string };

async function setup(): Promise<{ f: Fixture; core: HcCore }> {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  writeFileSync(resolve(core.standin, 'hook'), HOOK);
  chmodSync(resolve(core.standin, 'hook'), 0o755);
  return { f, core };
}

// The door reports agent status like a door agent (hc wraps a message to an agent as `<hc from=...>`),
// waits for `go`, runs `hc wait --children any` `waits` times in its own turn (wait.json, wait2.json, ...),
// then keeps the first line typed into it.
async function startDoor(core: HcCore, f: Fixture, name: string, waits: number): Promise<Door> {
  const dir: string = resolve(f.home, name);
  await spawnCaptured(['mkdir', '-p', dir]);
  const wait = (n: number): string => {
    const tag: string = n === 1 ? 'wait' : `wait${n}`;
    // Each wait's timeout differs so its argv names it; the code file appears whole, after the wait ended.
    return `hc wait --children any --json --timeout ${19 + n} > ${dir}/${tag}.json 2> ${dir}/${tag}.err; echo $? > ${dir}/${tag}.tmp; mv ${dir}/${tag}.tmp ${dir}/${tag}.code; `;
  };
  const script: string = `set -m; printf '\\033]7501;state=idle\\007'; read go; printf '\\033]7501;state=working\\007'; ${Array.from({ length: waits }, (_: unknown, i: number) => wait(i + 1)).join('')}IFS= read -r line; printf '%s\\n' "$line" > ${dir}/inbox; exec cat`;
  const started: SpawnResult = await core.hc([
    'run',
    '--bg',
    '--json',
    '--no-parent',
    '--name',
    name,
    '--cwd',
    f.root,
    '--',
    'bash',
    '-c',
    script,
  ]);
  expect(started.code).toBe(0);
  return { address: z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address, dir };
}

async function consult(f: Fixture, core: HcCore, door: Door, letter: string, task: string): Promise<Terminal> {
  const key: string = task.split(' ').at(-1) ?? task;
  const fifo: string = resolve(core.standin, `go-${key}`);
  expect((await spawnCaptured(['mkfifo', fifo])).code).toBe(0);
  const started = await cli(
    f,
    ['seat', '--slot', letter, '--harness', 'fake', '--model', 'work', '--effort', 'low', '--task', task],
    f.root,
    { ...core.env, HC_TERMINAL_ID: door.address },
  );
  expect(started.code).toBe(0);
  const child: Terminal = (await core.terminals({ akrogon: '1' })).filter(
    (t: Terminal) => t.name === `${f.prefix}-slot-${letter}-${door.address}`,
  )[0];
  expect(child.parent).toBe(door.address);
  expect(child.labels['akrogon.seat']).toBe(letter);
  return child;
}

// Follows the door's foreground program on hc events (snapshot first) until `until` holds for its argv;
// the timer only bounds the follow.
async function foreground(core: HcCore, door: Door, until: (argv: string[] | null) => boolean): Promise<void> {
  const child = Bun.spawn(['hc', 'events', '--json', '--terminal', door.address], {
    env: { ...process.env, ...core.env, HC_SESSION: core.session },
    stdout: 'pipe',
    stderr: 'ignore',
  });
  const timer = setTimeout(() => child.kill(), WAIT_MS);
  const fg = z.object({ argv: z.array(z.string()) }).nullable();
  let buffer: string = '';
  const reader = hcReader(new Set(['foreground']));
  let reached: boolean = false;
  for await (const chunk of child.stdout) {
    buffer += new TextDecoder().decode(chunk);
    const lines: string[] = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines.filter((l: string) => l.trim() !== '')) {
      const read = reader(JSON.parse(line));
      if (read === null) continue;
      const message = z
        .object({
          terminals: z.array(z.object({ foreground: fg.optional() })).optional(),
          params: z.object({ type: z.string(), data: z.unknown() }).optional(),
        })
        .parse('snapshot' in read ? read.snapshot : read.event);
      const argv: string[] | null | undefined =
        message.terminals !== undefined
          ? (message.terminals[0]?.foreground?.argv ?? null)
          : message.params?.type === 'foreground'
            ? (fg.parse(message.params.data)?.argv ?? null)
            : undefined;
      if (argv !== undefined && until(argv)) reached = true;
    }
    if (reached) break;
  }
  clearTimeout(timer);
  child.kill();
  expect(reached).toBe(true);
}

const inWait = (argv: string[] | null): argv is string[] => argv !== null && argv[0] === 'hc' && argv[1] === 'wait';
const inWaitNumber =
  (n: number) =>
  (argv: string[] | null): boolean =>
    inWait(argv) && argv.at(-1) === String(19 + n);

// Resolves when `path` exists, woken by the folder's change events; the timer only bounds it.
function appears(path: string, ms: number = WAIT_MS): Promise<void> {
  return new Promise<void>((done, fail) => {
    const watcher = watch(resolve(path, '..'), () => {
      if (!existsSync(path)) return;
      clearTimeout(timer);
      watcher.close();
      done();
    });
    const timer = setTimeout(() => {
      watcher.close();
      fail(new Error(`${path} did not appear in ${ms} ms`));
    }, ms);
    if (existsSync(path)) {
      clearTimeout(timer);
      watcher.close();
      done();
    }
  });
}

async function trigger(core: HcCore, key: string): Promise<void> {
  expect((await spawnCaptured(['sh', '-c', `printf 'go\\n' > ${resolve(core.standin, `go-${key}`)}`])).code).toBe(0);
}

async function exchange(
  name: (f: Fixture) => string,
  letters: [string, string],
  tasks: (door: Door) => [string, string],
  triggers: string[],
): Promise<{ f: Fixture; core: HcCore; door: Door; children: Terminal[]; ended: { code: string; json: string } }> {
  const { f, core } = await setup();
  const door: Door = await startDoor(core, f, name(f), 1);
  const [first, second] = tasks(door);
  const children: Terminal[] = [
    await consult(f, core, door, letters[0], first),
    await consult(f, core, door, letters[1], second),
  ];
  expect((await core.hc(['send', door.address, 'go'])).code).toBe(0);
  await foreground(core, door, inWait);
  for (const key of triggers) await trigger(core, key);
  await appears(`${door.dir}/wait.code`);
  const ended: { code: string; json: string } = {
    code: readFileSync(`${door.dir}/wait.code`, 'utf8').trim(),
    json: readFileSync(`${door.dir}/wait.json`, 'utf8'),
  };
  return { f, core, door, children, ended };
}

test('a consultant report ends the wait at once and arrives as an <hc> message while a sibling still works', async () => {
  const run = await exchange(
    (f) => `${f.prefix}-door-report`,
    ['b', 'c'],
    (door) => [`report ${door.address} kb`, 'hold kc'],
    ['kb'],
  );
  try {
    expect(run.ended.code).toBe('0');
    expect((await run.core.get(run.children[1].address)).status?.state).toBe('working');
    await foreground(run.core, run.door, (argv) => argv !== null && argv[0] === 'cat');
    const inbox: string = readFileSync(`${run.door.dir}/inbox`, 'utf8');
    expect(inbox).toContain(`<hc from=`);
    expect(inbox).toContain(`done kb: ${resolve(run.core.standin, 'return-kb')}`);
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test.each([
  ['blocked', 'block'],
  ['errored', 'error'],
  ['exited', 'exit'],
])('a %s consultant ends the wait at once while a sibling still works', async (_label: string, action: string) => {
  const run = await exchange(
    (f) => `${f.prefix}-door-${action}`,
    ['d', 'e'],
    () => [`${action} k${action}`, `hold h${action}`],
    [`k${action}`],
  );
  try {
    expect(run.ended.code).toBe('0');
    expect((await run.core.get(run.children[1].address)).status?.state).toBe('working');
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

test('the wait ends when every consultant stopped working without a report', async () => {
  const run = await exchange(
    (f) => `${f.prefix}-door-stop`,
    ['f', 'g'],
    () => ['stop kf', 'stop kg'],
    ['kf', 'kg'],
  );
  try {
    expect(run.ended.code).toBe('0');
    for (const child of run.children) expect((await run.core.get(child.address)).status?.state).not.toBe('working');
  } finally {
    await run.core.stop();
    run.f.clean();
  }
});

// D4: the door re-arms the wait after each wake; news it already saw must not end the next wait.
test('a re-armed wait ignores the report it already woke on and ends on the next consultant news', async () => {
  const { f, core } = await setup();
  try {
    const door: Door = await startDoor(core, f, `${f.prefix}-door-rearm`, 2);
    const reporter: Terminal = await consult(f, core, door, 'h', `report ${door.address} kh`);
    const blocker: Terminal = await consult(f, core, door, 'i', 'block ki');
    expect((await core.hc(['send', door.address, 'go'])).code).toBe(0);
    await foreground(core, door, inWait);
    await trigger(core, 'kh');
    await appears(`${door.dir}/wait.code`);
    expect(readFileSync(`${door.dir}/wait.code`, 'utf8').trim()).toBe('0');
    // News that lands before the re-armed wait starts is not news to it, so the blocker blocks only once it runs.
    await foreground(core, door, inWaitNumber(2));
    expect((await core.get(blocker.address)).status?.state).toBe('working');
    await trigger(core, 'ki');
    await appears(`${door.dir}/wait2.code`);
    expect(readFileSync(`${door.dir}/wait2.code`, 'utf8').trim()).toBe('0');
    const woke = z.object({
      reason: z.string(),
      from: z.string().optional(),
      children: z.array(z.object({ terminal: z.string(), status: z.string().nullable() })),
    });
    const first = woke.parse(JSON.parse(readFileSync(`${door.dir}/wait.json`, 'utf8')));
    expect([first.reason, first.from]).toEqual(['message', reporter.address]);
    const second = woke.parse(JSON.parse(readFileSync(`${door.dir}/wait2.json`, 'utf8')));
    expect(second.children.map((c) => [c.terminal, c.status])).toEqual([[blocker.address, 'blocked']]);
  } finally {
    await core.stop();
    f.clean();
  }
});

// The exchange runner (skills/chart-issues/scripts/exchange.ts), run as the door runs it: from the door's
// own terminal, so its hc sends carry the door's identity (collect follows the hc event stream; it spawns
// no hc wait). The door is a
// terminal that stays working and runs each numbered command written to its `cmd` fifo. A is the door:
// its transcript is a claude-shaped file named by the door terminal's akrogon.transcript label, where the
// test writes what a claude door writes at arrival (a queued_command record with a human origin, for typed
// keys and a stranger's hc message; a queue-operation enqueue record for B's question). Each consultant is the stand-in: its hook reads its seat letter from
// "You are slot <X>.", waits on go-<X> when that fifo exists, and does plan<turn>-<X>.
const exchangeScript: string = resolve(import.meta.dir, '../skills/chart-issues/scripts/exchange.ts');
const relabelScript: string = resolve(import.meta.dir, '../skills/chart-issues/scripts/relabel.ts');

const EXCHANGE_HOOK: string = `#!/bin/sh
dir=$(dirname "$0")
t="$1"
hold() { [ -p "$dir/hold-$t" ] || mkfifo "$dir/hold-$t"; read _ < "$dir/hold-$t"; }
case "$2" in
warmup*) exit 0 ;;
busy*) hold; exit 0 ;;
"You are slot "*) letter=$(printf '%s' "$2" | cut -c14); printf '%s' "$letter" > "$dir/letter-$t"; turn=1 ;;
*) letter=$(cat "$dir/letter-$t"); turn=2 ;;
esac
printf '%s\\n' "$(for b in $(cat "$dir/briefs" 2>/dev/null); do [ -s "$b" ] && echo y; done | wc -l)" > "$dir/seen-$letter-$turn"
if [ "$turn" = 1 ] && [ -p "$dir/go-$letter" ]; then read _ < "$dir/go-$letter"; fi
action=$(cat "$dir/plan$turn-$letter" 2>/dev/null || echo stop)
door=$(cat "$dir/door")
ret=$(cat "$dir/return-$letter")
case "$action" in
report) printf 'notes %s\\n' "$letter" > "$ret"; : > "$ret.done" ;;
marked) printf 'notes %s\\n' "$letter" > "$ret"; : > "$ret.done"; hold ;;
early) printf 'notes %s\\n' "$letter" > "$ret"; hold ;;
message) hc send "$door" "question from $letter: which intake?"; hold ;;
block) printf '\\033]7501;state=blocked:kind=permission:msg=Allow?\\007'; hold ;;
error) printf '\\033]7501;state=error\\007'; hold ;;
exit) kill -9 "$PPID" ;;
hold) hold ;;
stop) : ;;
esac
`;

const seatEntry = z.object({
  seat: z.string(),
  address: z.string(),
  name: z.string().nullable(),
  recipe: z.object({ harness: z.string(), model: z.string().optional(), effort: z.string().optional() }),
  session: z.string(),
});
type SeatEntry = z.infer<typeof seatEntry>;
const seatsFile = z.object({ opened: z.string(), seats: z.array(seatEntry) }).passthrough();

const receiptSchema = z
  .object({
    form: z.enum(['send', 'collect', 'run']),
    outcome: z.enum(['sent', 'collected', 'input', 'pending', 'check-in', 'unknown']),
    input: z.object({ from: z.string(), text: z.string() }).nullable().optional(),
    seats: z
      .array(
        z.object({
          letter: z.string(),
          address: z.string().nullable(),
          state: z.string(),
          reason: z.string().nullable().optional(),
        }),
      )
      .optional(),
    returns: z.array(z.string()).optional(),
    dropped: z.array(z.object({ letter: z.string(), address: z.string(), reason: z.string().min(1) })).optional(),
  })
  .passthrough();
type Receipt = z.infer<typeof receiptSchema>;

type Chart = {
  f: Fixture;
  core: HcCore;
  door: Door;
  chart: string;
  slots: string;
  batch: string;
  task: string;
  transcript: string;
  column: string;
};

const RECIPE: string = 'start:fake,work,low';

function readingRule(): string {
  const paragraphs: string[] = readFileSync(
    resolve(import.meta.dir, '../skills/chart-issues/assets/questions.md'),
    'utf8',
  ).split('\n\n');
  return z
    .string()
    .parse(paragraphs.find((p: string) => p.startsWith('A consultant reads process text by named section')));
}

function claudeTranscript(f: Fixture, name: string): string {
  const folder: string = resolve(f.home, '.claude/projects', `-${name}`);
  mkdirSync(folder, { recursive: true });
  const path: string = resolve(folder, `${randomUUID()}.jsonl`);
  writeFileSync(
    path,
    `${JSON.stringify({ type: 'user', origin: { kind: 'human' }, message: { content: 'start' } })}\n`,
  );
  return path;
}

// What claude writes into A's transcript when input arrives during a running call.
function queued(transcript: string, prompt: string): void {
  appendFileSync(
    transcript,
    `${JSON.stringify({ type: 'attachment', attachment: { type: 'queued_command', prompt, origin: { kind: 'human' } } })}\n`,
  );
}

async function exchangeChart(name: string, letters: string[], extraSeats: SeatEntry[] = []): Promise<Chart> {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  writeFileSync(resolve(core.standin, 'hook'), EXCHANGE_HOOK);
  chmodSync(resolve(core.standin, 'hook'), 0o755);
  const column: string = resolve(f.home, 'column.log');
  writeFileSync(resolve(f.home, 'bin/herdr-consultant-column'), `#!/bin/sh\nprintf '%s\\n' "$*" >> ${column}\n`);
  chmodSync(resolve(f.home, 'bin/herdr-consultant-column'), 0o755);
  const dir: string = resolve(f.home, `${f.prefix}-${name}`);
  mkdirSync(dir, { recursive: true });
  expect((await spawnCaptured(['mkfifo', resolve(dir, 'cmd')])).code).toBe(0);
  const script: string = [
    'set -m',
    `export AKROGON_HOME=${f.home} PATH=${resolve(f.home, 'bin')}:$PATH`,
    `printf '\\033]7501;state=working\\007'`,
    `while read n < ${dir}/cmd; do sh ${dir}/cmd-$n.sh > ${dir}/out-$n 2> ${dir}/err-$n; echo $? > ${dir}/code-$n.tmp; mv ${dir}/code-$n.tmp ${dir}/code-$n; done`,
  ].join('\n');
  const started: SpawnResult = await core.hc([
    'run',
    '--bg',
    '--json',
    '--no-parent',
    '--name',
    `${f.prefix}-${name}`,
    '--cwd',
    f.root,
    '--',
    'bash',
    '-c',
    script,
  ]);
  expect(started.code).toBe(0);
  const door: Door = { address: z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address, dir };
  const transcript: string = claudeTranscript(f, 'door');
  expect((await core.hc(['label', door.address, `akrogon.transcript=${transcript}`])).code).toBe(0);
  const chart: string = resolve(f.root, 'issues/chart/c1');
  const slots: string = resolve(chart, 'slots');
  mkdirSync(slots, { recursive: true });
  const batch: string = 'map';
  const opened: string = new Date().toISOString();
  // The door writes seats.yaml in block style with its open span, as a door does at chart entry.
  writeYaml(resolve(chart, 'seats.yaml'), {
    opened,
    spans: [{ from: opened }],
    seats: [
      { seat: 'A', address: door.address, name: null, recipe: { harness: 'claude' }, session: transcript },
      ...extraSeats,
    ],
  });
  const task: string = resolve(slots, `${batch}-task.md`);
  writeFileSync(task, 'Map the intake at /intake.md and return your territory map.\n');
  writeFileSync(resolve(core.standin, 'door'), door.address);
  writeFileSync(resolve(core.standin, 'a-transcript'), transcript);
  writeFileSync(
    resolve(core.standin, 'briefs'),
    letters.map((x: string) => resolve(slots, `${batch}-brief-${x}.md`)).join('\n'),
  );
  for (const x of letters) writeFileSync(resolve(core.standin, `return-${x}`), resolve(slots, `${batch}-${x}.md`));
  return { f, core, door, chart, slots, batch, task, transcript, column };
}

function plan(c: Chart, letter: string, turn: 1 | 2, action: string): void {
  writeFileSync(resolve(c.core.standin, `plan${turn}-${letter}`), action);
}

async function gate(c: Chart, letter: string): Promise<void> {
  expect((await spawnCaptured(['mkfifo', resolve(c.core.standin, `go-${letter}`)])).code).toBe(0);
}

async function open(c: Chart, letters: string[]): Promise<void> {
  const writes: string = letters
    .map((x: string) => `printf 'go\\n' > ${resolve(c.core.standin, `go-${x}`)} &`)
    .join(' ');
  expect((await spawnCaptured(['sh', '-c', `${writes} wait`])).code).toBe(0);
}

const sendArgs = (c: Chart, form: 'send' | 'run', seats: string[], mode: string = 'full'): string[] => [
  form,
  '--chart',
  c.chart,
  '--batch',
  c.batch,
  '--mode',
  mode,
  '--deadline',
  '90',
  '--task',
  c.task,
  ...seats.flatMap((s: string) => ['--seat', s]),
];

const collectArgs = (c: Chart, mode: string = 'full', deadline: number = 90, note?: string): string[] => [
  'collect',
  '--chart',
  c.chart,
  '--batch',
  c.batch,
  '--mode',
  mode,
  '--deadline',
  String(deadline),
  ...(note === undefined ? [] : ['--note', note]),
];

// Starts command n in the door; `finished` resolves with its exit code, stdout and stderr.
async function start(
  c: Chart,
  n: number,
  args: string[],
): Promise<{ finished: Promise<{ code: string; stdout: string; stderr: string }> }> {
  const quoted: string = [process.execPath, exchangeScript, ...args].map((a: string) => `'${a}'`).join(' ');
  writeFileSync(resolve(c.door.dir, `cmd-${n}.sh`), `echo $$ > ${c.door.dir}/pid-${n}\nexec ${quoted}\n`);
  expect((await spawnCaptured(['sh', '-c', `printf '%s\\n' ${n} > ${c.door.dir}/cmd`])).code).toBe(0);
  const finished = appears(resolve(c.door.dir, `code-${n}`)).then(() => ({
    code: readFileSync(resolve(c.door.dir, `code-${n}`), 'utf8').trim(),
    stdout: readFileSync(resolve(c.door.dir, `out-${n}`), 'utf8'),
    stderr: readFileSync(resolve(c.door.dir, `err-${n}`), 'utf8'),
  }));
  return { finished };
}

async function exchangeRun(c: Chart, n: number, args: string[]): Promise<Receipt> {
  const done = await (await start(c, n, args)).finished;
  expect({ code: done.code, stderr: done.stderr }).toEqual({ code: '0', stderr: expect.any(String) });
  return receiptSchema.parse(JSON.parse(done.stdout));
}

// The collect command's long-lived hc child (hc wait before event-wake, hc events after), found among
// the descendants of the pid start() recorded, so a release happens only once collect is subscribed.
async function collectHcChild(c: Chart, n: number): Promise<void> {
  const pidPath: string = resolve(c.door.dir, `pid-${n}`);
  await appears(pidPath);
  const root: number = Number(readFileSync(pidPath, 'utf8').trim());
  const until: number = Date.now() + WAIT_MS;
  for (;;) {
    const found: string[] | undefined = descendantsOf(root)
      .map((pid: number): string[] => (procFile(pid, 'cmdline') ?? '').split('\0').filter(Boolean))
      .find((argv: string[]): boolean => argv[0] === 'hc' && (argv[1] === 'wait' || argv[1] === 'events'));
    if (found !== undefined) return;
    if (Date.now() > until) throw new Error(`collect command ${n} has no running hc child`);
    await Bun.sleep(50);
  }
}

async function consultants(c: Chart): Promise<Terminal[]> {
  return (await c.core.terminals({ akrogon: '1' })).filter((t: Terminal) => t.parent === c.door.address);
}

function seat(receipt: Receipt, letter: string): { address: string | null; state: string } {
  return z
    .object({ address: z.string().nullable(), state: z.string() })
    .passthrough()
    .parse(receipt.seats?.find((s) => s.letter === letter));
}

function seats(c: Chart): SeatEntry[] {
  return seatsFile.parse(Bun.YAML.parse(readFileSync(resolve(c.chart, 'seats.yaml'), 'utf8'))).seats;
}

function columnCalls(c: Chart): string[] {
  return existsSync(c.column) ? readFileSync(c.column, 'utf8').split('\n').filter(Boolean) : [];
}

async function labelTranscripts(c: Chart, receipt: Receipt, letters: string[]): Promise<Record<string, string>> {
  const paths: Record<string, string> = {};
  for (const x of letters) {
    const address: string = z.string().parse(seat(receipt, x).address);
    paths[x] = claudeTranscript(c.f, `seat-${x}`);
    expect((await c.core.hc(['label', address, `akrogon.transcript=${paths[x]}`])).code).toBe(0);
  }
  return paths;
}

// hc's own record of the launch's --no-notify flag.
async function notifies(c: Chart, address: string): Promise<boolean> {
  const got: SpawnResult = await c.core.hc(['get', '--json', address]);
  return z.object({ notify: z.boolean() }).parse(JSON.parse(got.stdout)).notify;
}

async function teardown(c: Chart): Promise<void> {
  await c.core.stop();
  c.f.clean();
}

// Criterion 1. Keep: a later change to send's start order could launch seats before checking the shared
// task, and the door then pays for consultants that read an empty brief; no kept test reaches send.
test.each([['missing'], ['empty']])(
  'send with a %s shared task stops before any brief or launch',
  async (kind: string) => {
    const c: Chart = await exchangeChart(`ex-task-${kind}`, ['B', 'C']);
    try {
      if (kind === 'missing') rmSync(c.task);
      else writeFileSync(c.task, '');
      const done = await (await start(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`, `C=${RECIPE}`]))).finished;
      expect(done.code).not.toBe('0');
      expect(readdirSync(c.slots).filter((name: string) => name.includes('-brief-'))).toEqual([]);
      expect(await consultants(c)).toEqual([]);
      expect(columnCalls(c)).toEqual([]);
    } finally {
      await teardown(c);
    }
  },
);

// Criteria 1, 2 and 5. Keep: a later change to brief stamping, start order or the rerun record could send a
// prompt before a sibling's brief exists, drop the return path or report line, print launcher text into the
// receipt, or launch and send again on a rerun; the door then reads a wrong brief, waits on a report that
// never names its path, fails to parse the receipt, or pays for duplicate consultants. No kept test runs send.
test('send stamps every brief from the shared task, starts the consultants as door children after all briefs, and a rerun repeats nothing', async () => {
  const c: Chart = await exchangeChart('ex-send', ['B', 'C']);
  try {
    const first: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`, `C=${RECIPE}`]));
    expect(first.form).toBe('send');
    expect(first.outcome).toBe('sent');
    const children: Terminal[] = await consultants(c);
    expect(children.map((t: Terminal) => t.labels['akrogon.seat']).sort()).toEqual(['b', 'c']);
    const task: string = readFileSync(c.task, 'utf8');
    for (const x of ['B', 'C']) {
      const address: string = z.string().parse(seat(first, x).address);
      expect(seat(first, x).state).toBe('sent');
      const brief: string = readFileSync(resolve(c.slots, `${c.batch}-brief-${x}.md`), 'utf8');
      const ret: string = resolve(c.slots, `${c.batch}-${x}.md`);
      expect(brief).toContain(task.trim());
      expect(brief).toContain(ret);
      // The report step is the marker, created after the return; no hc message to the door.
      expect(brief).toContain(`${ret}.done`);
      expect(brief).not.toContain(`hc send ${c.door.address}`);
      expect(brief).toContain(readingRule());
      expect(brief).not.toContain(resolve(c.slots, `${c.batch}-${x === 'B' ? 'C' : 'B'}.md`));
      await c.core.waitFor(address, (t: Terminal) => t.status?.state === 'idle');
      expect(c.core.tasks(address)).toEqual([
        `You are slot ${x}. Read and follow ${resolve(c.slots, `${c.batch}-brief-${x}.md`)}`,
      ]);
      // Both briefs existed when this consultant received its prompt.
      expect(readFileSync(resolve(c.core.standin, `seen-${x}-1`), 'utf8').trim()).toBe('2');
    }
    expect(columnCalls(c)).toEqual([`${c.door.address} ${seat(first, 'B').address} ${seat(first, 'C').address}`]);
    const again: Receipt = await exchangeRun(c, 2, sendArgs(c, 'send', [`B=${RECIPE}`, `C=${RECIPE}`]));
    expect(again.outcome).toBe('sent');
    expect((await consultants(c)).length).toBe(2);
    for (const x of ['B', 'C']) expect(c.core.tasks(z.string().parse(seat(first, x).address)).length).toBe(1);
    expect(columnCalls(c).length).toBe(1);
  } finally {
    await teardown(c);
  }
});

// Criterion 2. Keep: a later change to the restart order could start the new consultant before the column is
// saved, keep the old terminal, start it with another recipe, or send to a supplied consultant without
// checking it; the operator then loses dragged sizes or pays for a stale consultant. No kept test restarts.
test('send restarts a door-created consultant with its recorded recipe inside the saved column and asks an idle supplied one', async () => {
  const c: Chart = await exchangeChart('ex-restart', ['B', 'C']);
  try {
    const supplied: SpawnResult = await c.core.hc([
      'run',
      '--bg',
      '--json',
      '--no-parent',
      '--name',
      `${c.f.prefix}-supplied`,
      '--cwd',
      c.f.root,
      '--',
      'fake',
      '--model',
      'work',
      '--effort',
      'low',
      'warmup',
    ]);
    const b: string = z.object({ address: z.string() }).parse(JSON.parse(supplied.stdout)).address;
    await c.core.waitFor(b, (t: Terminal) => t.status?.state === 'idle' && t.turn > 0);
    const old = await cli(
      c.f,
      ['seat', '--slot', 'c', '--harness', 'fake', '--model', 'work', '--effort', 'low', '--task', 'warmup'],
      c.f.root,
      { ...c.core.env, HC_TERMINAL_ID: c.door.address },
    );
    expect(old.code).toBe(0);
    const oldC: Terminal = (await consultants(c))[0];
    const recorded: string = claudeTranscript(c.f, 'old-c');
    writeFileSync(
      resolve(c.chart, 'seats.yaml'),
      Bun.YAML.stringify({
        opened: new Date().toISOString(),
        seats: [
          ...seats(c),
          {
            seat: 'C',
            address: oldC.address,
            name: oldC.name,
            recipe: { harness: 'fake', model: 'work', effort: 'low' },
            session: recorded,
          },
        ],
      }),
    );
    const receipt: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${b}`, `C=restart:${oldC.address}`]));
    expect(receipt.outcome).toBe('sent');
    const children: Terminal[] = await consultants(c);
    expect(children.map((t: Terminal) => t.address)).not.toContain(oldC.address);
    expect((await c.core.terminals({}, true)).map((t: Terminal) => t.address)).not.toContain(oldC.address);
    const newC: string = z.string().parse(seat(receipt, 'C').address);
    expect(children.map((t: Terminal) => t.address)).toEqual([newC]);
    await c.core.waitFor(newC, (t: Terminal) => t.status?.state === 'idle' && t.turn > 0);
    expect(c.core.tasks(newC)).toEqual([
      `You are slot C. Read and follow ${resolve(c.slots, `${c.batch}-brief-C.md`)}`,
    ]);
    await c.core.waitFor(b, (t: Terminal) => c.core.tasks(b).length === 2 && t.status?.state === 'idle');
    expect(c.core.tasks(b)[1]).toBe(`You are slot B. Read and follow ${resolve(c.slots, `${c.batch}-brief-B.md`)}`);
    const calls: string[] = columnCalls(c);
    expect(calls).toEqual([`--save ${c.door.address} ${oldC.address}`, `--restart ${c.door.address} ${newC}`]);
    // exchange-fixes criterion 1: hc typed no exit note for the removed consultant into the door (a claude door
    // records it as input), and the new consultant is launched with --no-notify as well.
    expect((await c.core.hc(['read', c.door.address])).stdout).not.toContain(`<hc>${oldC.address} `);
    expect(await notifies(c, newC)).toBe(false);
  } finally {
    await teardown(c);
  }
});

// Criterion 2. Keep: a later change could drop the idle check, and a prompt typed into a working supplied
// consultant glues to the operator's own turn there. No kept test reaches this check.
// The finished row (exchange-fixes criterion 1). Keep: a later change to the status read could again call a
// finished terminal busy; A then waits on or retries a consultant that is gone instead of restarting it. The
// working row stays green under that change.
test.each([
  ['working', 'busy', 'busy'],
  ['finished', 'warmup', 'exited'],
])(
  'send does not ask a supplied consultant whose terminal is %s and returns to A naming it',
  async (row: string, task: string, state: string) => {
    const c: Chart = await exchangeChart(`ex-${row}`, ['B']);
    try {
      const supplied: SpawnResult = await c.core.hc([
        'run',
        '--bg',
        '--json',
        '--no-parent',
        '--name',
        `${c.f.prefix}-${row}`,
        '--cwd',
        c.f.root,
        '--',
        'fake',
        '--model',
        'work',
        '--effort',
        'low',
        task,
      ]);
      const b: string = z.object({ address: z.string() }).parse(JSON.parse(supplied.stdout)).address;
      if (row === 'working') await c.core.waitFor(b, (t: Terminal) => t.status?.state === 'working');
      else {
        await c.core.waitFor(b, (t: Terminal) => t.status?.state === 'idle' && t.turn > 0);
        expect((await c.core.hc(['kill', b])).code).toBe(0);
        await c.core.waitFor(b, (t: Terminal) => t.state === 'finished');
      }
      const receipt: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${b}`]));
      expect(receipt.outcome).toBe('check-in');
      expect(seat(receipt, 'B').state).toBe(state);
      expect(c.core.tasks(b)).toEqual([task]);
    } finally {
      await teardown(c);
    }
  },
);

// Criterion 3. Keep: a later change to counting, the post-collection lookups or the relabel step could miss
// one of two reports landing together, record an unchanged seat again, or hand A an unrelabelled return; the
// door then waits forever, the usage table double-counts, or A reads a return by seat. No kept test collects.
test('collect counts two reports landing together, records changed seats only, and relabels with A note', async () => {
  const c: Chart = await exchangeChart('ex-collect', ['B', 'C']);
  try {
    for (const x of ['B', 'C']) {
      plan(c, x, 1, 'report');
      await gate(c, x);
    }
    const sent: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`, `C=${RECIPE}`]));
    const paths: Record<string, string> = await labelTranscripts(c, sent, ['B', 'C']);
    const note: string = resolve(c.slots, `${c.batch}-A.md`);
    writeFileSync(note, 'A notes\n');
    const seatsPath: string = resolve(c.chart, 'seats.yaml');
    const spanLine: string = z.string().parse(
      readFileSync(seatsPath, 'utf8')
        .split('\n')
        .find((l: string) => l.trimStart().startsWith('- from: ')),
    );
    const collecting = await start(c, 2, collectArgs(c, 'full', 90, note));
    await foreground(c.core, c.door, (argv) => argv !== null && argv.includes('collect'));
    await open(c, ['B', 'C']);
    const done = await collecting.finished;
    expect(done.code).toBe('0');
    const receipt: Receipt = receiptSchema.parse(JSON.parse(done.stdout));
    expect(receipt.outcome).toBe('collected');
    expect(receipt.dropped ?? []).toEqual([]);
    const returns: string[] = z.array(z.string()).length(3).parse(receipt.returns);
    for (const r of returns) {
      expect(existsSync(r)).toBe(true);
      expect(basename(r)).toMatch(new RegExp(`^${c.batch}-[a-z][0-9]\\.md$`));
    }
    for (const x of ['A', 'B', 'C']) expect(existsSync(resolve(c.slots, `${c.batch}-${x}.md`))).toBe(false);
    expect(existsSync(resolve(c.slots, 'keys', `${c.batch}.b64`))).toBe(true);
    const recorded: SeatEntry[] = seats(c);
    expect(recorded.filter((s: SeatEntry) => s.seat === 'A').length).toBe(1);
    for (const x of ['B', 'C']) {
      const entries: SeatEntry[] = recorded.filter((s: SeatEntry) => s.seat === x);
      expect(entries.length).toBe(1);
      expect(entries[0].address).toBe(z.string().parse(seat(sent, x).address));
      expect(entries[0].name).not.toBeNull();
      expect(entries[0].recipe).toEqual({ harness: 'fake', model: 'work', effort: 'low' });
      expect(entries[0].session).toBe(paths[x]);
    }
    // exchange-fixes criteria 2 and 3: no marker beside the relabelled returns; seats.yaml stays block style
    // with the door's open span line as written, so the door's text edit still closes it.
    expect(readdirSync(c.slots).filter((name: string) => name.endsWith('.done'))).toEqual([]);
    const after: string = readFileSync(seatsPath, 'utf8');
    expect(after.split('\n').filter((l: string) => /[{}[\]]/.test(l))).toEqual([]);
    expect(after).toContain(`${spanLine}\n`);
    const closedAt: string = new Date().toISOString();
    const to: string = `${' '.repeat(spanLine.indexOf('-') + 2)}to: ${closedAt}`;
    const closed = z
      .object({ spans: z.array(z.object({ from: z.string(), to: z.string().optional() })) })
      .passthrough()
      .parse(Bun.YAML.parse(after.replace(`${spanLine}\n`, `${spanLine}\n${to}\n`)));
    expect(closed.spans).toEqual([{ from: spanLine.split('- from: ')[1], to: closedAt }]);
  } finally {
    await teardown(c);
  }
});

// Criterion 3. Keep: a later change could relabel a lone return, against questions.md's skip; no kept test
// runs the skip.
test('collect with one consultant return skips relabelling and prints the return path', async () => {
  const c: Chart = await exchangeChart('ex-one', ['B']);
  try {
    plan(c, 'B', 1, 'report');
    const receipt: Receipt = await exchangeRun(c, 1, sendArgs(c, 'run', [`B=${RECIPE}`]));
    expect(receipt.form).toBe('run');
    expect(receipt.outcome).toBe('collected');
    expect(receipt.returns).toEqual([resolve(c.slots, `${c.batch}-B.md`)]);
    expect(existsSync(resolve(c.slots, 'keys', `${c.batch}.b64`))).toBe(false);
  } finally {
    await teardown(c);
  }
});

// Criterion 3. Keep: a later change to the stop handling could nudge twice, never drop, or count a seat with
// no report; the door then waits on a silent consultant or merges a missing return. No kept test nudges.
test('collect nudges a seat that stopped without its return and report once, then drops it at its second stop', async () => {
  const c: Chart = await exchangeChart('ex-nudge', ['B', 'C']);
  try {
    plan(c, 'B', 1, 'stop');
    plan(c, 'B', 2, 'stop');
    plan(c, 'C', 1, 'report');
    // exchange-fixes criterion 2: a return and marker left by an earlier ask of B. The marker is removed
    // before the delivery, so B's stop does not count it, and the nudge names the missing marker.
    const staleB: string = resolve(c.slots, `${c.batch}-B.md`);
    writeFileSync(staleB, 'notes from an earlier ask\n');
    writeFileSync(`${staleB}.done`, '');
    const receipt: Receipt = await exchangeRun(c, 1, sendArgs(c, 'run', [`B=${RECIPE}`, `C=${RECIPE}`]));
    expect(receipt.outcome).toBe('collected');
    const sentB: string = z
      .string()
      .parse((await consultants(c)).find((t: Terminal) => t.labels['akrogon.seat'] === 'b')?.address);
    expect(c.core.tasks(sentB).length).toBe(2);
    expect(c.core.tasks(sentB)[1]).toContain(`${staleB}.done`);
    expect(receipt.dropped?.map((d) => [d.letter, d.address])).toEqual([['B', sentB]]);
    expect(receipt.returns).toEqual([resolve(c.slots, `${c.batch}-C.md`)]);
  } finally {
    await teardown(c);
  }
});

// Criterion 3. Keep: a later change to the mode branch could drop under No autopilot (the operator loses the
// say a blocked seat needs) or stop under autopilot (the pass stalls on one seat). No kept test reaches it.
test.each([['block'], ['error'], ['exit']])(
  'under autopilot a seat that hits %s is dropped with its reason and the other seat is collected',
  async (action: string) => {
    const c: Chart = await exchangeChart(`ex-${action}`, ['B', 'C']);
    try {
      plan(c, 'B', 1, action);
      plan(c, 'C', 1, 'report');
      const receipt: Receipt = await exchangeRun(c, 1, sendArgs(c, 'run', [`B=${RECIPE}`, `C=${RECIPE}`], 'full'));
      expect(receipt.outcome).toBe('collected');
      expect(receipt.dropped?.map((d) => d.letter)).toEqual(['B']);
      expect(receipt.returns).toEqual([resolve(c.slots, `${c.batch}-C.md`)]);
    } finally {
      await teardown(c);
    }
  },
);

test('under No autopilot a blocked seat returns control to A at once', async () => {
  const c: Chart = await exchangeChart('ex-block-no', ['B', 'C']);
  try {
    plan(c, 'B', 1, 'block');
    plan(c, 'C', 1, 'hold');
    const receipt: Receipt = await exchangeRun(c, 1, sendArgs(c, 'run', [`B=${RECIPE}`, `C=${RECIPE}`], 'no'));
    expect(receipt.outcome).toBe('check-in');
    expect(seat(receipt, 'B').state).toBe('blocked');
  } finally {
    await teardown(c);
  }
});

// Criterion 4. Keep: a later change to the input test could count a non-report as a report, wait through an
// operator message, or count a return written before its report; the operator then cannot stop the door,
// or A merges a half-written return. No kept test reaches collect's input handling.
// event-wake criterion 3: the question row is B's hc message as the queue-operation enqueue record a
// claude door writes into A's transcript at arrival; the test appends it (as stranger appends queued) after
// B's own hc send, and the receipt carries B's address and the record's text. Keep: a later change could drop
// queue-operation records or the scan before a sweep, and B's question then waits unseen until the deadline;
// the stranger and keys rows stay green under that change (queued_command records, not queue-operation).
test.each([['stranger'], ['question'], ['keys']])(
  'collect ends at once on %s input with a receipt of what it holds, a return without its marker not counted',
  async (kind: string) => {
    const c: Chart = await exchangeChart(`ex-in-${kind}`, ['B', 'C']);
    try {
      plan(c, 'B', 1, kind === 'question' ? 'message' : 'hold');
      await gate(c, 'B');
      plan(c, 'C', 1, 'early');
      await gate(c, 'C');
      const sent: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`, `C=${RECIPE}`]));
      const collecting = await start(c, 2, collectArgs(c));
      await foreground(c.core, c.door, (argv) => argv !== null && argv.includes('collect'));
      await open(c, ['C']);
      await appears(resolve(c.slots, `${c.batch}-C.md`));
      const text: string = 'stop, go back to the map';
      if (kind === 'question') {
        await open(c, ['B']);
        const from: string = z.string().parse(seat(sent, 'B').address);
        appendFileSync(
          c.transcript,
          `${JSON.stringify({
            type: 'queue-operation',
            operation: 'enqueue',
            timestamp: new Date().toISOString(),
            sessionId: 'event-wake-question',
            content: `<hc from="${from} B">question from B: which intake?</hc>`,
          })}\n`,
        );
      } else if (kind === 'keys') queued(c.transcript, text);
      else {
        const other: SpawnResult = await c.core.hc([
          'run',
          '--bg',
          '--json',
          '--no-parent',
          '--name',
          `${c.f.prefix}-other`,
          '--cwd',
          c.f.root,
          '--',
          'cat',
        ]);
        const from: string = z.object({ address: z.string() }).parse(JSON.parse(other.stdout)).address;
        queued(c.transcript, `<hc from="${from} other">${text}</hc>`);
        expect((await c.core.hc(['send', c.door.address, text])).code).toBe(0);
      }
      const done = await collecting.finished;
      expect(done.code).toBe('0');
      const receipt: Receipt = receiptSchema.parse(JSON.parse(done.stdout));
      expect(receipt.outcome).toBe('input');
      if (kind === 'question') {
        expect(receipt.input?.from).toBe(z.string().parse(seat(sent, 'B').address));
        expect(receipt.input?.text).toContain('question from B: which intake?');
      } else expect(receipt.input?.text).toContain(text);
      expect(seat(receipt, 'C').state).not.toBe('reported');
      expect(seat(receipt, 'B').state).not.toBe('reported');
    } finally {
      await teardown(c);
    }
  },
);

// exchange-fixes criterion 2. C writes its return and marker and keeps working; B's stop then wakes collect.
// Keep: a later change could count a seat once its marker and return exist (a watch on the marker, or a check
// of every seat at any wake); the door then sends its next brief to a consultant still working, which answers
// busy (the p1 failure). The input rows' C stays green under that change: no wake reaches it.
test('collect does not count a seat whose marker and return exist while its turn still runs', async () => {
  const c: Chart = await exchangeChart('ex-turn', ['B', 'C']);
  try {
    plan(c, 'B', 1, 'report');
    await gate(c, 'B');
    plan(c, 'C', 1, 'marked');
    await gate(c, 'C');
    await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`, `C=${RECIPE}`]));
    await open(c, ['C']);
    await appears(`${resolve(c.slots, `${c.batch}-C.md`)}.done`);
    const collecting = await start(c, 2, collectArgs(c, 'full', 10));
    await foreground(c.core, c.door, (argv) => argv !== null && argv.includes('collect'));
    await open(c, ['B']);
    const done = await collecting.finished;
    expect(done.code).toBe('0');
    const receipt: Receipt = receiptSchema.parse(JSON.parse(done.stdout));
    expect(receipt.outcome).toBe('pending');
    expect(seat(receipt, 'B').state).toBe('reported');
    expect(seat(receipt, 'C').state).toBe('sent');
  } finally {
    await teardown(c);
  }
});

// Criterion 4 and 5, on send. The stand-in reads its start delay from a fifo, so the test learns the moment
// the consultant process runs. Keep: a later change could let send run on after operator input, or relaunch a
// seat whose start was in flight when the process died; the operator's stop is ignored or a second consultant
// is paid for. No kept test reaches send's input check or its rerun of an unknown delivery.
test.each([['input'], ['killed']])('send with a start in flight: %s', async (kind: string) => {
  const c: Chart = await exchangeChart(`ex-flight-${kind}`, ['C']);
  try {
    const delay: string = resolve(c.core.standin, `delay-${basename(c.f.root)}`);
    expect((await spawnCaptured(['mkfifo', delay])).code).toBe(0);
    const sending = await start(c, 1, sendArgs(c, 'send', [`C=${RECIPE}`]));
    // Bounded: the write completes only when the consultant process opens the fifo.
    const opened: SpawnResult = await spawnCaptured([
      'timeout',
      '30',
      'sh',
      '-c',
      `printf '${kind === 'input' ? 3 : 60}\\n' > ${delay}`,
    ]);
    expect(opened.code).toBe(0);
    if (kind === 'input') {
      queued(c.transcript, 'wait, change the brief');
      const done = await sending.finished;
      const receipt: Receipt = receiptSchema.parse(JSON.parse(done.stdout));
      expect(receipt.outcome).toBe('input');
      expect(receipt.input?.text).toContain('wait, change the brief');
      return;
    }
    const pid: number = Number(readFileSync(resolve(c.door.dir, 'pid-1'), 'utf8').trim());
    process.kill(pid, 'SIGKILL');
    await sending.finished;
    const rerun: Receipt = await exchangeRun(c, 2, sendArgs(c, 'send', [`C=${RECIPE}`]));
    expect(rerun.outcome).toBe('unknown');
    expect(seat(rerun, 'C').state).toBe('unknown');
    expect((await consultants(c)).length).toBe(1);
  } finally {
    await teardown(c);
  }
});

// Criterion 5. Keep: a later change could hold collect past the door's deadline (the harness kills the call
// and the receipt is lost) or resend or nudge on a rerun; no kept test reruns collect.
test('collect returns a pending receipt before its deadline and a rerun collects without a resend or nudge', async () => {
  const c: Chart = await exchangeChart('ex-pending', ['B', 'C']);
  try {
    for (const x of ['B', 'C']) {
      plan(c, x, 1, 'report');
      await gate(c, x);
    }
    const sent: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`, `C=${RECIPE}`]));
    const began: number = Date.now();
    const pending: Receipt = await exchangeRun(c, 2, collectArgs(c, 'full', 5));
    expect(Date.now() - began).toBeLessThan(8_000);
    expect(pending.outcome).toBe('pending');
    const collecting = await start(c, 3, collectArgs(c, 'full', 90));
    await foreground(c.core, c.door, (argv) => argv !== null && argv.includes('collect'));
    await open(c, ['B', 'C']);
    const done = await collecting.finished;
    expect(receiptSchema.parse(JSON.parse(done.stdout)).outcome).toBe('collected');
    for (const x of ['B', 'C']) expect(c.core.tasks(z.string().parse(seat(sent, x).address)).length).toBe(1);
  } finally {
    await teardown(c);
  }
});

// event-wake criterion 1 (pending). Keep: a later change that brings back any cancellable wait passes the
// two-seat pending row above green while a real door stalls after one consultant's stop; no kept row reaches
// the one-consultant case. Red on 155e3b83: the rerun's hc child is running and B still reads working when
// the release lands, yet the rerun returns pending at its deadline (quoted in plan.md).
test('a collect rerun after a pending exit collects the lone consultant stop a killed wait would have taken', async () => {
  const c: Chart = await exchangeChart('ex-rerun-pending', ['B']);
  try {
    plan(c, 'B', 1, 'report');
    await gate(c, 'B');
    const sent: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`]));
    const b: string = z.string().parse(seat(sent, 'B').address);
    const first: Receipt = await exchangeRun(c, 2, collectArgs(c, 'full', 5));
    expect(first.outcome).toBe('pending');
    const collecting = await start(c, 3, collectArgs(c, 'full', 30));
    await collectHcChild(c, 3);
    await c.core.waitFor(b, (t: Terminal) => t.status?.state === 'working');
    await open(c, ['B']);
    const done = await collecting.finished;
    expect(done.code).toBe('0');
    const receipt: Receipt = receiptSchema.parse(JSON.parse(done.stdout));
    expect(receipt.outcome).toBe('collected');
    expect(receipt.returns).toEqual([resolve(c.slots, `${c.batch}-B.md`)]);
    expect(receipt.dropped ?? []).toEqual([]);
    expect(c.core.tasks(b).length).toBe(1);
  } finally {
    await teardown(c);
  }
});

// event-wake criterion 1 (input). Keep: a later change that brings back any cancellable wait passes the
// two-seat pending row above green while a real door stalls after an input exit; no kept row reruns collect
// after an input exit. Red on 155e3b83: the rerun returns pending at its deadline (quoted in plan.md).
test('a collect rerun after an input exit collects the lone consultant stop a killed wait would have taken', async () => {
  const c: Chart = await exchangeChart('ex-rerun-input', ['B']);
  try {
    plan(c, 'B', 1, 'report');
    await gate(c, 'B');
    const sent: Receipt = await exchangeRun(c, 1, sendArgs(c, 'send', [`B=${RECIPE}`]));
    const b: string = z.string().parse(seat(sent, 'B').address);
    const collecting = await start(c, 2, collectArgs(c, 'full', 90));
    await collectHcChild(c, 2);
    queued(c.transcript, 'wait, change the brief');
    const ended = await collecting.finished;
    expect(receiptSchema.parse(JSON.parse(ended.stdout)).outcome).toBe('input');
    const rerun = await start(c, 3, collectArgs(c, 'full', 30));
    await collectHcChild(c, 3);
    await c.core.waitFor(b, (t: Terminal) => t.status?.state === 'working');
    await open(c, ['B']);
    const done = await rerun.finished;
    expect(done.code).toBe('0');
    const receipt: Receipt = receiptSchema.parse(JSON.parse(done.stdout));
    expect(receipt.outcome).toBe('collected');
    expect(receipt.returns).toEqual([resolve(c.slots, `${c.batch}-B.md`)]);
    expect(receipt.dropped ?? []).toEqual([]);
    expect(c.core.tasks(b).length).toBe(1);
  } finally {
    await teardown(c);
  }
});

// Criterion 5: relabel interrupted after its key was written. A slots folder that refuses renames while keys/
// stays writable leaves exactly the state a kill between the key write and the first rename leaves; the
// second row also renames the first keyed file by hand, the state a kill before the last rename leaves.
// Keep: a later change could refuse an existing key again (the batch then waits for the operator) or relabel
// afresh (A's labels no longer match the key the merge step decodes). No kept test runs relabel.ts.
test.each([['no file renamed'], ['one file renamed']])(
  'relabel finishes from an existing key: %s',
  async (row: string) => {
    const f: Fixture = await fixture();
    const slots: string = resolve(f.home, 'slots');
    try {
      mkdirSync(resolve(slots, 'keys'), { recursive: true });
      const args: string[] = ['A', 'B', 'C'].flatMap((x: string) => {
        const path: string = resolve(slots, `map-${x}.md`);
        writeFileSync(path, `notes ${x}\n`);
        return [path, x, x === 'A' ? 'unknown' : `t${x}`, 'unknown'];
      });
      const relabel = (): Promise<SpawnResult> =>
        spawnCaptured([process.execPath, relabelScript, slots, 'map', ...args], { cwd: f.root });
      chmodSync(slots, 0o555);
      const failed: SpawnResult = await relabel();
      chmodSync(slots, 0o755);
      expect(failed.code).not.toBe(0);
      const keyPath: string = resolve(slots, 'keys', 'map.b64');
      const key: string = readFileSync(keyPath, 'utf8');
      const files: Record<string, string> = z
        .record(z.string(), z.object({ file: z.string() }).passthrough())
        .transform((entries) => Object.fromEntries(Object.entries(entries).map(([label, e]) => [label, e.file])))
        .parse(Bun.YAML.parse(Buffer.from(key.trim(), 'base64').toString('utf8')));
      if (row === 'one file renamed') {
        const [label, file] = Object.entries(files)[0];
        renameSync(resolve(slots, file), resolve(slots, `map-${label}.md`));
      }
      const finished: SpawnResult = await relabel();
      expect(finished.code).toBe(0);
      const targets: string[] = Object.keys(files)
        .map((label: string) => resolve(slots, `map-${label}.md`))
        .sort();
      expect(finished.stdout.split('\n').filter(Boolean)).toEqual(targets);
      for (const [label, file] of Object.entries(files)) {
        expect(readFileSync(resolve(slots, `map-${label}.md`), 'utf8')).toBe(`notes ${file.slice(4, 5)}\n`);
        expect(existsSync(resolve(slots, file))).toBe(false);
      }
      expect(readFileSync(keyPath, 'utf8')).toBe(key);
    } finally {
      chmodSync(slots, 0o755);
      f.clean();
    }
  },
);
