import { astGrepReplaceTool } from './ast/ast_grep_replace.js';
import { astGrepSearchTool } from './ast/ast_grep_search.js';
import { boulderClearTool } from './boulder/boulder_clear.js';
import { boulderReadTool } from './boulder/boulder_read.js';
import { boulderWriteTool } from './boulder/boulder_write.js';
import { lspDiagnosticsTool } from './lsp/lsp_diagnostics.js';
import { lspFindReferencesTool } from './lsp/lsp_find_references.js';
import { lspGotoDefinitionTool } from './lsp/lsp_goto_definition.js';
import { lspPrepareRenameTool } from './lsp/lsp_prepare_rename.js';
import { lspRenameTool } from './lsp/lsp_rename.js';
import { lspSymbolsTool } from './lsp/lsp_symbols.js';
import { notepadReadTool } from './notepad/notepad_read.js';
import { notepadWriteTool } from './notepad/notepad_write.js';
import { planListTool } from './boulder/plan_list.js';
import { planProgressTool } from './boulder/plan_progress.js';

export const TOOLS = [
  lspGotoDefinitionTool,
  lspFindReferencesTool,
  lspSymbolsTool,
  lspDiagnosticsTool,
  lspPrepareRenameTool,
  lspRenameTool,
  astGrepSearchTool,
  astGrepReplaceTool,
  boulderReadTool,
  boulderWriteTool,
  boulderClearTool,
  planProgressTool,
  planListTool,
  notepadReadTool,
  notepadWriteTool,
];
