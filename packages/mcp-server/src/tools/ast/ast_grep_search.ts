export const astGrepSearchTool = {
  name: 'ast_grep_search',
  description: 'Search code patterns across filesystem using AST-aware matching.',
  inputSchema: {
    type: 'object',
    properties: {
      pattern: { type: 'string' },
      lang: { type: 'string' },
      paths: { type: 'array', items: { type: 'string' } },
      globs: { type: 'array', items: { type: 'string' } },
      context: { type: 'number' },
    },
    required: ['pattern', 'lang'],
  },
};
