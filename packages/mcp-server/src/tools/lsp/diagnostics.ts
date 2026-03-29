import { resolve } from 'node:path';

import { z } from 'zod';

import { filterDiagnosticsBySeverity, formatDiagnostic } from '../../lib/lsp/formatters.js';
import { isDirectoryPath, withLspClient } from '../../lib/lsp/wrapper.js';

const MAX_DIAGNOSTICS = 100;

export const lspDiagnosticsSchema = z.object({
  filePath: z.string(),
  severity: z
    .enum(['error', 'warning', 'information', 'hint', 'all'])
    .optional()
    .describe('Filter by severity level'),
  extension: z
    .string()
    .optional()
    .describe("Required if filePath is a directory. E.g., '.ts', '.py', '.go'"),
});

export async function lspDiagnostics(input: z.infer<typeof lspDiagnosticsSchema>): Promise<string> {
  try {
    const absPath = resolve(input.filePath);

    if (isDirectoryPath(absPath)) {
      if (!input.extension) {
        throw new Error(
          `Directory path requires 'extension' parameter.\n\nExample: lsp_diagnostics(filePath="src", extension=".ts")\n\nSupported extensions: .ts, .tsx, .js, .py, .go, etc.`,
        );
      }
      throw new Error(
        `Directory diagnostics not yet supported via MCP. Run diagnostics per file using the specific file path.`,
      );
    }

    const result = await withLspClient(input.filePath, async (client) => {
      return await client.diagnostics(input.filePath);
    });

    let diagnostics = filterDiagnosticsBySeverity(result.items, input.severity);

    if (diagnostics.length === 0) return 'No diagnostics found';

    const total = diagnostics.length;
    const truncated = total > MAX_DIAGNOSTICS;
    const limited = truncated ? diagnostics.slice(0, MAX_DIAGNOSTICS) : diagnostics;
    const lines = limited.map(formatDiagnostic);
    if (truncated) lines.unshift(`Found ${total} diagnostics (showing first ${MAX_DIAGNOSTICS}):`);
    return lines.join('\n');
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
