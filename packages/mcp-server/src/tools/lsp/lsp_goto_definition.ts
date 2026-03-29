export const lspGotoDefinitionTool = {
  name: 'lsp_goto_definition',
  description: 'Jump to symbol definition. Find WHERE something is defined.',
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
