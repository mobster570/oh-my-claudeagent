export const astGrepReplaceTool = {
  name: 'ast_grep_replace',
  description: 'Replace code patterns across filesystem with AST-aware rewriting.',
  inputSchema: {
    type: 'object',
    properties: {
      pattern: { type: 'string' },
      rewrite: { type: 'string' },
      lang: { type: 'string' },
      paths: { type: 'array', items: { type: 'string' } },
      globs: { type: 'array', items: { type: 'string' } },
      dryRun: { type: 'boolean' },
    },
    required: ['pattern', 'rewrite', 'lang'],
  },
};
