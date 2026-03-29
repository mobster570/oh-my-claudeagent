export const lspRenameTool = {
  name: 'lsp_rename',
  description: 'Rename symbol across entire workspace. APPLIES changes to all files.',
  inputSchema: {
    type: 'object',
    properties: {
      filePath: { type: 'string' },
      line: { type: 'number', description: '1-based' },
      character: { type: 'number', description: '0-based' },
      newName: { type: 'string' },
    },
    required: ['filePath', 'line', 'character', 'newName'],
  },
};
