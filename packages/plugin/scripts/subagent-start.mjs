/**
 * SubagentStart hook — tracks active subagent info.
 */
import { readStdin } from './lib/stdin.mjs';
import { loadPluginConfig } from './lib/config.mjs';
import { writeSessionState } from './lib/boulder.mjs';

const hookData = await readStdin();
if (!hookData) {
  process.exit(0);
}

const cwd = hookData.cwd ?? process.cwd();
const sessionId = hookData.session_id;

// Load config
const config = await loadPluginConfig(cwd);

// Check if this hook is disabled
if (config.disabled_hooks?.includes('subagent-start')) {
  process.exit(0);
}

if (sessionId) {
  await writeSessionState(cwd, sessionId, {
    agent_type: hookData.agent_type ?? 'unknown',
    agent_id: hookData.agent_id ?? 'unknown',
    started_at: Date.now(),
  });
}

process.exit(0);
