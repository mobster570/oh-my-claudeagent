import { z } from 'zod';

import { formatApplyResult, formatPrepareRenameResult } from '../../lib/lsp/formatters.js';
import { withLspClient } from '../../lib/lsp/wrapper.js';
import { applyWorkspaceEdit } from '../../lib/lsp/workspace-edit.js';
import type { PrepareRenameDefaultBehavior, PrepareRenameResult, WorkspaceEdit } from '../../lib/lsp/types.js';

export const lspPrepareRenameSchema = z.object({
  filePath: z.string(),
  line: z.number().int().min(1).describe('1-based'),
  character: z.number().int().min(0).describe('0-based'),
});

export async function lspPrepareRename(input: z.infer<typeof lspPrepareRenameSchema>): Promise<string> {
  try {
    const result = await withLspClient(input.filePath, async (client) => {
      return (await client.prepareRename(input.filePath, input.line, input.character)) as
        | PrepareRenameResult
        | PrepareRenameDefaultBehavior
        | null;
    });
    return formatPrepareRenameResult(result);
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}

export const lspRenameSchema = z.object({
  filePath: z.string(),
  line: z.number().int().min(1).describe('1-based'),
  character: z.number().int().min(0).describe('0-based'),
  newName: z.string().describe('New symbol name'),
});

export async function lspRename(input: z.infer<typeof lspRenameSchema>): Promise<string> {
  try {
    const edit = await withLspClient(input.filePath, async (client) => {
      return (await client.rename(input.filePath, input.line, input.character, input.newName)) as WorkspaceEdit | null;
    });
    return formatApplyResult(applyWorkspaceEdit(edit));
  } catch (e) {
    return `Error: ${e instanceof Error ? e.message : String(e)}`;
  }
}
