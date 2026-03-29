import { z } from 'zod';
import { runAstGrepReplace } from '../../lib/ast-grep/cli.js';

export const astGrepReplaceSchema = z.object({
  pattern: z.string().describe('AST pattern to match'),
  rewrite: z.string().describe('Replacement pattern (can use $VAR from pattern)'),
  lang: z.string().describe('Target language'),
  paths: z.array(z.string()).optional().describe('Paths to search'),
  globs: z.array(z.string()).optional().describe('Include/exclude globs'),
  dryRun: z.boolean().optional().default(true).describe('Preview changes without applying (default: true)'),
});

export async function astGrepReplace(input: z.infer<typeof astGrepReplaceSchema>): Promise<string> {
  return runAstGrepReplace(input);
}
