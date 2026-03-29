import { z } from 'zod';
import { readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PLANS_DIR } from '@oh-my-claudeagent/shared/boulder';

export const planListSchema = z.object({});

export async function planList(_input: z.infer<typeof planListSchema>): Promise<string> {
  const plansDir = resolve(process.cwd(), PLANS_DIR);
  if (!existsSync(plansDir)) {
    return JSON.stringify([]);
  }
  try {
    const files = readdirSync(plansDir).filter((f) => f.endsWith('.md'));
    return JSON.stringify(files);
  } catch {
    return JSON.stringify([]);
  }
}
