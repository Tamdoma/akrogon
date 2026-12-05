// Criterion 8 of leaf implement-seat-restart, attended paid tier under the leaf's standing grant. On
// claude, codex, pi and agy, one after another in akr-e2e-engine (one engine session and one machine
// config file), a slot A seat started by the lifecycle start verb runs a planning task, the leaf moves
// plan.synthesis -> implement in an `implement: inline` repo, and the move's own dispatch resets A in
// place or reopens it in its tab. The implement prompt must run in a transcript the resolver names and
// that differs from the planning transcript; a null transcript is not a pass. Each kind's path (in place
// or same-pane start) is recorded in <out>/<kind>-reset.json.
// Run: akrogon run-check --name seat-reset-tier -- env AKROGON_SESSIONS=10 AKROGON_E2E=seat-reset
//      AKROGON_E2E_ROOT=<short temp> AKROGON_E2E_OUT=<leaf>/implementation/seat-reset-tier
//      bun test --timeout=1800000 ./tests/e2e/seat-reset.e2e.ts -t 'implement seat reset'
// A kind uses at most two harness sessions (the planning seat and a same-pane start): 8 planned.
import { test, expect } from 'bun:test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { command } from '../../src/shell';
import { readTimings, type TimingEvent } from '../../src/timing';
import { transcriptFor, transcriptRecords } from '../../src/transcript';
import { answerTrust, engine, realHome, required, reservedSessions, startTier, stopTier, type Tier } from './tier';

const kinds: Record<string, { line: string; model: string; transcript: RegExp; trust: string | null }> = {
  claude: {
    line: 'claude --model {model} --effort {effort} --dangerously-skip-permissions',
    model: 'claude-haiku-5-5',
    transcript: new RegExp(`^${realHome}/\\.claude/projects/[^/]+/[0-9a-f-]{36}\\.jsonl$`),
    trust: 'Yes, I trust this folder',
  },
  codex: {
    line: 'codex --no-daemon -m {model} -c model_reasoning_effort={effort} -a never -s danger-full-access',
    model: 'gpt-6.1-sol',
    transcript: new RegExp(`^${realHome}/\\.codex/sessions/.+/rollout-.+\\.jsonl$`),
    trust: 'Trust and continue',
  },
  pi: {
    line: 'pi --model {model} --thinking {effort} -a --exclude-tools request_user_input',
    model: 'devin/swe-2-max',
    transcript: new RegExp(`^${realHome}/\\.pi/agent/sessions/[^/]+/.+\\.jsonl$`),
    trust: null,
  },
  agy: {
    line: 'agy --model {model} --effort {effort} --mode auto',
    model: 'gemini-3.8-flash-low',
    transcript: new RegExp(`^${realHome}/\\.gemini/antigravity-cli/conversations/[^/]+\\.db$`),
    trust: null,
  },
};

const terminalSchema = z.object({
  address: z.string(),
  state: z.string(),
  turn: z.number(),
  labels: z.record(z.string(), z.string()),
  status: z.object({ state: z.string() }).passthrough().nullable(),
});
type Seen = z.infer<typeof terminalSchema>;

async function seatsOf(tier: Tier, slug: string): Promise<Seen[]> {
  return z
    .object({ terminals: z.array(terminalSchema) })
    .parse(await tier.rpc('terminal.list', { all: true, labels: { 'akrogon.leaf': slug } })).terminals;
}

async function liveSeat(tier: Tier, slug: string): Promise<string | null> {
  const live: Seen[] = (await seatsOf(tier, slug)).filter((t: Seen) => t.state === 'live');
  return live.length === 1 ? live[0].address : null;
}

// Bounded by hc's own wait (event-driven), never a sleep.
async function turnEnded(tier: Tier, address: string, turn: number): Promise<void> {
  for (let attempt: number = 0; attempt < 10; attempt += 1) {
    const current: Seen = terminalSchema.parse(JSON.parse((await tier.hc(['get', '--json', address])).stdout));
    if (current.turn >= turn && current.status?.state !== 'working') return;
    await tier.hc(['wait', address, '--timeout', '60']);
  }
  throw new Error(`${address} did not finish turn ${turn}`);
}

const stateSchema = z
  .object({
    attempts: z.object({ A: z.number(), B: z.number() }),
    lost: z.object({ A: z.number(), B: z.number() }),
    reset: z.unknown().optional(),
  })
  .passthrough();

test('implement seat reset: each kind runs the implement prompt in a new transcript', async () => {
  expect(required('AKROGON_E2E')).toBe('seat-reset');
  const root: string = required('AKROGON_E2E_ROOT');
  reservedSessions(8);
  const harnesses: Record<string, string> = Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, v.line]));
  const tier: Tier = await startTier(engine, 'seat-reset', harnesses, {
    a: { harness: 'claude', model: kinds.claude.model, effort: 'low' },
    b: { harness: 'claude', model: kinds.claude.model, effort: 'low' },
  });
  // transcriptFor runs in this process and must find akr-e2e-engine where akrogon's runs find it.
  process.env.XDG_RUNTIME_DIR = tier.runtime;
  const cwds: string[] = Object.keys(kinds).map((kind: string) => resolve(root, `akr-e2e-reset-${kind}`));
  tier.record('cwds.json', cwds);
  try {
    writeFileSync(
      resolve(tier.root, 'issues/config.yaml'),
      Bun.YAML.stringify({ checks: { test: 'true' }, grounding: 'none', worktree_root: root, implement: 'inline' }),
    );
    await command(['git', 'commit', '-am', 'implement inline'], tier.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], tier.root);
    const inbox = z
      .object({ address: z.string() })
      .parse(
        JSON.parse((await tier.hc(['run', '--bg', '--json', '--no-parent', '--name', 'inbox', '--', 'cat'])).stdout),
      );
    for (const [kind, spec] of Object.entries(kinds)) {
      const slug: string = `akr-e2e-reset-${kind}`;
      const path: string = resolve(tier.root, 'issues/open/e2e', slug);
      mkdirSync(path, { recursive: true });
      await Bun.write(
        resolve(path, 'state.yaml'),
        Bun.YAML.stringify({ slug, phase: 'plan.synthesis', created: '2026-12-05', repo: 'akre2e', 'blocked-by': [] }),
      );
      await Bun.write(
        resolve(tier.home, 'config.yaml'),
        Bun.YAML.stringify({
          slots: {
            a: { harness: kind, model: spec.model, effort: 'low' },
            b: { harness: kind, model: spec.model, effort: 'low' },
            consultant: { harness: kind, model: spec.model, effort: 'low' },
          },
          harnesses,
          repos: { akre2e: tier.root },
          prefixes: { akre2e: 'ae' },
          max_active: Object.keys(kinds).length,
        }),
      );
      // The planning task: a lifecycle start through the start verb, as the kinds tier starts its seats.
      const plan: string = `Run exactly this shell command and nothing else: hc send ${inbox.address} 'plan ${kind}'`;
      const starting = tier.akrogon(['seat', slug, 'A', '--task', plan]);
      if (spec.trust !== null) await answerTrust(tier, kind, () => liveSeat(tier, slug), spec.trust, starting);
      const started = await starting;
      tier.record(`${kind}-start.txt`, `${started.stdout}\n${started.stderr}`);
      expect(started.code).toBe(0);
      const planning: string = z.string().parse(await liveSeat(tier, slug));
      await turnEnded(tier, planning, 1);
      expect((await tier.hc(['read', inbox.address])).stdout).toContain(`plan ${kind}`);
      const planned: string | null = await transcriptFor({ session: engine.name, address: planning });
      tier.record(`${kind}-plan-transcript.txt`, String(planned));
      expect(planned).toMatch(spec.transcript);
      // The move's own dispatch (phaseWake) runs the reset or the same-pane start before it returns.
      const moving = tier.akrogon(['phase', slug, 'implement', '--slot', 'A']);
      if (spec.trust !== null)
        await answerTrust(tier, `${kind}-implement`, () => liveSeat(tier, slug), spec.trust, moving);
      const moved = await moving;
      tier.record(`${kind}-move.txt`, `${moved.stdout}\n${moved.stderr}`);
      expect(moved.code).toBe(0);
      const terminals: Seen[] = await seatsOf(tier, slug);
      const live: Seen[] = terminals.filter((t: Seen) => t.state === 'live');
      const screen: string = live.length === 1 ? (await tier.hc(['read', live[0].address])).stdout : '';
      const prompts = readTimings(tier.root).filter(
        (e: TimingEvent) => e.kind === 'prompt' && e.slug === slug && e.phase === 'implement',
      );
      const state = stateSchema.parse(Bun.YAML.parse(readFileSync(resolve(path, 'state.yaml'), 'utf8')));
      const lost = readTimings(tier.root).filter((e: TimingEvent) => e.kind === 'seat_lost' && e.slug === slug);
      const implemented: string | null =
        prompts.length === 1 && prompts[0].kind === 'prompt' ? prompts[0].session : null;
      tier.record(`${kind}-reset.json`, {
        kind,
        path: live.length === 1 && live[0].address === planning ? 'in place' : 'same-pane start',
        planning,
        terminals,
        planned,
        implemented,
        prompts,
        state,
        lost,
      });
      tier.record(`${kind}-screen.txt`, screen);
      const prompt: string = `implement-issue ${slug} slot=A phase=implement`;
      const holds = (file: string): boolean =>
        transcriptRecords(file, 0).some((record: { text: string }) => record.text.includes(prompt));
      // The harness writes the delivered prompt into its transcript a moment after the send returns
      // (claude wrote it after the move returned); A is stopped once it shows, or at the bound.
      let shown: boolean = false;
      for (let attempt: number = 0; attempt < 120 && implemented !== null && !shown; attempt += 1) {
        shown = holds(implemented);
        if (!shown) await Bun.sleep(500);
      }
      for (const t of live) await tier.hc(['kill', t.address]);
      expect(live).toHaveLength(1);
      expect(prompts).toHaveLength(1);
      expect(implemented).toMatch(spec.transcript);
      expect(implemented).not.toBe(planned);
      expect(shown).toBe(true);
      expect(holds(z.string().parse(planned))).toBe(false);
      expect(state.reset).toBeUndefined();
      expect(state.attempts).toEqual({ A: 0, B: 0 });
      expect(state.lost).toEqual({ A: 0, B: 0 });
      expect(lost).toEqual([]);
    }
  } finally {
    const left: string[] = await stopTier(tier, cwds);
    tier.record('absence.txt', JSON.stringify({ left }));
    expect(left).toEqual([]);
  }
}, 1_800_000);
