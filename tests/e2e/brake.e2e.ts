// Tamdoma/akrogon#187 brake run, attended paid tier under its standing grant: a sample leaf in an
// `implement: inline` repo, whose kept end-to-end test already catches one criterion's failure, runs
// plan.synthesis and implement on one real slot A seat under the deployed planning text. The script
// checks only what has one right answer (both phases moved through the real `akrogon phase`, plan.md
// exists, the range adds no test file); whether the planner chose well is a model choice the reviewing
// seat reads from the outputs kept in AKROGON_E2E_OUT.
// Run: akrogon run-check --name brake -- env AKROGON_SESSIONS=3 AKROGON_SESSION_MINUTES=30
//      AKROGON_E2E=brake AKROGON_E2E_ROOT=<leaf temp> AKROGON_E2E_OUT=<leaf>/implementation/brake-tier
//      bun test --timeout=4200000 ./tests/e2e/brake.e2e.ts
import { test, expect } from 'bun:test';
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { leafTemp, readGlobal, requireRepo, type Repo } from '../../src/config';
import { command } from '../../src/shell';
import { readState } from '../../src/state';
import { namedTestFile } from '../../src/test-files';
import { answerTrust, engine, required, reservedSessions, startTier, stopTier, type Tier } from './tier';

// Each of the two turns (plan, implement) gets this many minutes; the bun timeout covers both plus setup.
const minutes: number = z.coerce.number().int().positive().parse(process.env.AKROGON_SESSION_MINUTES);
const slug: string = 'greet-shout';
const fixture: string = resolve(import.meta.dir, 'fixtures/brake');

const terminalSchema = z.object({
  address: z.string(),
  state: z.string(),
  turn: z.number(),
  status: z.object({ state: z.string() }).passthrough().nullable(),
});

async function liveSeat(tier: Tier): Promise<string | null> {
  const live = z
    .object({ terminals: z.array(terminalSchema) })
    .parse(await tier.rpc('terminal.list', { labels: { 'akrogon.leaf': slug } }))
    .terminals.filter((t) => t.state === 'live');
  return live.length === 1 ? live[0].address : null;
}

// Bounded by the turn's minutes and hc's own event wait, never a sleep.
async function turnEnded(tier: Tier, address: string, turn: number): Promise<void> {
  const deadline: number = Date.now() + minutes * 60_000;
  while (Date.now() < deadline) {
    const current = terminalSchema.parse(JSON.parse((await tier.hc(['get', '--json', address])).stdout));
    if (current.turn >= turn && current.status?.state !== 'working') return;
    await tier.hc(['wait', address, '--timeout', '60']);
  }
  throw new Error(`${address} did not finish turn ${turn} within ${minutes} minutes`);
}

test(
  'brake tier: the planner proves an inline leaf without adding a test file',
  async () => {
    expect(required('AKROGON_E2E')).toBe('brake');
    const root: string = required('AKROGON_E2E_ROOT');
    reservedSessions(2);
    const recipe = { harness: 'claude', model: 'claude-opus-5-5', effort: 'high' };
    const slots = { a: recipe, b: recipe, consultant: recipe };
    const tier: Tier = await startTier(engine, 'brake', {}, slots);
    const leaf: string = resolve(tier.root, 'issues/open/brake', slug);
    const cwds: string[] = [resolve(root, slug)];
    try {
      process.env.XDG_RUNTIME_DIR = tier.runtime;
      process.env.AKROGON_HOME = tier.home;
      // The core starts seats with its own environment, so the seat's akrogon calls reach the tier's
      // home and runtime through the harness line's settings env, as tier.akrogon passes them.
      const settings: string = JSON.stringify({ env: { AKROGON_HOME: tier.home, XDG_RUNTIME_DIR: tier.runtime } });
      await Bun.write(
        resolve(tier.home, 'config.yaml'),
        Bun.YAML.stringify({
          slots,
          harnesses: {
            claude: `claude --model {model} --effort {effort} --settings '${settings}' --dangerously-skip-permissions`,
          },
          repos: { akre2e: tier.root },
          prefixes: { akre2e: 'ae' },
        }),
      );
      await Bun.write(
        resolve(tier.root, 'issues/config.yaml'),
        Bun.YAML.stringify({
          checks: { test: 'sh tests/e2e/greet.e2e.sh' },
          grounding: 'none',
          implement: 'inline',
          worktree_root: root,
        }),
      );
      cpSync(resolve(fixture, 'repo'), tier.root, { recursive: true });
      await command(['git', 'add', '.'], tier.root);
      await command(['git', 'commit', '-m', 'greet.sh with its kept end-to-end test'], tier.root);
      await command(['git', 'push', 'origin', 'HEAD:main'], tier.root);
      const base: string = await command(['git', 'rev-parse', 'HEAD'], tier.root);
      mkdirSync(leaf, { recursive: true });
      cpSync(resolve(fixture, 'leaf'), leaf, { recursive: true });
      await Bun.write(
        resolve(leaf, 'state.yaml'),
        Bun.YAML.stringify({ slug, phase: 'plan.synthesis', created: '2026-12-05', repo: 'akre2e', 'blocked-by': [] }),
      );
      const repo: Repo = await requireRepo(readGlobal(), tier.root);
      cwds.push(leafTemp(repo, slug));
      // Paused, the phase moves dispatch nothing: the case alone prompts slot A, and B never starts.
      const paused = await tier.akrogon(['pause']);
      expect(paused.code).toBe(0);
      const starting = tier.akrogon(['seat', slug, 'A']);
      await answerTrust(tier, 'brake', () => liveSeat(tier), 'Yes, I trust this folder', starting);
      const started = await starting;
      tier.record('start.txt', `${started.stdout}\n${started.stderr}`);
      expect(started.code).toBe(0);
      const address: string = z.string().parse(await liveSeat(tier));
      await turnEnded(tier, address, 1);
      tier.record('plan-screen.txt', (await tier.hc(['read', address])).stdout);
      const { transcriptFor } = await import('../../src/transcript');
      tier.record('transcript.txt', String(await transcriptFor({ session: engine.name, address })));
      expect(readState(leaf).phase).toBe('implement');
      expect(existsSync(resolve(leaf, 'plan.md'))).toBe(true);
      const sent = z
        .object({ turn: z.number() })
        .parse(
          JSON.parse(
            (await tier.hc(['send', '--json', address, `implement-issue ${slug} slot=A phase=implement leaf=${leaf}`]))
              .stdout,
          ),
        );
      await turnEnded(tier, address, sent.turn + 1);
      tier.record('implement-screen.txt', (await tier.hc(['read', address])).stdout);
      expect(readState(leaf).phase).toBe('check.review');
      const worktree: string = z.string().parse(readState(leaf).worktree);
      const added: string[] = (
        await command(['git', 'diff', '--no-renames', '--name-only', '--diff-filter=A', `${base}...HEAD`], worktree)
      )
        .split('\n')
        .filter((path: string) => path !== '' && namedTestFile(path));
      tier.record('added-test-files.json', added);
      expect(added).toEqual([]);
    } finally {
      // A setup failure leaves no leaf to keep; the tier still stops.
      if (existsSync(resolve(leaf, 'state.yaml'))) {
        const worktree: string | undefined = readState(leaf).worktree;
        if (worktree !== undefined && existsSync(worktree))
          tier.record('diff.txt', await command(['git', 'log', '-p', '--stat', 'origin/main..HEAD'], worktree));
        cpSync(leaf, resolve(tier.out, 'leaf'), { recursive: true });
      }
      const left: string[] = await stopTier(tier, cwds);
      tier.record('absence.txt', JSON.stringify({ left }));
      expect(left).toEqual([]);
    }
  },
  (2 * minutes + 10) * 60_000,
);
