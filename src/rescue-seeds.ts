// The rescue-seed filer child: `bun src/rescue-seeds.ts <repo root> <run id>`.
// Spawned by the verify pass after its verdict is set and the record lock released; it
// re-reads its receipt row from issues/verify-runs.jsonl under the verify record lock and
// exits at once when the row's computed rescued set is empty. Rescued means a name in a
// command's first-leg failures (`rerun.failures`) absent from its final `failures` — the
// rule `flips` counts — with the nameless names skipped. Under the repo's seeds lock it
// lists the destination's open issues once and creates one issue per rescued test whose
// marker no listed open issue's body holds, printing per test and never exiting the loop.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { requireRepo, readGlobal, type Repo } from './config';
import { nameless } from './flaky';
import { originSource, parseListing, seedLock } from './pull';
import { retryCommand, run, type Result } from './shell';
import { withLock } from './state';
import { recordLock, readVerifyRuns, type VerifyRun } from './verify';

// The total self-bound of the filer: the seeds-lock wait plus every gh call. The verify
// pass kills the child at the same bound read from the same variable, so the child's own
// bound only starves the per-call deadlines: lock time eats the budget first.
export const TOTAL_MS: number =
  z
    .string()
    .regex(/^[1-9][0-9]*$/)
    .transform(Number)
    .optional()
    .parse(process.env.AKROGON_RESCUE_DEADLINE_MS) ?? 300_000;

const PER_CALL_MS: number = 60_000;

export type Rescue = { test: string; name: string; command: string; rerunExit: number; finalExit: number };

// One entry per rescued named test of the row, first command row winning the facts.
export function rescuedNames(row: VerifyRun): Rescue[] {
  const out: Map<string, Rescue> = new Map();
  for (const item of row.commands) {
    if (item.rerun === undefined) continue;
    const still: string[] = item.exit === 0 ? [] : (item.failures ?? []);
    for (const test of item.rerun.failures ?? []) {
      if (still.includes(test) || nameless(test) || out.has(test)) continue;
      out.set(test, { test, name: item.name, command: item.command, rerunExit: item.rerun.exit, finalExit: item.exit });
    }
  }
  return [...out.values()];
}

export function rescueMarker(test: string): string {
  return `<!-- akrogon-rescued-test: ${JSON.stringify(test).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')} -->`;
}

export function rescueTitle(test: string): string {
  return `Test rescued by rerun: ${test}`.replace(/[\x00-\x1f\x7f]+/g, ' ').slice(0, 200);
}

// `owner/repo` only: nonempty names without whitespace, extra segments, URLs or git suffixes.
const destinationShape: RegExp = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;

export class DestinationError extends Error {}

// Reads the top-level YAML key of one line when it starts at the column edge: plain keys
// end at ':' followed by whitespace, quoted keys at their closing quote. Returns the
// parsed scalar text so quoting spellings compare as one identity.
export function yamlKey(line: string): string | undefined {
  if (line.length === 0 || line[0] === ' ' || line[0] === '\t' || line[0] === '-' || line[0] === '#') return undefined;
  let token: string | undefined;
  if (line[0] === '"' || line[0] === "'") {
    const quote: string = line[0];
    let index: number = 1;
    while (index < line.length) {
      if (quote === '"' && line[index] === '\\') index += 2;
      else if (line[index] === quote) {
        if (quote === "'" && line[index + 1] === "'") index += 2;
        else break;
      } else index += 1;
    }
    if (index >= line.length) return undefined;
    token = line.slice(0, index + 1);
    const rest: string = line.slice(index + 1);
    if (!/^\s*:(\s|$)/.test(rest)) return undefined;
  } else {
    const match: RegExpExecArray | null = /^([^\s:]+)\s*:(\s|$)/.exec(line);
    if (match === null) return undefined;
    token = match[1];
  }
  try {
    const key: unknown = Bun.YAML.parse(token);
    return typeof key === 'string' ? key : undefined;
  } catch {
    return undefined;
  }
}

// The akrogon.yaml `issues_repo` reader: absent file means no routing here (the origin
// fallback is the caller's); present and invalid is an error filing nothing; present,
// valid and duplicate-free wins. YAML duplicate keys are scanned by parsed key identity
// because the parser silently keeps the last one and quoting spellings differ textually.
export function issuesRepo(root: string): string | undefined {
  const file: string = resolve(root, 'akrogon.yaml');
  if (!existsSync(file)) return undefined;
  const text: string = readFileSync(file, 'utf8');
  const keys: number = text
    .split('\n')
    .map((line) => yamlKey(line))
    .filter((key) => key === 'issues_repo').length;
  let parsed: unknown;
  try {
    parsed = Bun.YAML.parse(text);
  } catch (error) {
    throw new DestinationError(JSON.stringify({ error: `invalid akrogon.yaml: ${(error as Error).message}`, file }), {
      cause: error,
    });
  }
  if (keys > 1 || typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    const reason: string = keys > 1 ? 'duplicate issues_repo key' : 'not a mapping';
    throw new DestinationError(JSON.stringify({ error: `invalid akrogon.yaml: ${reason}`, file }));
  }
  const value: unknown = (parsed as Record<string, unknown>).issues_repo;
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !destinationShape.test(value)) {
    throw new DestinationError(
      JSON.stringify({ error: `invalid akrogon.yaml: issues_repo must be one owner/repo: ${String(value)}`, file }),
    );
  }
  return value;
}

export function rescueBody(row: VerifyRun, rescue: Rescue, origin: string | undefined): string {
  return [
    `Origin repo: ${origin ?? 'not on GitHub'}`,
    '',
    'Unverified intake.',
    '',
    '## Observation',
    '',
    `Test \`${rescue.test}\` failed the first run of merge verify command \`${rescue.name}\` (\`${rescue.command}\`) in run ${row.run} and passed its rerun: first leg exit ${rescue.rerunExit}, final leg exit ${rescue.finalExit}.`,
    '',
    '## Location',
    '',
    `akrogon verify run ${row.run} of leaf ${row.leaf}, command \`${rescue.name}\`; first-leg log ${row.commands.find((item) => item.name === rescue.name)?.rerun?.log ?? 'Not provided'}, final log ${row.commands.find((item) => item.name === rescue.name)?.log ?? 'Not provided'}`,
    '',
    '## Reproduction',
    '',
    'Not provided',
    '',
    '## Expected behavior',
    '',
    'The test passes the first run, or its failure repeats in the rerun.',
    '',
    '## Urgency',
    '',
    'A silent flake: it cost a rerun and left no other trace.',
    '',
    '## Suspected cause',
    '',
    'no supported hypothesis; the reruns and their logs are the evidence to read next',
    'Whose view: none, machine-filed by the verify pass',
    'Files read: none beyond the verify row',
    'Related reports: none searched',
    '',
    rescueMarker(rescue.test),
    '',
  ].join('\n');
}

async function fileSeeds(repo: Repo, row: VerifyRun, edge: number): Promise<number> {
  const rescued: Rescue[] = rescuedNames(row);
  if (rescued.length === 0) return 0;
  let origin: string | undefined;
  try {
    origin = await originSource(repo);
  } catch {
    origin = undefined;
  }
  let configured: string | undefined;
  try {
    configured = issuesRepo(repo.root);
  } catch (error) {
    if (!(error instanceof DestinationError)) throw error;
    process.stderr.write(`verify rescue: ${error.message}\n`);
    return rescued.length;
  }
  const destination: string | undefined = configured ?? origin;
  if (destination === undefined) {
    process.stdout.write(`verify rescue: skipping seed filing: no GitHub destination for ${repo.name}\n`);
    return 0;
  }
  const deadline = (): number => Math.min(PER_CALL_MS, Math.max(1, edge - Date.now()));
  let unfiled: number = 0;
  await withLock(await seedLock(repo.root), async () => {
    let listing: string;
    try {
      listing = await retryCommand(
        [
          'gh',
          'api',
          '--hostname',
          'github.com',
          `repos/${destination}/issues?state=open&per_page=100`,
          '--paginate',
          '--slurp',
        ],
        repo.root,
        deadline(),
      );
    } catch (error) {
      process.stderr.write(
        `verify rescue: open-issue listing failed for ${rescued.map((rescue) => rescue.test).join(', ')}: ${(error as Error).message}\n`,
      );
      unfiled = rescued.length;
      return;
    }
    let open: { body: string | null }[];
    try {
      open = parseListing(listing);
    } catch (error) {
      process.stderr.write(`verify rescue: open-issue listing unreadable: ${(error as Error).message}\n`);
      unfiled = rescued.length;
      return;
    }
    const filed: Set<string> = new Set();
    for (const rescue of rescued) {
      if (filed.has(rescue.test)) continue;
      const marker: string = rescueMarker(rescue.test);
      if (open.some((issue) => (issue.body ?? '').includes(marker))) {
        process.stdout.write(`verify rescue: ${rescue.test} already filed on ${destination}\n`);
        filed.add(rescue.test);
        continue;
      }
      filed.add(rescue.test);
      const argv: string[] = [
        'gh',
        'issue',
        'create',
        '-R',
        destination,
        '--title',
        rescueTitle(rescue.test),
        '--body-file',
        '-',
      ];
      const facts: string = `command \`${rescue.name}\` (${JSON.stringify(rescue.command)}) first leg exit ${rescue.rerunExit}, final exit ${rescue.finalExit}`;
      let failure: string | undefined;
      try {
        const created: Result = await run(argv, repo.root, deadline(), rescueBody(row, rescue, origin));
        if (created.code === 0) {
          process.stdout.write(`verify rescue: filed ${rescue.test} on ${destination}: ${created.stdout}\n`);
          continue;
        }
        failure = created.stderr === '' ? `gh exited ${created.code}` : created.stderr;
      } catch (error) {
        failure = error instanceof Error ? error.message : String(error);
      }
      unfiled += 1;
      process.stderr.write(`verify rescue: filing failed for ${rescue.test} (${facts}): ${failure}\n`);
    }
  });
  return unfiled;
}

// Direct module run by the verify pass and the criterion tests.
export async function rescueSeeds(root: string, runId: string): Promise<number> {
  const edge: number = Date.now() + TOTAL_MS;
  const repo: Repo = await requireRepo(readGlobal(), root);
  const lock: string = await recordLock(repo);
  const row: VerifyRun | undefined = await withLock(
    lock,
    async () => readVerifyRuns(repo).find((run) => run.run === runId),
    'shared',
  );
  if (row === undefined) throw new Error(`No verify run row for ${runId}`);
  return await fileSeeds(repo, row, edge);
}

if (import.meta.main) {
  const [root, runId]: [string, string] = z.tuple([z.string(), z.string()]).parse(process.argv.slice(2));
  const unfiled: number = await rescueSeeds(root, runId);
  process.exit(unfiled === 0 ? 0 : 1);
}
