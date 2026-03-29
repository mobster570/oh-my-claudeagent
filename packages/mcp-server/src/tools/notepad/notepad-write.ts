import { z } from 'zod';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, normalize, dirname, sep } from 'node:path';

export const notepadWriteSchema = z.object({
  planName: z.string().describe('Plan name (alphanumeric, hyphens, underscores only)'),
  filename: z.string().describe('File name within the notepad directory'),
  content: z.string().describe('Content to write to the file'),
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

export async function notepadWrite(input: z.infer<typeof notepadWriteSchema>): Promise<string> {
  let filePath: string;
  try {
    filePath = validateNotebookPath(process.cwd(), input.planName, input.filename);
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }

  try {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, input.content, 'utf-8');
    return 'ok';
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
