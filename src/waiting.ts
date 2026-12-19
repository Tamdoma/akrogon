import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type ScannedLine = { text: string; fenced: boolean };
export type EndMarker = { kind: 'handed off' | 'closed' | 'held'; date: number | null };

// Every JS line terminator splits a record. A fence opens on three or more backticks or tildes
// after at most three spaces and closes on a line holding only a marker of the same character at
// least as long as the opener. Fence delimiter lines are fenced lines.
export function scannedLines(markdown: string): ScannedLine[] {
  let fence: string | null = null;
  return markdown.split(/\r\n|[\n\r\u2028\u2029]/).map((text: string): ScannedLine => {
    const marker: string | undefined = /^ {0,3}(`{3,}|~{3,})/.exec(text)?.[1];
    if (marker !== undefined) {
      if (fence === null) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length && text.trim() === marker) fence = null;
      return { text, fenced: true };
    }
    return { text, fenced: fence !== null };
  });
}

export function unfencedLines(markdown: string): string[] {
  return scannedLines(markdown)
    .filter((line: ScannedLine) => !line.fenced)
    .map((line: ScannedLine) => line.text);
}

function headingLevel(text: string): number | null {
  const match: RegExpExecArray | null = /^(#{1,6})(?:\s+.*|\s*)$/.exec(text);
  return match === null ? null : match[1].length;
}

function headingTitle(text: string): string {
  return /^##(?:\s+(.*)|\s*)$/.exec(text)?.[1]?.trim() ?? '';
}

function fieldLines(markdown: string, title: string): ScannedLine[] {
  const lines: ScannedLine[] = scannedLines(markdown);
  const start: number = lines.findIndex(
    (line: ScannedLine) => !line.fenced && headingLevel(line.text) === 2 && headingTitle(line.text) === title,
  );
  if (start === -1) return [];
  const rest: ScannedLine[] = lines.slice(start + 1);
  const end: number = rest.findIndex((line: ScannedLine) => {
    const level: number | null = headingLevel(line.text);
    return !line.fenced && (level === 1 || level === 2);
  });
  return end === -1 ? rest : rest.slice(0, end);
}

const bullet: RegExp = /^\s*[-*]\s*\S/;
const noBullet: RegExp = /^\s*[-*]\s*(none|nothing)\b/i;

export function section(markdown: string, title: string): string[] {
  return fieldLines(markdown, title)
    .filter((line: ScannedLine) => !line.fenced && bullet.test(line.text) && !noBullet.test(line.text))
    .map((line: ScannedLine) => line.text);
}

// One calendar-validity check for every YYYY-MM-DD capture; each caller keeps its own capture.
function calendarDate(year: number, month: number, day: number): number | null {
  const ms: number = Date.UTC(year, month - 1, day);
  const parsed: Date = new Date(ms);
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
    ? ms
    : null;
}

function datedProvenanceTitle(title: string): boolean {
  const match: RegExpExecArray | null =
    /^Provenance (\d{4})-(\d{2})-(\d{2})$/.exec(title) ??
    /^Provenance \(imported (\d{4})-(\d{2})-(\d{2})\)$/.exec(title);
  return match !== null && calendarDate(Number(match[1]), Number(match[2]), Number(match[3])) !== null;
}

const githubLine: RegExp = /^- GitHub: (\S+)/;

// The first exact `## Provenance` field as `section()` reads it, plus every dated Provenance field
// anywhere in the file, whose `- GitHub:` identities each hold an unfenced `## Source: <identity>`
// heading in the same intake. A dated field ends at the next unfenced level-1 or level-2 heading.
export function provenanceLines(markdown: string): string[] {
  const lines: ScannedLine[] = scannedLines(markdown);
  const sources: Set<string> = new Set(
    lines.flatMap((line: ScannedLine): string[] => {
      if (line.fenced || headingLevel(line.text) !== 2) return [];
      const title: string = headingTitle(line.text);
      return title.startsWith('Source: ') ? [title.slice('Source: '.length)] : [];
    }),
  );
  const dated: string[] = [];
  for (const [index, line] of lines.entries()) {
    if (line.fenced || headingLevel(line.text) !== 2 || !datedProvenanceTitle(headingTitle(line.text))) continue;
    const rest: ScannedLine[] = lines.slice(index + 1);
    const end: number = rest.findIndex((entry: ScannedLine) => {
      const level: number | null = headingLevel(entry.text);
      return !entry.fenced && (level === 1 || level === 2);
    });
    const body: ScannedLine[] = end === -1 ? rest : rest.slice(0, end);
    for (const entry of body.filter(
      (entry: ScannedLine) => !entry.fenced && bullet.test(entry.text) && !noBullet.test(entry.text),
    )) {
      const source: string | undefined = githubLine.exec(entry.text)?.[1];
      if (source === undefined || sources.has(source)) dated.push(entry.text);
    }
  }
  return [...section(markdown, 'Provenance'), ...dated];
}

export function hasWaitingSteps(markdown: string): boolean {
  return section(markdown, 'Waiting steps').length > 0;
}

// Charts holding a waiting step in either layout, root first then slugs sorted.
export function waitingCharts(root: string): string[] {
  const store: string = resolve(root, 'issues/chart');
  if (!existsSync(store)) return [];
  const names: string[] = [];
  const rootChart: string = resolve(store, 'CHART.md');
  if (existsSync(rootChart) && hasWaitingSteps(readFileSync(rootChart, 'utf8'))) names.push('chart');
  for (const entry of readdirSync(store, { withFileTypes: true }).filter((entry) => entry.isDirectory()))
    if (existsSync(resolve(store, entry.name, 'CHART.md'))) {
      const chart: string = resolve(store, entry.name, 'CHART.md');
      if (hasWaitingSteps(readFileSync(chart, 'utf8'))) names.push(entry.name);
    }
  return names.sort((a, b) => (a === 'chart' ? -1 : b === 'chart' ? 1 : a.localeCompare(b)));
}

const endMarker: RegExp = /^(Handed off|Closed|Held)(?=$|[^\w])/;
const endDate: RegExp = /^(?:Handed off|Closed|Held)[ \t]+(\d{4})-(\d{2})-(\d{2})(?=$|[ \t]|:)/;

export function lastEndMarker(markdown: string): EndMarker | null {
  let last: EndMarker | null = null;
  for (const line of scannedLines(markdown)) {
    if (line.fenced) continue;
    const marker: RegExpExecArray | null = endMarker.exec(line.text);
    if (marker === null) continue;
    const kind: EndMarker['kind'] =
      marker[1] === 'Handed off' ? 'handed off' : marker[1] === 'Closed' ? 'closed' : 'held';
    let date: number | null = null;
    const found: RegExpExecArray | null = endDate.exec(line.text);
    if (found !== null) date = calendarDate(Number(found[1]), Number(found[2]), Number(found[3]));
    last = { kind, date };
  }
  return last;
}

export function isSeedDecisionHeading(line: string): boolean {
  return /^## Operator decision \([^(),]+, \d{4}-\d{2}-\d{2}\)/.test(line);
}

function takenTitle(title: string): boolean {
  if (title === 'Taken') return true;
  const parenthesised: RegExpExecArray | null = /^Taken \((\d{4})-(\d{2})-(\d{2})\)$/.exec(title);
  if (parenthesised !== null)
    return calendarDate(Number(parenthesised[1]), Number(parenthesised[2]), Number(parenthesised[3])) !== null;
  const dated: RegExpExecArray | null =
    /^Taken, (?:round \d+(?: and \d+)?, )?(\d{4})-(\d{2})-(\d{2})(?: \(operator, verbatim\))?$/.exec(title);
  return dated !== null && calendarDate(Number(dated[1]), Number(dated[2]), Number(dated[3])) !== null;
}

const pendingOnly: RegExp = /^(?:[-*]\s+)?pending$/i;

// A fork is taken when any `## Taken` section (plain, or a dated whole-title form with a
// calendar-valid date) holds a non-blank line that is not a heading and is not a lone
// `pending` placeholder. A section runs to the next unfenced level-1 or level-2 heading,
// except a full-form seed heading, which stays inside it. Fenced lines are content.
export function forkTaken(markdown: string): boolean {
  let taken: boolean = false;
  for (const line of scannedLines(markdown)) {
    if (!line.fenced) {
      if (taken && isSeedDecisionHeading(line.text)) continue;
      const level: number | null = headingLevel(line.text);
      if (level !== null) {
        if (level === 2) taken = takenTitle(headingTitle(line.text));
        else if (level === 1) taken = false;
        continue;
      }
    }
    if (taken && line.text.trim() !== '' && (line.fenced || !pendingOnly.test(line.text.trim()))) return true;
  }
  return false;
}

// Prune protection: a live Waiting or Pending bullet, or a `pending` or `late` status as the last
// whole-word status on a non-blank unfenced line of the signposts `## Needs` field.
export function hasPruneProtection(chartMarkdown: string, signpostsMarkdown: string | null): boolean {
  if (section(chartMarkdown, 'Waiting steps').length > 0) return true;
  if (section(chartMarkdown, 'Pending steps').length > 0) return true;
  if (signpostsMarkdown === null) return false;
  return fieldLines(signpostsMarkdown, 'Needs').some((line: ScannedLine): boolean => {
    if (line.fenced || line.text.trim() === '') return false;
    const last: string | undefined = [...line.text.matchAll(/\b(pending|late|supplied)\b/gi)].at(-1)?.[1];
    return last !== undefined && (last.toLowerCase() === 'pending' || last.toLowerCase() === 'late');
  });
}
