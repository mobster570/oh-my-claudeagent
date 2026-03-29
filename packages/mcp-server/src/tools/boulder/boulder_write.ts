export const boulderWriteTool = {
  name: 'boulder_write',
  description: 'Write boulder state to .sisyphus/boulder.json (atomic)',
  inputSchema: {
    type: 'object',
    properties: {
      state: { type: 'object' },
    },
    required: ['state'],
  },
};
