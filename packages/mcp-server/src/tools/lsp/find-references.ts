import { z } from 'zod';

import { formatLocation } from '../../lib/lsp/formatters.js';
import { withLspClient } from '../../lib/lsp/wrapper.js';
import type { Location } from '../../lib/lsp/types.js';

const MAX_REFERENCES = 100;

export const lspFindReferencesSchema = z.object({
  filePath: z.string(),
  line: z.number().int().min(1).describe('1-based'),
  character: z.number().int().min(0).describe('0-based'),
  includeDeclaration: z.boolean().optional().describe('Include the declaration itself'),
});

export async function lspFindReferences(input: z.infer<typeof lspFindReferencesSchema>): Promise<string> {
  try {
    const result = await withLspClient(input.filePath, async (client) => {
      return (await client.references(
        input.filePath,
        input.line,
        input.character,
        input.includeDeclaration ?? true,
      )) as Location[] | null;
    });

    if (!result || result.length === 0) return 'No references found';

    const total = result.length;
    const truncated = total > MAX_REFERENCES;
    const limited = truncated ? result.slice(0, MAX_REFERENCES) : result;
    const lines = limited.map(formatLocation);
    if (truncated) {
      lines.unshift(`Found ${total} references (showing first ${MAX_REFERENCES}):`);
    }
    return lines.join('\n');
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
