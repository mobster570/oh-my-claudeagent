export const lspPrepareRenameTool = {
  name: 'lsp_prepare_rename',
  description: 'Check if rename is valid. Use BEFORE lsp_rename.',
  inputSchema: {
    type: 'object',
    properties: {
      filePath: { type: 'string' },
      line: { type: 'number', description: '1-based' },
      character: { type: 'number', description: '0-based' },
    },
    required: ['filePath', 'line', 'character'],
  },
};
