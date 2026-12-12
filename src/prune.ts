// akrogon prune <repo>: the periodic records cut. Without --apply it only prints, one line per
// affected owner, chart and ledger, plus the state-home report. With --apply it refuses while
// dispatch is unpaused, while any run, live tab or batch of the repo is live, or while the local
// default branch is behind the remote tip, then adopts the record allowlist (untracking what it
// does not name), deletes end-aged closed owners, end-marked charts and chart direct captures,
// trims the append-only ledgers, and commits record deletions through src/sync.ts's integrate.
import {
  existsSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  statSync,
  writeFileSync,
  renameSync,
  type Dirent,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, resolve } from 'node:path';
import { readGlobal, readRepo, worktreeStore, within, type GlobalConfig, type Repo } from './config';
import { liveRuns } from './admission';
import { readLog } from './log';
import { applyAllowlist, allowlistIgnored } from './record-allowlist';
import { broadcastPending, leafFolders, readInventory, repoInventory, type Leaf } from './state';
import { command, CommandError, run, type Result } from './shell';
import { integrate, eligibleRecord } from './sync';
import { isPaused } from './pause';
import { procRoot } from './scope';
import { hasWaitingSteps } from './waiting';

const WINDOW_MS: number = 60 * 24 * 60 * 60 * 1000;

type OwnerCut = { path: string; rel: string; files: string[]; bytes: number; slugs: string[] };
type ChartCut = { name: string; whole: boolean; files: string[]; bytes: number };
type LedgerCut = { file: string; rows: number; bytes: number; body: string };

function walkFiles(dir: string): string[] {
  const found: string[] = [];
  const visit = (path: string): void => {
    let entries: Dirent[];
    try {
      entries = readdirSync(path, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full: string = resolve(path, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (entry.isFile() || entry.isSymbolicLink()) found.push(full);
    }
  };
  visit(dir);
  return found;
}

function measure(paths: string[]): { files: string[]; bytes: number } {
  let bytes: number = 0;
  const files: string[] = [];
  for (const path of paths) {
    const stat = statSync(path, { throwIfNoEntry: false });
    if (stat === undefined) continue;
    files.push(path);
    bytes += stat.size;
  }
  return { files, bytes };
}

// The merged age of one leaf in days-from-now milliseconds, or null when no to: merged row
// proves it (a leaf with no row is never cut, whatever its recorded phase).
function leafCuttable(leaf: Leaf, merged: Map<string, number>, now: number): boolean {
  if (broadcastPending(leaf.state)) return false;
  const at: number | undefined = merged.get(leaf.state.slug);
  return at !== undefined && now - at >= WINDOW_MS;
}

// One folder under issues/closed is cut when every leaf beneath it is merged past the window
// and unpinned; an unreadable state anywhere beneath it protects the whole folder. Empty folders
// read vacuously true; the caller cuts them only at owner depth or when they hold leaves.
// Leaf folders are enumerated and their states parsed through state.ts's readInventory:
// state.ts is the only module that may detect a leaf by its state marker. An unreadable or
// malformed leaf state or an unreadable directory keeps the folder uncuttable: prune never
// deletes a folder it cannot fully evaluate, so the owner simply stays in closed.
function folderCuttable(
  path: string,
  areaRoot: string,
  merged: Map<string, number>,
  now: number,
): { cut: boolean; leafCount: number; slugs: string[] } {
  const inventory = readInventory(path, areaRoot);
  let cut: boolean = inventory.unreadable.length === 0 && inventory.unknown.length === 0;
  const slugs: string[] = [];
  for (const leaf of inventory.leaves) {
    slugs.push(leaf.state.slug);
    if (!leafCuttable(leaf, merged, now)) cut = false;
  }
  return { cut, leafCount: inventory.leaves.length + inventory.unreadable.length, slugs };
}

function ownerCuts(root: string, merged: Map<string, number>, now: number): OwnerCut[] {
  const closedRoot: string = resolve(root, 'issues/closed');
  if (statSync(closedRoot, { throwIfNoEntry: false })?.isDirectory() !== true) return [];
  const cuts: OwnerCut[] = [];
  for (const entry of readdirSync(closedRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    const owner: string = resolve(closedRoot, entry.name);
    const whole = folderCuttable(owner, closedRoot, merged, now);
    if (whole.cut) {
      const sized = measure(walkFiles(owner));
      cuts.push({ path: owner, rel: `issues/closed/${entry.name}`, ...sized, slugs: whole.slugs });
      continue;
    }
    // A mixed-age epic: its child issue folders evaluate on their own. A child that is itself
    // a leaf folder is a leaf of a standalone issue, never a child issue: cutting it on its own
    // would split an owner the whole-owner evaluation just retained, so it is skipped.
    for (const child of readdirSync(owner, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
      const childPath: string = resolve(owner, child.name);
      if (leafFolders(childPath).includes(childPath)) continue;
      const part = folderCuttable(childPath, closedRoot, merged, now);
      if (!part.cut || part.leafCount === 0) continue;
      const sized = measure(walkFiles(childPath));
      cuts.push({ path: childPath, rel: `issues/closed/${entry.name}/${child.name}`, ...sized, slugs: part.slugs });
    }
  }
  return cuts;
}

type ChartEnd = { stage: 'handed off' | 'closed'; date: number | null } | null;

// The last end marker of a chart, with the UTC midnight its date names; a marker without a
// parseable date ends the chart but proves no age, so the chart itself is never cut on it.
function chartEnd(markdown: string): ChartEnd {
  // The door's contract makes the last marker of all three kinds authoritative: a Held that
  // follows an end marker re-holds the chart, so the end kind yields to it.
  const matches: RegExpMatchArray[] = [
    ...markdown.matchAll(/^(Handed off|Closed|Held)(?:[^\S\r\n]+(\d{4})-(\d{2})-(\d{2}))?[^\S\r\n]*$/gm),
  ];
  const last: RegExpMatchArray | undefined = matches.at(-1);
  if (last === undefined || last[1] === 'Held') return null;
  return {
    stage: last[1] === 'Closed' ? 'closed' : 'handed off',
    date: last[2] === undefined ? null : Date.UTC(Number(last[2]), Number(last[3]) - 1, Number(last[4])),
  };
}

// Non-text files under a chart's direct/, descending into plain folders only: a folder holding
// .git is a nested checkout and is left intact. `.md` and `.yaml` names are the text files.
function directCaptures(direct: string): string[] {
  const found: string[] = [];
  const visit = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path: string = resolve(dir, entry.name);
      if (entry.isDirectory()) {
        if (!existsSync(resolve(path, '.git'))) visit(path);
        continue;
      }
      if (entry.isFile() && !entry.name.endsWith('.md') && !entry.name.endsWith('.yaml')) found.push(path);
    }
  };
  if (statSync(direct, { throwIfNoEntry: false })?.isDirectory() === true) visit(direct);
  return found;
}

function chartCuts(root: string, now: number): ChartCut[] {
  const chartRoot: string = resolve(root, 'issues/chart');
  if (statSync(chartRoot, { throwIfNoEntry: false })?.isDirectory() !== true) return [];
  const cuts: ChartCut[] = [];
  for (const entry of readdirSync(chartRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'sources') continue;
    const folder: string = resolve(chartRoot, entry.name);
    const chart: string = resolve(folder, 'CHART.md');
    if (!existsSync(chart)) continue;
    const markdown: string = readFileSync(chart, 'utf8');
    if (hasWaitingSteps(markdown)) continue;
    const end: ChartEnd = chartEnd(markdown);
    if (end === null) continue;
    if (end.date !== null && now - end.date >= WINDOW_MS) {
      const sized = measure(walkFiles(folder));
      cuts.push({ name: entry.name, whole: true, ...sized });
      continue;
    }
    const sized = measure(directCaptures(resolve(folder, 'direct')));
    if (sized.files.length > 0) cuts.push({ name: entry.name, whole: false, ...sized });
  }
  return cuts;
}

// Slugs with a leaf folder left anywhere the trim cares about: open, parked or closed, matched
// by leaf-folder basename like hasLeafFolder, never reading state.
function residentSlugs(root: string): Set<string> {
  const slugs: Set<string> = new Set();
  for (const area of ['open', 'parked', 'closed'])
    for (const folder of leafFolders(resolve(root, 'issues', area))) slugs.add(basename(folder));
  return slugs;
}

// Lenient row classification: a line parses as JSON or is kept verbatim, rows with no usable
// slug are rows of the repo itself, and a `checkout` slug groups rows by their run. The raw line
// keeps its terminator so rewrite carries every kept row byte-exact, \r included.
type Row = { raw: string; slug: string | null; run: string | null; ts: number | null; kind: string | null };

function classify(raw: string): Row {
  const row: Row = { raw, slug: null, run: null, ts: null, kind: null };
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return row;
    const parsed = value as Record<string, unknown>;
    const ts: number = typeof parsed.ts === 'string' ? Date.parse(parsed.ts) : Number.NaN;
    return {
      raw,
      slug: typeof parsed.slug === 'string' && parsed.slug !== '' ? parsed.slug : null,
      run: typeof parsed.run === 'string' && parsed.run !== '' ? parsed.run : null,
      ts: Number.isNaN(ts) ? null : ts,
      kind: typeof parsed.kind === 'string' ? parsed.kind : null,
    };
  } catch {
    return row;
  }
}

function trimTimingRows(rows: Row[], resident: Set<string>, now: number): boolean[] {
  // A checkout run's end is its newest check_end timestamp, or the newest timestamp of its rows
  // when no check_end exists; a run whose end is unproven is kept whole.
  const checkEnd: Map<string, number> = new Map();
  const anyRow: Map<string, number> = new Map();
  for (const row of rows) {
    if (row.slug !== 'checkout' || row.run === null || row.ts === null) continue;
    anyRow.set(row.run, Math.max(anyRow.get(row.run) ?? 0, row.ts));
    if (row.kind === 'check_end') checkEnd.set(row.run, Math.max(checkEnd.get(row.run) ?? 0, row.ts));
  }
  const endOf = (run: string): number | null => checkEnd.get(run) ?? anyRow.get(run) ?? null;
  return rows.map((row) => {
    if (row.slug === null) return false;
    if (row.slug !== 'checkout') return !resident.has(row.slug);
    if (row.run === null) return false;
    const end: number | null = endOf(row.run);
    return end !== null && now - end >= WINDOW_MS;
  });
}

function trimAttemptRows(rows: Row[], resident: Set<string>): boolean[] {
  return rows.map((row) => {
    try {
      const parsed: unknown = JSON.parse(row.raw);
      if (typeof parsed !== 'object' || parsed === null) return false;
      const value = parsed as Record<string, unknown>;
      const holder: string | null = typeof value.holder === 'string' && value.holder !== '' ? value.holder : null;
      const members: unknown[] = Array.isArray(value.members) ? value.members : [];
      if (holder !== null && resident.has(holder)) return false;
      if (members.some((member) => typeof member === 'string' && resident.has(member))) return false;
      return holder !== null || members.length > 0;
    } catch {
      return false;
    }
  });
}

function ledgerCut(root: string, file: string, resident: Set<string>, now: number): LedgerCut | null {
  const path: string = resolve(root, 'issues', file);
  if (!existsSync(path)) return null;
  // Rows keep their exact bytes, terminator included: the \r of a \r\n line stays with it.
  const lines: string[] = readFileSync(path, 'utf8')
    .split(/(?<=\n)/)
    .filter((line) => line !== '');
  const rows: Row[] = lines.map(classify);
  const drop: boolean[] =
    file === 'merge-attempts.jsonl' ? trimAttemptRows(rows, resident) : trimTimingRows(rows, resident, now);
  const dropped: number = drop.filter(Boolean).length;
  if (dropped === 0) return null;
  const body: string = lines.filter((_, index) => !drop[index]).join('');
  const bytes: number = lines.filter((_, index) => drop[index]).reduce((sum, line) => sum + line.length, 0);
  return { file, rows: dropped, bytes, body };
}

function ledgerCuts(root: string, resident: Set<string>, now: number): LedgerCut[] {
  return (['timings.jsonl', 'timings-kill.jsonl', 'merge-attempts.jsonl'] as const).flatMap((file) => {
    const cut: LedgerCut | null = ledgerCut(root, file, resident, now);
    return cut === null ? [] : [cut];
  });
}

type StateHomeEntry = { path: string; scratch: boolean; pid: number | null };

function ownCwdScan(): Map<number, string> {
  const targets: Map<number, string> = new Map();
  let entries: Dirent[];
  try {
    entries = readdirSync(procRoot(), { withFileTypes: true });
  } catch {
    return targets;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || !/^\d+$/.test(entry.name)) continue;
    const dir: string = resolve(procRoot(), entry.name);
    try {
      if (statSync(dir).uid !== process.getuid!()) continue;
      targets.set(Number(entry.name), readlinkSync(resolve(dir, 'cwd')));
    } catch {
      // dead or unreadable process: not evidence
    }
  }
  return targets;
}

function stateHomeEntries(repo: Repo): StateHomeEntry[] {
  const entries: StateHomeEntry[] = [];
  const inventory = repoInventory(repo, ['open', 'parked']);
  const slugs: Set<string> = new Set(inventory.leaves.map((leaf) => leaf.state.slug));
  const worktrees: Set<string> = new Set(
    inventory.leaves.flatMap((leaf) => (leaf.state.worktree === undefined ? [] : [resolve(leaf.state.worktree)])),
  );
  const store: string = worktreeStore(repo);
  if (statSync(store, { throwIfNoEntry: false })?.isDirectory() === true)
    for (const entry of readdirSync(store, { withFileTypes: true })) {
      if (entry.name.startsWith('verify-') || entry.name.startsWith('batch-')) continue;
      const path: string = resolve(store, entry.name);
      if (slugs.has(entry.name) || worktrees.has(path)) continue;
      entries.push({ path, scratch: false, pid: null });
    }
  // The brief's literal `~/.akrogon/scratch-*`: the legacy folders predate the state home, so
  // the scan reads $HOME/.akrogon itself, never AKROGON_HOME.
  const home: string = resolve(homedir(), '.akrogon');
  const scratches: string[] =
    statSync(home, { throwIfNoEntry: false })?.isDirectory() === true
      ? readdirSync(home, { withFileTypes: true })
          .filter((entry) => entry.isDirectory() && entry.name.startsWith('scratch-'))
          .map((entry) => resolve(home, entry.name))
      : [];
  const cwds: Map<number, string> = scratches.length > 0 ? ownCwdScan() : new Map();
  for (const scratch of scratches) {
    const holder: number | undefined = [...cwds.entries()].find(([, cwd]) => within(cwd, scratch))?.[0];
    entries.push({ path: scratch, scratch: true, pid: holder ?? null });
  }
  return entries;
}

type Plan = {
  owners: OwnerCut[];
  charts: ChartCut[];
  ledgers: LedgerCut[];
  untrack: string[];
  adopt: boolean;
  stateHome: StateHomeEntry[];
};

async function computePlan(repo: Repo, now: number): Promise<Plan> {
  const merged: Map<string, number> = new Map();
  for (const { record } of readLog(repo.root))
    if (record.to === 'merged') merged.set(record.slug, Math.max(merged.get(record.slug) ?? 0, Date.parse(record.ts)));
  const owners: OwnerCut[] = ownerCuts(repo.root, merged, now);
  // The resident set is the post-cut state: rows of a slug whose folder this same apply deletes
  // drop with it, since the rule keeps rows whose slug still has a folder after the cut.
  const resident: Set<string> = residentSlugs(repo.root);
  for (const cut of owners) for (const slug of cut.slugs) resident.delete(slug);
  const ignore: string = resolve(repo.root, '.gitignore');
  const prior: string = existsSync(ignore) ? readFileSync(ignore, 'utf8') : '';
  const ls: string = await command(['git', 'ls-files', '-z', '--', 'issues'], repo.root);
  return {
    owners,
    charts: chartCuts(repo.root, now),
    ledgers: ledgerCuts(repo.root, resident, now),
    untrack: ls
      .split('\0')
      .filter((path) => path !== '')
      .filter((path) => allowlistIgnored(path)),
    adopt: applyAllowlist(prior) !== prior,
    stateHome: stateHomeEntries(repo),
  };
}

function report(plan: Plan, paths: boolean, applied: boolean): string[] {
  const verb: string = applied ? 'deleted' : 'would delete';
  const lines: string[] = [];
  for (const owner of plan.owners)
    lines.push(`${verb} ${owner.rel} (${owner.files.length} files, ${owner.bytes} bytes)`);
  for (const chart of plan.charts)
    lines.push(
      chart.whole
        ? `${verb} issues/chart/${chart.name} (${chart.files.length} files, ${chart.bytes} bytes)`
        : `${verb} issues/chart/${chart.name}/direct captures (${chart.files.length} files, ${chart.bytes} bytes)`,
    );
  for (const ledger of plan.ledgers)
    lines.push(
      `${applied ? 'trimmed' : 'would trim'} issues/${ledger.file} (${ledger.rows} rows, ${ledger.bytes} bytes)`,
    );
  if (plan.adopt) lines.push(`${applied ? 'adopted' : 'would adopt'} the record allowlist in .gitignore`);
  for (const path of plan.untrack) lines.push(`${applied ? 'untracked' : 'would untrack'} ${path}`);
  for (const entry of plan.stateHome)
    lines.push(
      entry.scratch
        ? `${entry.path}: owner unknown${entry.pid === null ? '' : `, process ${entry.pid} has cwd inside`}`
        : `${entry.path}: no leaf owns it`,
    );
  if (paths) {
    const files: string[] = [
      ...plan.owners.flatMap((owner) => owner.files),
      ...plan.charts.flatMap((chart) => chart.files),
    ];
    for (const file of files.sort()) lines.push(`  ${file}`);
  }
  return lines;
}

// Refusals run before anything is written or printed: unpause state, a live run record of the
// repo, a live tab or merge batch on unfinished work, and the remote-tip equality the untrack
// push needs. A tab or batch on a merged or failed leaf is dead or inspect-only, never live.
async function refusal(repo: Repo): Promise<string | null> {
  // The branch invariant runs before every other check: adoption commits and pushes HEAD, so a
  // checkout on any other branch would publish that branch's work as the default branch. The
  // same guard inside integrate stays as the seam's own invariant.
  const branch: string = await command(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], repo.root);
  if (branch !== repo.config.default_branch)
    return `akrogon prune --apply refuses: the checkout is on ${branch}, not ${repo.config.default_branch}; prune commits and pushes the default branch`;
  if (!isPaused(repo.name))
    return `akrogon prune --apply refuses: dispatch is not paused for ${repo.name}; run akrogon pause first`;
  const live = liveRuns().find((record) => record.repo === repo.name);
  if (live !== undefined)
    return `akrogon prune --apply refuses: run ${live.run} (${live.check} of ${live.leaf}) is live for ${repo.name}`;
  const inventory = repoInventory(repo, ['open', 'parked']);
  const unfinished = inventory.leaves.filter((leaf) => leaf.state.phase !== 'merged' && leaf.state.phase !== 'failed');
  const tabbed: Leaf | undefined = unfinished.find((leaf) => leaf.state.tab !== undefined);
  if (tabbed !== undefined)
    return `akrogon prune --apply refuses: ${tabbed.state.slug} holds a live tab of ${repo.name}`;
  const batched: Leaf | undefined = unfinished.find((leaf) => leaf.state.batch !== undefined);
  if (batched !== undefined) return `akrogon prune --apply refuses: ${batched.state.slug} carries a merge batch`;
  await command(['git', 'fetch', repo.config.remote, repo.config.default_branch], repo.root);
  const local: string = await command(['git', 'rev-parse', repo.config.default_branch], repo.root);
  const tip: string = await command(['git', 'rev-parse', 'FETCH_HEAD'], repo.root);
  if (local !== tip)
    return `akrogon prune --apply refuses: local ${repo.config.default_branch} is behind the remote tip (local ${local.slice(0, 12)}, remote ${tip.slice(0, 12)})`;
  return null;
}

// The allowlist adoption: write the block, untrack what it does not name, commit and push with a
// plain push while dispatch is paused — never through akrogon sync.
async function adoptAllowlist(repo: Repo, plan: Plan): Promise<void> {
  if (!plan.adopt && plan.untrack.length === 0) return;
  const ignore: string = resolve(repo.root, '.gitignore');
  const prior: string = existsSync(ignore) ? readFileSync(ignore, 'utf8') : '';
  writeFileSync(ignore, applyAllowlist(prior));
  const staged: string = await command(['git', 'diff', '--cached', '--name-only', '--no-renames', '-z'], repo.root);
  const foreign: string[] = staged.split('\0').filter((path) => path !== '' && path !== '.gitignore');
  if (foreign.length > 0)
    throw new Error(
      `akrogon prune --apply refuses: unrelated staged paths would join the adoption commit: ${foreign.join(', ')}`,
    );
  if (plan.untrack.length > 0)
    await command(
      ['git', '--literal-pathspecs', 'rm', '--cached', '--quiet', '--pathspec-from-file=-', '--pathspec-file-nul'],
      repo.root,
      plan.untrack.join('\0'),
    );
  await command(['git', 'add', '.gitignore'], repo.root);
  const diffArgs: string[] = ['git', 'diff', '--cached', '--quiet'];
  const quiet: Result = await run(diffArgs, repo.root);
  if (quiet.code === 0) return;
  if (quiet.code !== 1) throw new CommandError(diffArgs, repo.root, quiet);
  await command(['git', 'commit', '-m', 'adopt the akrogon issues record allowlist'], repo.root);
  await command(['git', 'push', repo.config.remote, `HEAD:${repo.config.default_branch}`], repo.root);
}

function applyDeletions(repo: Repo, plan: Plan): void {
  for (const owner of plan.owners) rmSync(owner.path, { recursive: true, force: true });
  for (const chart of plan.charts) {
    if (chart.whole) rmSync(resolve(repo.root, 'issues/chart', chart.name), { recursive: true, force: true });
    else for (const file of chart.files) rmSync(file, { force: true });
  }
  // Each ledger is replaced by rename so wakeRows sees a new inode.
  for (const ledger of plan.ledgers) {
    const path: string = resolve(repo.root, 'issues', ledger.file);
    const temporary: string = `${path}.prune-${process.pid}.tmp`;
    writeFileSync(temporary, ledger.body);
    renameSync(temporary, path);
  }
}

// The deletions commit rides integrate's move callback, which is the seam D3 names: the record
// staging is sync's own, the message is prune's, and sync.ts itself is not edited.
async function commitDeletions(repo: Repo): Promise<void> {
  await integrate(repo, { checkStaged: true }, async (incoming: string) => {
    const worktree: string = worktreeStore(repo);
    const changed: string = await command(
      [
        'git',
        'ls-files',
        '-z',
        '--modified',
        '--deleted',
        '--others',
        '--exclude-standard',
        '--',
        ':(top,literal)issues',
      ],
      repo.root,
    );
    const records: string[] = [...new Set(changed.split('\0'))].filter(
      (path) => path !== '' && eligibleRecord(repo.root, worktree, path),
    );
    if (records.length > 0)
      await command(
        ['git', '--literal-pathspecs', 'add', '-A', '--pathspec-from-file=-', '--pathspec-file-nul'],
        repo.root,
        records.join('\0'),
      );
    const diffArgs: string[] = ['git', 'diff', '--cached', '--quiet'];
    const staged: Result = await run(diffArgs, repo.root);
    if (staged.code === 1) await command(['git', 'commit', '-m', 'prune closed records past the window'], repo.root);
    else if (staged.code !== 0) throw new CommandError(diffArgs, repo.root, staged);
    const rebaseArgs: string[] = ['git', 'rebase', '--autostash', incoming];
    const rebase: Result = await run(rebaseArgs, repo.root);
    if (rebase.code !== 0) throw new CommandError(rebaseArgs, repo.root, rebase);
    const unmerged: string = await command(['git', 'diff', '--name-only', '--diff-filter=U', '-z'], repo.root);
    if (unmerged !== '')
      throw new Error(
        JSON.stringify({
          error: 'Git autostash restoration conflicts; resolve before pushing',
          paths: unmerged.split('\0').slice(0, -1),
          command: rebaseArgs,
          cwd: repo.root,
          ...rebase,
        }),
      );
    return { tip: await command(['git', 'rev-parse', 'HEAD'], repo.root) };
  });
}

export async function pruneCommand(repoName: string, apply: boolean, paths: boolean): Promise<void> {
  const global: GlobalConfig = readGlobal();
  const registered: string | undefined = global.repos[repoName];
  if (registered === undefined) throw new Error(`No registered repo named ${repoName}`);
  const repo: Repo = readRepo(repoName, registered);
  const now: number = Date.now();
  const plan: Plan = await computePlan(repo, now);
  if (!apply) {
    for (const line of report(plan, paths, false)) console.log(line);
    return;
  }
  const blocked: string | null = await refusal(repo);
  if (blocked !== null) throw new Error(blocked);
  await adoptAllowlist(repo, plan);
  applyDeletions(repo, plan);
  await commitDeletions(repo);
  for (const line of report(plan, paths, true)) console.log(line);
}
