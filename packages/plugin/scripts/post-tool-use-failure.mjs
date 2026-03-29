/**
 * PostToolUseFailure hook — error recovery guidance.
 */
import { readStdin } from './lib/stdin.mjs';

const hookData = await readStdin();
if (!hookData) {
  process.exit(0);
}

const toolName = hookData.tool_name ?? '';
const error = hookData.error ?? '';

// === Edit error recovery ===
if (toolName === 'Edit' && error.includes('oldString not found')) {
  process.stdout.write(JSON.stringify({
    context: '## Edit Recovery\nThe edit failed because the oldString was not found in the file. Read the file first to see current content, then use exact text from the file.',
  }) + '\n');
}

// === JSON error recovery ===
if (error.toLowerCase().includes('json') || error.toLowerCase().includes('parse')) {
  process.stdout.write(JSON.stringify({
    context: '## JSON Error Recovery\nJSON parsing failed. Check for: missing quotes, trailing commas, unescaped characters, or invalid syntax.',
  }) + '\n');
}

process.exit(0);
