export const lspDiagnosticsTool = {
  name: 'lsp_diagnostics',
  description: 'Get errors, warnings, hints from language server BEFORE running build.',
  inputSchema: {
    type: 'object',
    properties: {
      filePath: { type: 'string' },
      severity: { type: 'string', enum: ['error', 'warning', 'information', 'hint', 'all'] },
      extension: { type: 'string' },
    },
    required: ['filePath'],
  },
};
