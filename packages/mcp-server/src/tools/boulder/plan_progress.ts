export const planProgressTool = {
  name: 'plan_progress',
  description: 'Count markdown checkboxes in a plan file',
  inputSchema: {
    type: 'object',
    properties: {
      planPath: { type: 'string' },
    },
    required: ['planPath'],
  },
};
