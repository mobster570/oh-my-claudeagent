export const lspFindReferencesTool = {
  name: 'lsp_find_references',
  description: 'Find ALL usages/references of a symbol across the entire workspace.',
  inputSchema: {
    type: 'object',
    properties: {
      filePath: { type: 'string' },
      line: { type: 'number', description: '1-based' },
      character: { type: 'number', description: '0-based' },
      includeDeclaration: { type: 'boolean' },
    },
    required: ['filePath', 'line', 'character'],
  },
};
