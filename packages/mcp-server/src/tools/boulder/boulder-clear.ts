import { z } from 'zod';
import { clearBoulderState } from '@oh-my-claudeagent/shared/boulder';

export const boulderClearSchema = z.object({});

export async function boulderClear(_input: z.infer<typeof boulderClearSchema>): Promise<string> {
  clearBoulderState(process.cwd());
  return 'ok';
}
