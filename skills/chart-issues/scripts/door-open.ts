#!/usr/bin/env bun
// The chart door's mechanical open checks (SKILL.md `## Open`), run once at every open as
// `bun <skill-folder>/scripts/door-open.ts` from the door's working directory. It prints facts only:
// each step's command, combined output and exit code, in SKILL.md's order, and keeps going after a
// failed step. Due or not due, imports and seed decisions stay the door's judgment.
import { closeSync, existsSync, mkdtempSync, openSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { relative, resolve } from 'node:path';
import { commonDirectory, expandPath, globalHome, readGlobal } from '../../../src/config';
import { seedFiles } from '../../../src/pull';
import { section } from '../../../src/waiting';

const entry: string = resolve(import.meta.dir, '../../../src/akrogon.ts');
const DUE_TIMEOUT_MS: number = 15_000;
const LINE: RegExp = /\r\n|[\n\r\u2028\u2029]/;

type Outcome = { output: string; exit: string };

// Runs argv with stdout and stderr on one file, in its own process group so a timeout kills the whole tree.
async function execute(argv: string[], cwd: string, timeoutMs?: number): Promise<Outcome> {
  const dir: string = mkdtempSync(resolve(tmpdir(), 'door-open-'));
  const path: string = resolve(dir, 'out');
  const fd: number = openSync(path, 'w');
  const child: Bun.Subprocess = Bun.spawn(argv, { cwd, stdin: 'ignore', stdout: fd, stderr: fd, detached: true });
  closeSync(fd);
  let timedOut: boolean = false;
  const timer: ReturnType<typeof setTimeout> | undefined =
    timeoutMs === undefined
      ? undefined
      : setTimeout(() => {
          timedOut = true;
          process.kill(-child.pid, 'SIGKILL');
        }, timeoutMs);
  const code: number = await child.exited;
  clearTimeout(timer);
  const output: string = readFileSync(path, 'utf8');
  rmSync(dir, { recursive: true, force: true });
  return { output, exit: timedOut ? 'timeout' : String(code) };
}

// Prints `$ <shown>`, the combined output and the exit line of argv.
async function report(shown: string, argv: string[], cwd: string, timeoutMs?: number): Promise<void> {
  console.log(`$ ${shown}`);
  const { output, exit }: Outcome = await execute(argv, cwd, timeoutMs);
  if (output !== '') process.stdout.write(output.endsWith('\n') ? output : `${output}\n`);
  console.log(`exit: ${exit}`);
}

async function akrogon(name: string, cwd: string): Promise<void> {
  const argv: string[] = [process.execPath, entry, name];
  await report(argv.join(' '), argv, cwd);
}

// Every chart the waiting-step layout reads: a root issues/chart/CHART.md, then issues/chart/<name>/CHART.md.
function charts(root: string): { name: string; path: string }[] {
  const store: string = resolve(root, 'issues/chart');
  if (!existsSync(store)) return [];
  const rootChart: { name: string; path: string }[] = existsSync(resolve(store, 'CHART.md'))
    ? [{ name: 'chart', path: resolve(store, 'CHART.md') }]
    : [];
  const named: { name: string; path: string }[] = readdirSync(store, { withFileTypes: true })
    .filter((item) => item.isDirectory() && existsSync(resolve(store, item.name, 'CHART.md')))
    .map((item) => ({ name: item.name, path: resolve(store, item.name, 'CHART.md') }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [...rootChart, ...named];
}

async function dueChecks(root: string): Promise<void> {
  const steps: { chart: string; line: string }[] = charts(root).flatMap(({ name, path }) => {
    const markdown: string = readFileSync(path, 'utf8');
    return [...section(markdown, 'Waiting steps'), ...section(markdown, 'Pending steps')].map((line) => ({
      chart: name,
      line: line.trim(),
    }));
  });
  if (steps.length === 0) console.log('none');
  for (const { chart, line } of steps) {
    const due: RegExpExecArray | null = /Due check:([^`]*)`([^`]+)`/.exec(line);
    if (due === null || due[1].includes('Done check:')) {
      console.log(`unrunnable: ${chart}: ${line}`);
      continue;
    }
    const command: string = due[2];
    console.log(`check: ${chart}: ${line}`);
    await report(command, ['sh', '-c', command], root, DUE_TIMEOUT_MS);
  }
}

// Heading lines of each mirrored seed outside fenced code blocks: full-form operator decisions and
// other decision-like headings, which the door names as marked differently.
function seedScan(root: string): void {
  const found: string[] = seedFiles(root).flatMap(({ path }) => {
    const file: string = relative(root, path);
    let fence: string | null = null;
    return readFileSync(path, 'utf8')
      .split(LINE)
      .flatMap((line) => {
        const marker: string | undefined = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
        if (marker !== undefined) {
          if (fence === null) fence = marker;
          else if (marker.startsWith(fence) && line.trim() === marker) fence = null;
          return [];
        }
        if (fence !== null || !/^#{1,6}\s/.test(line)) return [];
        if (/^## Operator decision \([^(),]+, \d{4}-\d{2}-\d{2}\)/.test(line))
          return [`decision heading: ${file}: ${line}`];
        return /decision/i.test(line) ? [`marked differently: ${file}: ${line}`] : [];
      });
  });
  console.log(found.length === 0 ? 'none' : found.join('\n'));
}

function skip(name: string, cwd: string): void {
  console.log(`step: ${name}`);
  console.log(`skipped: ${name}: ${cwd} is not a registered akrogon checkout`);
}

// Match currentRepo's checkout without parsing issues/config.yaml before the config step can report errors.
async function registeredRoot(cwd: string): Promise<string | null> {
  const common: string | null = await commonDirectory(cwd);
  if (common === null) return null;
  const matches: string[] = [];
  for (const path of Object.values(readGlobal().repos)) {
    const root: string = expandPath(path, globalHome());
    if (existsSync(resolve(root, 'issues/config.yaml')) && (await commonDirectory(root)) === common)
      matches.push(realpathSync(root));
  }
  if (matches.length > 1) throw new Error(`Multiple registered checkouts for ${cwd}`);
  return matches[0] ?? null;
}

const cwd: string = process.cwd();
const root: string | null = await registeredRoot(cwd);

console.log('step: config');
await akrogon('config', root ?? cwd);

if (root === null) skip('pull', cwd);
else {
  console.log('step: pull');
  console.log(`pull time: ${new Date().toISOString()}`);
  await akrogon('pull', root);
}

if (root === null) skip('flaky', cwd);
else {
  console.log('step: flaky');
  await akrogon('flaky', root);
}

console.log('step: status');
await akrogon('status', root ?? cwd);

if (root === null) skip('due', cwd);
else {
  console.log('step: due');
  await dueChecks(root);
}

if (root === null) skip('seeds', cwd);
else {
  console.log('step: seeds');
  seedScan(root);
}
