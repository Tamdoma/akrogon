#!/usr/bin/env bun
import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import {
  currentRepo,
  effectiveConfig,
  readGlobal,
  requireRepo,
  type GlobalConfig,
  type Repo,
  type SlotConfig,
} from './config';
import { initialize } from './init';
import { sourcePattern } from './state';
import { slotSchema, type Phase } from './routing';
import { migrateStateHome } from './state-home';
import {
  helpText,
  optionsFor,
  verbFlags,
  SCOREBOARD_USAGE,
  STOP_USAGE,
  TIMING_USAGE,
  FLAKY_USAGE,
  VERB_OPTIONS,
  VERB_USAGE,
} from './usage';
import type { SpaceResolution } from './hc';
import type { Started } from './seat';

const RETIRED_MERGE_HOLD: string =
  'Merge hold commands are retired; a merge exit goes to check.repair (slot D commits are stripped and retried in merge once), whose red-run endings are in skills/check-issue/repair.md';

const verb: string | undefined = process.argv[2];
if (verb === 'unhold' || verb === 'hold-fix') throw new Error(RETIRED_MERGE_HOLD);
if (verb === '--help') {
  console.log(VERB_USAGE);
  process.exit(0);
}

let values: Record<string, string | boolean | undefined>;
let positionals: string[];
try {
  ({ values, positionals } = parseArgs({
    args: process.argv.slice(3),
    options: verb === undefined ? {} : optionsFor(verb),
    allowPositionals: true,
    strict: true,
  }) as { values: Record<string, string | boolean | undefined>; positionals: string[] });
} catch (error) {
  if (error instanceof TypeError && 'code' in error && error.code === 'ERR_PARSE_ARGS_UNKNOWN_OPTION') {
    const flag: string = /Unknown option '([^']+)'/.exec(error.message)?.[1] ?? '';
    console.error('akrogon ' + (verb ?? '') + ' ' + verbFlags(verb ?? '').join(' ') + ': unknown flag ' + flag);
    process.exit(1);
  }
  if (verb === 'flaky' && error instanceof TypeError) {
    // A missing or malformed --since value is refused with the flaky usage before
    // any state-home work, exactly as the parsed validation below does.
    console.error(FLAKY_USAGE);
    process.exit(1);
  }
  throw error;
}

if (verb !== undefined && values.help === true && Object.hasOwn(VERB_OPTIONS, verb)) {
  console.log(helpText(verb));
  process.exit(0);
}

// The deferred-kill helper: no usage entry, no relocation (it is spawned
// outside any t- without the marker, and belt-and-suspenders exempt), no
// state-home migration. It waits out its tool shell, kills the t- and exits 0.
if (verb === 'tool-kill-helper') {
  const [repoName, repoRoot, slug, unit, toolPath]: [string, string, string, string, string] = z
    .tuple([z.string(), z.string(), z.string(), z.string(), z.string()])
    .parse(positionals);
  await (await import('./tool-cgroup')).toolKillHelper(repoName, repoRoot, slug, unit, toolPath);
  process.exit(0);
}

// The listener's run-folder sweep (#195): no usage entry, no relocation, no
// state-home migration; it runs once per listener interval.
if (verb === 'reclaim-runs') {
  await (await import('./run-folder')).reclaimRuns();
  process.exit(0);
}

// Every akrogon process starting inside a tool cgroup leaves it before any
// lock, migration, record or capture: a kill that lands after this move never
// ends the process inside the killable t-. A failed move throws loudly here.
(await import('./tool-cgroup')).relocateFromToolCgroup();

// `flaky` validates its flag before any state-home work, so a bad date never
// touches the state home; the parsed window reaches the dispatch below.
let flakySince: string | undefined;
if (verb === 'flaky') {
  const since: string | undefined = values.since as string | undefined;
  const parsed: boolean = since !== undefined && z.iso.date().safeParse(since).success;
  if (positionals.length !== 0 || (since !== undefined && !parsed) || (since === undefined && 'since' in values)) {
    console.error(FLAKY_USAGE);
    process.exit(1);
  }
  if (parsed) flakySince = since;
}

if (verb !== 'timing' && verb !== 'scoreboard') await migrateStateHome();

switch (verb) {
  case 'config':
    z.tuple([]).parse(positionals);
    console.log(await effectiveConfig(process.cwd()));
    break;
  case 'preflight':
    z.tuple([]).parse(positionals);
    await (await import('./preflight')).preflightCommand(process.cwd());
    break;
  case 'init':
    z.tuple([]).parse(positionals);
    await initialize(
      process.cwd(),
      z.string().optional().parse(values.from),
      z.string().optional().parse(values.toolkit),
    );
    break;
  case 'phase': {
    const [slug, phase]: [string, string] = z.tuple([z.string(), z.string()]).parse(positionals);
    const { phaseCommand, MoveCommittedError } = await import('./phase');
    const { mergeWake, phaseWake } = await import('./next');
    let committed: { repo: Repo; to?: Phase } | undefined;
    try {
      const result: { repo: Repo; committed: boolean; to?: Phase } = await phaseCommand(
        slug,
        phase,
        values.slot,
        values.verdict,
        values.reason,
        values.check,
        values.attempt,
        undefined,
      );
      if (result.committed) committed = result;
    } catch (error) {
      if (error instanceof MoveCommittedError) committed = error;
      throw error;
    } finally {
      if (committed !== undefined) {
        await mergeWake(readGlobal(), committed.repo, committed.to);
        await phaseWake(readGlobal(), committed.repo, slug);
      }
    }
    break;
  }
  case 'land': {
    const [slug]: [string] = z.tuple([z.string()]).parse(positionals);
    await (await import('./land')).landCommand(slug, z.string().trim().min(1).parse(values.attempt));
    break;
  }
  case 'direct': {
    const [slug]: [string] = z.tuple([z.string()]).parse(positionals);
    if (typeof values.reviewer !== 'string' || values.reviewer.trim() === '')
      throw new Error('Usage: akrogon direct <slug> --reviewer <address> [--source <owner/repo#n>]...');
    await (
      await import('./direct')
    ).directCommand(
      slug,
      values.reviewer,
      z.array(z.string().regex(sourcePattern)).parse(values.source ?? []),
      process.cwd(),
    );
    break;
  }
  case 'direct-drop': {
    const [slug]: [string] = z.tuple([z.string()]).parse(positionals);
    if (typeof values.chart !== 'string' || values.chart.trim() === '')
      throw new Error('Usage: akrogon direct-drop <slug> --chart <chart>');
    await (await import('./direct')).directDropCommand(slug, values.chart, process.cwd());
    break;
  }
  case 'next':
    if (
      positionals.length + Number(values.all === true) + Number(values.resume === true) + Number(values.wake === true) >
      1
    )
      throw new Error('Use a target, --all, --resume or --wake, not combined');
    await (
      await import('./next')
    ).nextCommand(
      values.wake === true
        ? '--wake'
        : values.resume === true
          ? '--resume'
          : values.all === true
            ? '--all'
            : positionals[0],
    );
    break;
  case 'seat': {
    const task: string | undefined = z.string().trim().min(1).optional().parse(values.task);
    if (values['watch-consultant'] === true) {
      if (positionals.length > 0)
        throw new Error(`akrogon seat --watch-consultant takes no positional leaf seat: ${positionals.join(' ')}`);
      for (const flag of ['slot', 'harness', 'model', 'effort'])
        if (values[flag] !== undefined)
          throw new Error(
            `akrogon seat --watch-consultant conflicts with --${flag}: the recipe comes from slots.consultant`,
          );
      const caller: string | undefined = process.env.HC_TERMINAL_ID;
      if (caller === undefined || caller === '')
        throw new Error('akrogon seat --watch-consultant runs only inside an hc terminal: HC_TERMINAL_ID is not set');
      const global: GlobalConfig = readGlobal();
      const recipe: SlotConfig = global.slots.consultant;
      const repo: Repo = await requireRepo(global, process.cwd());
      const space: SpaceResolution = await (await import('./hc')).repoSpace(repo);
      if (!space.ok) throw new Error(space.reason);
      const started: Started | null = await (
        await import('./seat')
      ).startWatchConsult(global, repo, { session: space.session, space: space.space.id }, caller, recipe, task);
      if (started?.outcome === 'failed') process.exitCode = 1;
      break;
    }
    if (positionals.length > 0) {
      const [slug, slot]: [string, 'A' | 'B' | 'C' | 'D'] = z.tuple([z.string(), slotSchema]).parse(positionals);
      if (values.slot !== undefined || values.harness !== undefined || values.model !== undefined)
        throw new Error('Use <slug> <A|B|C|D> or --slot with --harness, --model and --effort, not both');
      await (await import('./next')).seatCommand(slug, slot, task);
      break;
    }
    const caller: string | undefined = process.env.HC_TERMINAL_ID;
    if (caller === undefined || caller === '')
      throw new Error('akrogon seat --slot runs only inside an hc terminal: HC_TERMINAL_ID is not set');
    const letter: string = z
      .string()
      .regex(/^[a-z]$/i, 'slot must be one letter')
      .parse(values.slot)
      .toLowerCase();
    const config: SlotConfig = {
      harness: z.string().min(1).parse(values.harness),
      model: z.string().min(1).parse(values.model),
      effort: z.string().min(1).parse(values.effort),
    };
    const global: GlobalConfig = readGlobal();
    const repo: Repo = await requireRepo(global, process.cwd());
    const space: SpaceResolution = await (await import('./hc')).repoSpace(repo);
    if (!space.ok) throw new Error(space.reason);
    const started: Started | null = await (
      await import('./seat')
    ).startConsultant(global, repo, { session: space.session, space: space.space.id }, caller, letter, config, task);
    if (started?.outcome === 'failed') process.exitCode = 1;
    break;
  }
  case 'notice': {
    z.tuple([]).parse(positionals);
    const title: string = z.string().trim().min(1).parse(values.title);
    const body: string = z.string().parse(values.body);
    const repo: Repo = await requireRepo(readGlobal(), process.cwd());
    const resolution: SpaceResolution = await (await import('./hc')).repoSpace(repo);
    if (!resolution.ok) throw new Error(resolution.reason);
    const { noticeFolder, noticeId, noticePath, writeNotice } = await import('./notice');
    const folder: string = noticeFolder(resolution.session);
    const id: string = noticeId(repo.name, 'notice', randomUUID());
    writeNotice(folder, id, { title, body, attention: values.attention === true });
    console.log(noticePath(folder, id));
    break;
  }
  case 'pull':
    z.tuple([]).parse(positionals);
    await (await import('./pull')).pullCommand(values.all === true);
    break;
  case 'close': {
    const [source]: [string] = z.tuple([z.string().regex(sourcePattern)]).parse(positionals);
    const by: string = z.string().regex(/\S/).parse(values.by);
    await (await import('./pull')).closeCommand(source, by);
    break;
  }
  case 'sync':
    z.tuple([]).parse(positionals);
    await (await import('./sync')).syncCommand(process.cwd());
    break;
  case 'park':
  case 'unpark':
    if (values.all === true && positionals.length !== 0) throw new Error('Use issue names or --all, not both');
    if (values.all !== true && positionals.length === 0) throw new Error('Name at least one issue or pass --all');
    await (await import('./park')).parkCommand(verb, positionals, values.all === true, process.cwd());
    break;
  case 'pause':
    z.tuple([]).parse(positionals);
    await (await import('./pause')).pauseCommand(verb, process.cwd());
    break;
  case 'unpause': {
    z.tuple([]).parse(positionals);
    await (await import('./pause')).pauseCommand(verb, process.cwd());
    const repo: Repo = await requireRepo(readGlobal(), process.cwd());
    await (await import('./next')).unpausePass(repo);
    break;
  }
  case 'stop':
    if (positionals.length + Number(values.all === true) !== 1) throw new Error(STOP_USAGE);
    await (await import('./stop')).stopCommand(positionals[0], values.all === true, process.cwd());
    break;
  case 'stop-run':
    z.array(z.string()).max(1).parse(positionals);
    await (await import('./stop-run')).stopRunCommand(positionals[0]);
    break;
  case 'start': {
    const [slug]: [string] = z.tuple([z.string()]).parse(positionals);
    await (await import('./stop')).startCommand(slug, process.cwd());
    break;
  }
  case 'status':
    if (values.reports === true) {
      if (positionals.length !== 0 || values.charts === true || values.json === true)
        throw new Error('Use --reports alone: akrogon status --reports');
      z.tuple([]).parse(positionals);
      await (await import('./status')).reportsCommand();
      break;
    }
    if (values.charts === true && positionals.length !== 0) throw new Error('Use a slug or --charts, not both');
    if (values.json === true && (positionals.length !== 0 || values.charts === true))
      throw new Error('Use --json alone: akrogon status --json');
    z.array(z.string()).max(1).parse(positionals);
    await (await import('./status')).statusCommand(positionals[0], values.charts === true, values.json === true);
    break;
  case 'leftovers':
    z.tuple([]).parse(positionals);
    await (await import('./leftovers')).leftoversCommand(process.cwd());
    break;
  case 'listen':
    z.tuple([]).parse(positionals);
    await (await import('./listen')).listenCommand();
    break;
  case 'install':
    z.tuple([]).parse(positionals);
    await (await import('./install')).install();
    break;
  case 'timing': {
    const gates: number = [values.cohort, values.flow, values.suite].filter((flag) => flag === true).length;
    if (
      gates > 1 ||
      (gates === 1 && (values.since === undefined || positionals.length !== 0)) ||
      (gates === 0 && (values.since !== undefined || positionals.length !== 1)) ||
      (values.until !== undefined && values.suite !== true)
    )
      throw new Error(TIMING_USAGE);
    let mode: { slug: string } | { since: string } | { flow: string } | { suite: { since: string; until?: string } };
    try {
      mode =
        values.cohort === true
          ? { since: z.iso.datetime().parse(values.since) }
          : values.flow === true
            ? { flow: z.iso.date().parse(values.since) }
            : values.suite === true
              ? {
                  suite: {
                    since: z.iso.date().parse(values.since),
                    ...(values.until === undefined ? {} : { until: z.iso.date().parse(values.until) }),
                  },
                }
              : { slug: positionals[0] };
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error(TIMING_USAGE);
        process.exit(1);
      }
      throw error;
    }
    if ('suite' in mode && mode.suite.until !== undefined && mode.suite.until < mode.suite.since) {
      console.error(TIMING_USAGE);
      process.exit(1);
    }
    await migrateStateHome();
    await (await import('./timing-report')).timingCommand(process.cwd(), mode);
    break;
  }
  case 'flaky':
    await (await import('./flaky')).flakyCommand(process.cwd(), flakySince);
    break;
  case 'scoreboard': {
    z.tuple([]).parse(positionals);
    if (values.since === undefined) {
      console.error(SCOREBOARD_USAGE);
      process.exit(1);
    }
    let since: string;
    let until: string | undefined;
    try {
      since = z.iso.date().parse(values.since);
      until = values.until === undefined ? undefined : z.iso.date().parse(values.until);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error(SCOREBOARD_USAGE);
        process.exit(1);
      }
      throw error;
    }
    if (until !== undefined && until < since) {
      console.error(SCOREBOARD_USAGE);
      process.exit(1);
    }
    await migrateStateHome();
    await (await import('./scoreboard')).scoreboardCommand(process.cwd(), since, until);
    break;
  }
  case 'prune': {
    const [name]: [string] = z.tuple([z.string()]).parse(positionals);
    await (await import('./prune')).pruneCommand(name, values.apply === true, values.paths === true);
    break;
  }
  case 'log': {
    const [recorded]: [string] = z.tuple([z.string()]).parse(positionals);
    const global: GlobalConfig = readGlobal();
    const repo: Repo | null = await currentRepo(global, process.cwd());
    const { readLog, readLogAcross } = await import('./evidence');
    const bytes: Uint8Array =
      repo === null
        ? await readLogAcross(global, recorded, process.cwd())
        : await readLog(repo, recorded, process.cwd());
    process.stdout.write(bytes);
    break;
  }
  case 'run-check': {
    const optional: z.ZodOptional<z.ZodString> = z.string().optional();
    process.exitCode = await (
      await import('./run-check')
    ).runCheck(
      process.cwd(),
      optional.parse(values.name),
      optional.parse(values.leaf),
      optional.parse(values.holder),
      positionals,
    );
    break;
  }
  case 'verify': {
    z.tuple([]).parse(positionals);
    const optional: z.ZodOptional<z.ZodString> = z.string().trim().min(1).optional();
    const { code } = await (
      await import('./verify')
    ).verify(
      process.cwd(),
      optional.parse(values.sha),
      optional.parse(values.attempt),
      optional.parse(values.holder),
      values['known-red'] === true,
    );
    process.exitCode = code;
    break;
  }
  case 'verify-pass': {
    const [dir]: [string] = z.tuple([z.string()]).parse(positionals);
    await (await import('./verify')).verifyPassCommand(dir);
    break;
  }
  case 'guard':
    process.exitCode = await (await import('./guard')).guard(process.cwd(), positionals);
    break;
  case 'rollback':
    z.tuple([]).parse(positionals);
    await (await import('./rollback')).rollback();
    break;
  default:
    throw new Error(VERB_USAGE);
}
