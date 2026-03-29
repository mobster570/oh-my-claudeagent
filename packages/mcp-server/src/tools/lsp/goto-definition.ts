import { z } from 'zod';

import { formatLocation } from '../../lib/lsp/formatters.js';
import { withLspClient } from '../../lib/lsp/wrapper.js';
import type { Location, LocationLink } from '../../lib/lsp/types.js';

export const lspGotoDefinitionSchema = z.object({
  filePath: z.string(),
  line: z.number().int().min(1).describe('1-based'),
  character: z.number().int().min(0).describe('0-based'),
});

export async function lspGotoDefinition(input: z.infer<typeof lspGotoDefinitionSchema>): Promise<string> {
  try {
    const result = await withLspClient(input.filePath, async (client) => {
      return (await client.definition(input.filePath, input.line, input.character)) as
        | Location
        | Location[]
        | LocationLink[]
        | null;
    });

    if (!result) return 'No definition found';

    const locations = Array.isArray(result) ? result : [result];
    if (locations.length === 0) return 'No definition found';

    return locations.map(formatLocation).join('\n');
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
