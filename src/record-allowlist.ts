// The one definition of which files under issues/ Git tracks. akrogon init
// writes these lines as one marked block into a repo's .gitignore, akrogon's
// own .gitignore carries the same block, and prune-records adopts the block in
// already registered repos — all from this export, never a hand copy.
//
// Git prunes traversal into a directory whose own path is ignored, so the depth
// chain hides each depth and re-includes only directories, never with a blanket
// !/issues/**/ re-include: a nested repository inside implementation subtrees
// stays hidden, and lifecycle file names are re-included by name at any depth.
// The implementation-folder re-includes are scoped to the exact depths of grp,
// epic and direct-owner leaf implementation folders, and the trailing re-hide
// drops the one noise shape those re-includes expose: an implementation folder
// nested inside a grp leaf's implementation folder at depth five. Noise deeper
// inside epic or direct implementation folders is never re-included, so no
// re-hide is needed there, and the re-hide must stop at depth five because a
// leaf may itself be named implementation.
export const ALLOWLIST_BEGIN: string = '# >>> akrogon-issues >>>';
export const ALLOWLIST_END: string = '# <<< akrogon-issues <<<';

export const ALLOWLIST_PATTERNS: readonly string[] = [
  '/issues/*',
  '!/issues/open/',
  '!/issues/closed/',
  '!/issues/parked/',
  '!/issues/chart/',
  '/issues/*/*',
  '!/issues/*/*/',
  '/issues/*/*/*',
  '!/issues/*/*/*/',
  '/issues/*/*/*/*',
  '!/issues/*/*/*/*/',
  '/issues/*/*/*/*/*',
  '!/issues/chart/*/direct/*/*/',
  '/issues/*/*/*/*/*/*',
  '/issues/chart/*/direct/*/*/*/*',
  '!/issues/config.yaml',
  '!/issues/log.jsonl',
  '!/issues/**/ISSUE.md',
  '!/issues/**/EPIC.md',
  '!/issues/**/brief.md',
  '!/issues/**/design.md',
  '!/issues/**/readiness.yaml',
  '!/issues/**/state.yaml',
  '!/issues/**/report.md',
  '!/issues/*/*/*/implementation/',
  '!/issues/*/*/*/*/implementation/',
  '!/issues/chart/*/direct/*/*/implementation/',
  '/issues/*/*/*/implementation/implementation/',
  '!/issues/chart/*/CHART.md',
  '!/issues/chart/*/INTAKE.md',
  '!/issues/chart/*/seats.yaml',
  '!/issues/chart/*/USAGE.md',
  '!/issues/chart/*/forks/*.md',
  '!/issues/chart/sources/**',
  '/issues/worktrees/',
  '/issues/seeds/',
];

const RETIRED_LINES: readonly string[] = [
  'issues/open/**/*.log',
  'issues/parked/**/*.log',
  'issues/chart/*/direct/**/*.log',
];

const MARKER: RegExp = /^# (>>>|<<<) (.+?) (>>>|<<<)$/;

function marker(line: string): { kind: '>>>' | '<<<'; name: string } | null {
  const match: RegExpMatchArray | null = line.match(MARKER);
  if (match === null || match[1] !== match[3]) return null;
  return { kind: match[1] as '>>>' | '<<<', name: match[2] };
}

export function allowlistBlock(): string {
  return [ALLOWLIST_BEGIN, ...ALLOWLIST_PATTERNS, ALLOWLIST_END].join('\n') + '\n';
}

// Replaces this repo's ignore content: own blocks drop whole (markers and
// everything between them), the retired per-folder *.log lines drop, and the
// fresh block appends at the end. Lines inside another tool's marked region
// copy verbatim, so a foreign block holding even a retired line is untouched.
export function applyAllowlist(prior: string): string {
  const kept: string[] = [];
  let inside: 'own' | { foreign: string } | null = null;
  for (const line of prior.split('\n')) {
    const own: boolean = line === ALLOWLIST_BEGIN || line === ALLOWLIST_END;
    if (inside === 'own') {
      if (line === ALLOWLIST_END) inside = null;
      continue;
    }
    if (inside !== null) {
      kept.push(line);
      const end = marker(line);
      if (end !== null && end.kind === '<<<' && end.name === inside.foreign) inside = null;
      continue;
    }
    if (own) {
      if (line === ALLOWLIST_BEGIN) inside = 'own';
      continue;
    }
    if (RETIRED_LINES.includes(line)) continue;
    kept.push(line);
    const begin = marker(line);
    if (begin !== null && begin.kind === '>>>') inside = { foreign: begin.name };
  }
  while (kept.length > 0 && kept[kept.length - 1] === '') kept.pop();
  return (kept.length > 0 ? kept.join('\n') + '\n' : '') + allowlistBlock();
}
