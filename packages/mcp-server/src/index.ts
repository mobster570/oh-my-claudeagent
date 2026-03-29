import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { TOOLS } from './tools/index.js';
import { astGrepReplace } from './tools/ast/replace.js';
import { astGrepSearch } from './tools/ast/search.js';
import { boulderClear } from './tools/boulder/boulder-clear.js';
import { boulderRead } from './tools/boulder/boulder-read.js';
import { boulderWrite } from './tools/boulder/boulder-write.js';
import { planList } from './tools/boulder/plan-list.js';
import { planProgress } from './tools/boulder/plan-progress.js';
import { lspDiagnostics } from './tools/lsp/diagnostics.js';
import { lspFindReferences } from './tools/lsp/find-references.js';
import { lspGotoDefinition } from './tools/lsp/goto-definition.js';
import { lspPrepareRename, lspRename } from './tools/lsp/rename.js';
import { lspSymbols } from './tools/lsp/symbols.js';
import { notepadRead } from './tools/notepad/notepad-read.js';
import { notepadWrite } from './tools/notepad/notepad-write.js';

const TOOL_HANDLERS = {
  ast_grep_replace: astGrepReplace,
  ast_grep_search: astGrepSearch,
  boulder_clear: boulderClear,
  boulder_read: boulderRead,
  boulder_write: boulderWrite,
  lsp_diagnostics: lspDiagnostics,
  lsp_find_references: lspFindReferences,
  lsp_goto_definition: lspGotoDefinition,
  lsp_prepare_rename: lspPrepareRename,
  lsp_rename: lspRename,
  lsp_symbols: lspSymbols,
  notepad_read: notepadRead,
  notepad_write: notepadWrite,
  plan_list: planList,
  plan_progress: planProgress,
} as const;

const server = new Server(
  {
    name: 'oh-my-claudeagent',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const handler = TOOL_HANDLERS[name as keyof typeof TOOL_HANDLERS] as
    | ((input: Record<string, unknown>) => Promise<string>)
    | undefined;

  if (!handler) {
    return {
      content: [
        {
          type: 'text',
          text: `Tool ${name} is not yet implemented. This is a stub.`,
        },
      ],
      isError: true,
    };
  }

  try {
    const result = await handler(args ?? {});

    return {
      content: [
        {
          type: 'text',
          text: typeof result === 'string' ? result : JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  process.stderr.write(`MCP server error: ${String(error)}\n`);
  process.exit(1);
});
