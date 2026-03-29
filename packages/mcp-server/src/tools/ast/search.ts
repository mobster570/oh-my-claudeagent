import { z } from 'zod';
import { runAstGrepSearch } from '../../lib/ast-grep/cli.js';

export const astGrepSearchSchema = z.object({
  pattern: z.string().describe('AST pattern with meta-variables ($VAR, $$$). Must be complete AST node.'),
  lang: z.string().describe('Target language'),
  paths: z.array(z.string()).optional().describe("Paths to search (default: ['.'])"),
  globs: z.array(z.string()).optional().describe('Include/exclude globs (prefix ! to exclude)'),
  context: z.number().optional().describe('Context lines around match'),
});

export async function astGrepSearch(input: z.infer<typeof astGrepSearchSchema>): Promise<string> {
  return runAstGrepSearch(input);
}
