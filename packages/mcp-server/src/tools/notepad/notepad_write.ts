export const notepadWriteTool = {
  name: 'notepad_write',
  description: 'Write file to .sisyphus/notepads/{planName}/{filename}',
  inputSchema: {
    type: 'object',
    properties: {
      planName: { type: 'string' },
      filename: { type: 'string' },
      content: { type: 'string' },
    },
    required: ['planName', 'filename', 'content'],
  },
};
