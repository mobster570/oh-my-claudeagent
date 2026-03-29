import { z } from 'zod';
import { readBoulderState } from '@oh-my-claudeagent/shared/boulder';

export const boulderReadSchema = z.object({});

export async function boulderRead(_input: z.infer<typeof boulderReadSchema>): Promise<string> {
  const state = readBoulderState(process.cwd());
  if (!state) {
    return JSON.stringify(null);
  }
  return JSON.stringify(state, null, 2);
}
