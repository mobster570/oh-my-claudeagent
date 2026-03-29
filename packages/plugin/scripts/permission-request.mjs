/**
 * PermissionRequest hook — atlas path enforcement, read-only agent guard.
 */
import { readStdin } from './lib/stdin.mjs';
import { readSessionState } from './lib/boulder.mjs';
import { block } from './lib/output.mjs';
import { resolve } from 'node:path';

const hookData = await readStdin();
if (!hookData) {
  process.exit(0);
}

const cwd = hookData.cwd ?? process.cwd();
const toolName = hookData.tool_name ?? '';
const toolInput = hookData.tool_input ?? {};
const sessionId = hookData.session_id;

// Get active agent from session state
const sessionState = sessionId ? await readSessionState(cwd, sessionId) : null;
const agentType = sessionState?.agent_type ?? '';

// === Atlas path enforcement ===
// Atlas should only write to .sisyphus/ paths
if (agentType === 'atlas' && (toolName === 'Write' || toolName === 'Edit' || toolName === 'MultiEdit')) {
  const filePath = toolInput.file_path ?? toolInput.path ?? '';
  const sisyphusDir = resolve(cwd, '.sisyphus');
  const absolutePath = resolve(cwd, filePath);

  if (!absolutePath.startsWith(sisyphusDir)) {
    block(`Atlas is restricted to writing files in .sisyphus/. Attempted: ${filePath}`);
  }
}

// === Read-only agent guard ===
// Defense-in-depth: block writes from read-only agents
const READ_ONLY_AGENTS = ['oracle', 'librarian', 'explore', 'metis', 'momus'];
if (
  READ_ONLY_AGENTS.includes(agentType) &&
  (toolName === 'Write' || toolName === 'Edit' || toolName === 'MultiEdit')
) {
  block(`Agent ${agentType} is read-only and cannot write files.`);
}

process.exit(0);
