import { z } from 'zod';

import { formatDocumentSymbol, formatSymbolInfo } from '../../lib/lsp/formatters.js';
import { withLspClient } from '../../lib/lsp/wrapper.js';
import type { DocumentSymbol, SymbolInfo } from '../../lib/lsp/types.js';

const MAX_SYMBOLS = 50;

export const lspSymbolsSchema = z.object({
  filePath: z.string().describe('File path for LSP context'),
  scope: z
    .enum(['document', 'workspace'])
    .default('document')
    .describe("'document' for file symbols, 'workspace' for project-wide search"),
  query: z.string().optional().describe('Symbol name to search (required for workspace scope)'),
  limit: z.number().optional().describe('Max results (default 50)'),
});

export async function lspSymbols(input: z.infer<typeof lspSymbolsSchema>): Promise<string> {
  try {
    const scope = input.scope ?? 'document';

    if (scope === 'workspace') {
      if (!input.query) return "Error: 'query' is required for workspace scope";

      const result = await withLspClient(input.filePath, async (client) => {
        return (await client.workspaceSymbols(input.query!)) as SymbolInfo[] | null;
      });

      if (!result || result.length === 0) return 'No symbols found';

      const total = result.length;
      const limit = Math.min(input.limit ?? MAX_SYMBOLS, MAX_SYMBOLS);
      const truncated = total > limit;
      const limited = result.slice(0, limit);
      const lines = limited.map(formatSymbolInfo);
      if (truncated) lines.unshift(`Found ${total} symbols (showing first ${limit}):`);
      return lines.join('\n');
    }

    const result = await withLspClient(input.filePath, async (client) => {
      return (await client.documentSymbols(input.filePath)) as DocumentSymbol[] | SymbolInfo[] | null;
    });

    if (!result || result.length === 0) return 'No symbols found';

    const total = result.length;
    const limit = Math.min(input.limit ?? MAX_SYMBOLS, MAX_SYMBOLS);
    const truncated = total > limit;
    const limited = truncated ? result.slice(0, limit) : result;
    const lines: string[] = [];
    if (truncated) lines.push(`Found ${total} symbols (showing first ${limit}):`);

    if ('range' in limited[0]) {
      lines.push(...(limited as DocumentSymbol[]).map((s) => formatDocumentSymbol(s)));
    } else {
      lines.push(...(limited as SymbolInfo[]).map(formatSymbolInfo));
    }
    return lines.join('\n');
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
