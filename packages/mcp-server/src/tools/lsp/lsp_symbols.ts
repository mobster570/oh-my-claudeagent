export const lspSymbolsTool = {
  name: 'lsp_symbols',
  description: 'Get symbols from file (document) or search across workspace.',
  inputSchema: {
    type: 'object',
    properties: {
      filePath: { type: 'string' },
      scope: { type: 'string', enum: ['document', 'workspace'] },
      query: { type: 'string' },
      limit: { type: 'number' },
    },
    required: ['filePath', 'scope'],
  },
};
