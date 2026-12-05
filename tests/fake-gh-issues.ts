#!/usr/bin/env bun
// A `gh` stand-in for rescue-seed filing: a concurrency-safe issue store in one JSON file,
// mutated under its own flock. `gh api repos/<dest>/issues?state=open&per_page=100` lists the
// store's OPEN issues in slurped-page form, `gh issue create` appends one record reading its
// body from stdin, and every call appends one line to `<store>.calls`. Store `config` fields
// steer failure shapes: listCode/createCode fail those verbs, delayMs slows the create so a
// second filer provably waits on the seeds lock, and hang never answers at all. A call that
// matches nothing exits 2.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { z } from 'zod';

const issueSchema = z.object({
  number: z.number().int(),
  title: z.string(),
  body: z.string(),
  html_url: z.string(),
  state: z.enum(['OPEN', 'CLOSED']),
});
const storeSchema = z.object({
  issues: z.array(issueSchema),
  next: z.number().int(),
  config: z.object({
    listCode: z.number().int().default(0),
    createCode: z.number().int().default(0),
    delayMs: z.number().default(0),
    hang: z.boolean().default(false),
  }),
});
type Store = z.infer<typeof storeSchema>;

const path: string = z.string().parse(process.env.FAKE_GH_ISSUES);
const args: string[] = process.argv.slice(2);

const stdinBody: string = args.includes('--body-file') ? await new Response(Bun.stdin.stream()).text() : '';
const call: { args: string[]; title?: string; body?: string } = { args };
const titleIndex: number = args.indexOf('--title');
if (titleIndex !== -1) {
  call.title = args[titleIndex + 1];
  call.body = stdinBody;
}
appendFileSync(`${path}.calls`, JSON.stringify(call) + '\n');

const initial: Store = storeSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
if (initial.config.hang) for (;;) await Bun.sleep(1000);

async function mutate<T>(fn: (store: Store) => Promise<T> | T): Promise<T> {
  const held: Bun.Subprocess<'pipe', 'pipe', 'ignore'> = Bun.spawn(
    ['flock', '-x', `${path}.lock`, 'sh', '-c', 'printf locked; cat >/dev/null'],
    {
      stdin: 'pipe',
      stdout: 'pipe',
      stderr: 'ignore',
    },
  );
  const reader: ReadableStreamDefaultReader<Uint8Array> = held.stdout.getReader();
  await reader.read();
  reader.releaseLock();
  try {
    const store: Store = storeSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
    const result: T = await fn(store);
    writeFileSync(path, JSON.stringify(store));
    return result;
  } finally {
    held.stdin.end();
    await held.exited;
  }
}

if (args[0] === 'api') {
  const result: { code: number; out: string } = await mutate((store: Store): { code: number; out: string } => {
    if (store.config.listCode !== 0) return { code: store.config.listCode, out: '' };
    const open = store.issues
      .filter((issue) => issue.state === 'OPEN')
      .map((issue) => ({
        number: issue.number,
        title: issue.title,
        body: issue.body,
        html_url: issue.html_url,
      }));
    return { code: 0, out: JSON.stringify([open]) };
  });
  process.stdout.write(result.out);
  process.exit(result.code);
}

if (args[0] === 'issue' && args[1] === 'create') {
  const result: { code: number; url: string } = await mutate(
    async (store: Store): Promise<{ code: number; url: string }> => {
      if (store.config.delayMs > 0) await Bun.sleep(store.config.delayMs);
      if (store.config.createCode !== 0) return { code: store.config.createCode, url: '' };
      const number: number = store.next;
      store.next += 1;
      const repo: string = args[args.indexOf('-R') + 1];
      const issue: z.infer<typeof issueSchema> = {
        number,
        title: args[titleIndex + 1],
        body: stdinBody,
        html_url: `https://github.com/${repo}/issues/${number}`,
        state: 'OPEN',
      };
      store.issues.push(issue);
      return { code: 0, url: issue.html_url };
    },
  );
  if (result.code === 0) process.stdout.write(result.url + '\n');
  process.exit(result.code);
}

process.exit(2);
