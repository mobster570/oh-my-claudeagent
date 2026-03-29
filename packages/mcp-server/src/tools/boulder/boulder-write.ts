import { z } from 'zod';
import { writeBoulderState } from '@oh-my-claudeagent/shared/boulder';
import type { BoulderState } from '@oh-my-claudeagent/shared/boulder';

export const boulderWriteSchema = z.object({
  state: z.object({
    active_plan: z.string(),
    plan_name: z.string(),
    started_at: z.string(),
    session_ids: z.array(z.string()),
    worktree_path: z.string().optional(),
  }),
});

export async function boulderWrite(input: z.infer<typeof boulderWriteSchema>): Promise<string> {
  writeBoulderState(process.cwd(), input.state as BoulderState);
  return 'ok';
}
