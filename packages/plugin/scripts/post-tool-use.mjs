/**
 * PostToolUse hook — comment checker, agent usage reminder.
 *
 * NEVER blocks (PostToolUse hooks cannot block).
 */
import { readStdin } from './lib/stdin.mjs';
import { loadPluginConfig } from './lib/config.mjs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { extname } from 'node:path';

const execFileAsync = promisify(execFile);

const hookData = await readStdin();
if (!hookData) {
  process.exit(0);
}

const cwd = hookData.cwd ?? process.cwd();
const toolName = hookData.tool_name ?? '';
const toolInput = hookData.tool_input ?? {};

// === Comment checker ===
// Only for Write/Edit on code files (not .md/.json/.yaml)
if (toolName === 'Write' || toolName === 'Edit' || toolName === 'MultiEdit') {
  const filePath = toolInput.file_path ?? toolInput.path ?? '';
  const ext = extname(filePath).toLowerCase();
  const CODE_EXTENSIONS = ['.ts', '.js', '.mjs', '.cjs', '.tsx', '.jsx', '.py', '.go', '.rs', '.java', '.cs', '.cpp', '.c'];

  if (CODE_EXTENSIONS.includes(ext) && filePath) {
    // Load config to check if comment checker is enabled
    const config = await loadPluginConfig(cwd);
    const enabled = config?.comment_checker?.enabled ?? true;

    if (enabled) {
      try {
        // Try to invoke @code-yeongyu/comment-checker binary
        const { stdout, stderr } = await execFileAsync('comment-checker', [filePath], {
          timeout: 10000,
          cwd,
        });

        if (stdout || stderr) {
          process.stdout.write(JSON.stringify({
            context: `## Comment Checker\n${stdout || stderr}`,
          }) + '\n');
        }
      } catch (err) {
        // Graceful degradation: if binary not found, skip silently
        if (err.code !== 'ENOENT' && !err.message?.includes('not found') && !err.message?.includes('ENOENT')) {
          process.stderr.write(`[oh-my-claudeagent] comment-checker warning: ${err.message}\n`);
        }
        // If ENOENT (binary not found), skip silently
      }
    }
  }
}

// === Agent usage reminder ===
// If writing large files, remind about delegation
if (toolName === 'Write' || toolName === 'Edit') {
  const content = toolInput.content ?? toolInput.new_string ?? '';
  const lineCount = content.split('\n').length;

  if (lineCount > 200) {
    process.stdout.write(JSON.stringify({
      context: '## Delegation Reminder\nThis is a large file change (>200 lines). Consider delegating to specialist agents for complex implementations.',
    }) + '\n');
  }
}

process.exit(0);
