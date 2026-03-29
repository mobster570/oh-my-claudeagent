import { z } from 'zod';
import { resolve } from 'node:path';
import { getPlanProgress } from '@oh-my-claudeagent/shared/boulder';

export const planProgressSchema = z.object({
  planPath: z.string().describe('Relative or absolute path to plan markdown file'),
});

export async function planProgress(input: z.infer<typeof planProgressSchema>): Promise<string> {
  const absPath = resolve(process.cwd(), input.planPath);
  const progress = getPlanProgress(absPath);
  if (!progress) {
    return JSON.stringify(null);
  }
  return JSON.stringify(progress, null, 2);
}
