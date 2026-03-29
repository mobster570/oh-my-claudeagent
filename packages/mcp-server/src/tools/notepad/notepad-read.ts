import { z } from 'zod';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, normalize, sep } from 'node:path';

export const notepadReadSchema = z.object({
  planName: z.string().describe('Plan name (alphanumeric, hyphens, underscores only)'),
  filename: z.string().describe('File name within the notepad directory'),
});

function validateNotebookPath(cwd: string, planName: string, filename: string): string {
  const safePlanName = planName.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeFilename = filename.replace(/[^a-zA-Z0-9_.-]/g, '');

  const sisyphusDir = normalize(resolve(cwd, '.sisyphus'));
  const notebookDir = resolve(cwd, '.sisyphus', 'notepads', safePlanName);
  const filePath = normalize(resolve(notebookDir, safeFilename));

  if (!filePath.startsWith(sisyphusDir + sep) && filePath !== sisyphusDir) {
    throw new Error(`Path traversal detected: ${filePath} is outside .sisyphus/`);
  }

  return filePath;
}

export async function notepadRead(input: z.infer<typeof notepadReadSchema>): Promise<string> {
  let filePath: string;
  try {
    filePath = validateNotebookPath(process.cwd(), input.planName, input.filename);
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }

  if (!existsSync(filePath)) {
    return JSON.stringify(null);
  }

  try {
    return readFileSync(filePath, 'utf-8');
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
