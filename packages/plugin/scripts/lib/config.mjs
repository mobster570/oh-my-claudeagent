/**
 * Config loader for hook scripts.
 * Imports from bundled shared lib (self-contained plugin).
 *
 * Path: scripts/lib/config.mjs -> ../../lib/shared/config/index.js
 * (from scripts/lib/, ../../ goes to plugin root, then lib/shared/...)
 */

import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pluginRoot = resolve(__dirname, '../..');

// Dynamic import of bundled shared config
let _config = null;

async function getSharedConfig() {
  if (_config) return _config;
  try {
    const sharedConfigPath = resolve(pluginRoot, 'lib/shared/config/index.js');
    const mod = await import(pathToFileURL(sharedConfigPath).href);
    _config = mod;
    return mod;
  } catch (err) {
    process.stderr.write(`[oh-my-claudeagent] Failed to load shared config: ${err.message}\n`);
    return null;
  }
}

/**
 * Load plugin config from user + project JSONC files.
 * Returns merged config or defaults on error.
 */
export async function loadPluginConfig(cwd = process.cwd()) {
  const mod = await getSharedConfig();
  if (!mod) {
    return { disabled_hooks: [], disabled_agents: [], default_agent: 'sisyphus' };
  }
  try {
    return mod.loadConfig(cwd);
  } catch {
    return mod.getDefaultConfig ? mod.getDefaultConfig() : { disabled_hooks: [], disabled_agents: [], default_agent: 'sisyphus' };
  }
}

/**
 * Check if a specific hook is disabled in config.
 */
export async function isHookDisabled(hookName, cwd = process.cwd()) {
  const config = await loadPluginConfig(cwd);
  return config.disabled_hooks?.includes(hookName) ?? false;
}

/**
 * Get agent-specific config override.
 */
export async function getAgentConfig(agentName, cwd = process.cwd()) {
  const config = await loadPluginConfig(cwd);
  return config.agents?.[agentName] ?? {};
}
