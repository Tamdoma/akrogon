// The transcript records a harness writes when input reaches A: the operator submits or queues a prompt,
// or an hc message is typed into it. claude user/queued_command entries with a human origin and its
// queue-operation enqueue entries (written at arrival, while queued_command is written only when the
// queue is absorbed after the running call ends; observed 2026-12-12), codex
// task_started and user messages, pi user messages, agy user-input steps (type 14). Tool results,
// notifications and other record types never parse as input. Read by door-reset.ts and exchange.ts.
import { z } from 'zod';
import { type Kind } from '../../../src/transcript';

export const inputSchema: Record<Kind, z.ZodType> = {
  claude: z
    .object({
      type: z.string(),
      origin: z.object({ kind: z.string() }).optional(),
      attachment: z.object({ type: z.string(), origin: z.object({ kind: z.string() }).optional() }).optional(),
      operation: z.string().optional(),
    })
    .refine(
      (e) =>
        (e.type === 'user' && e.origin?.kind === 'human') ||
        (e.type === 'attachment' && e.attachment?.type === 'queued_command' && e.attachment.origin?.kind === 'human') ||
        (e.type === 'queue-operation' && e.operation === 'enqueue'),
    ),
  codex: z
    .object({ type: z.string(), payload: z.object({ type: z.string(), role: z.string().optional() }).optional() })
    .refine(
      (e) =>
        (e.type === 'event_msg' && e.payload?.type === 'task_started') ||
        (e.type === 'response_item' && e.payload?.type === 'message' && e.payload.role === 'user'),
    ),
  pi: z
    .object({ type: z.string(), message: z.object({ role: z.string() }).optional() })
    .refine((e) => e.type === 'message' && e.message?.role === 'user'),
  agy: z.object({ step_type: z.literal(14) }),
};
