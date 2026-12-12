import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function section(markdown: string, title: string): string[] {
  const body: string | undefined = markdown.split(/^## /m).find((part) => part.startsWith(title));
  return body === undefined
    ? []
    : body
        .split('\n')
        .slice(1)
        .filter((line) => /^\s*[-*]\s*\S/.test(line) && !/^\s*[-*]\s*(none|nothing)\b/i.test(line));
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
