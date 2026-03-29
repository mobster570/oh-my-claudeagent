export const notepadReadTool = {
  name: 'notepad_read',
  description: 'Read file from .sisyphus/notepads/{planName}/{filename}',
  inputSchema: {
    type: 'object',
    properties: {
      planName: { type: 'string' },
      filename: { type: 'string' },
    },
    required: ['planName', 'filename'],
  },
};
