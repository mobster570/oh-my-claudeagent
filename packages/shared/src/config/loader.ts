import { resolve } from 'node:path';
import { homedir } from 'node:os';
import { readJsoncFile } from '../jsonc-parser.js';
import { mergeConfigs } from './merger.js';
import { validateConfig, getDefaultConfig, type OhMyClaudeAgentConfig } from './schema.js';

const USER_CONFIG_PATH = resolve(homedir(), '.config', 'claude', 'oh-my-claudeagent.jsonc');
const PROJECT_CONFIG_FILENAME = 'oh-my-claudeagent.jsonc';

export function loadConfig(cwd: string = process.cwd()): OhMyClaudeAgentConfig {
  const projectConfigPath = resolve(cwd, '.claude', PROJECT_CONFIG_FILENAME);

  const userRaw = readJsoncFile(USER_CONFIG_PATH) ?? {};
  const projectRaw = readJsoncFile(projectConfigPath) ?? {};

  const merged = mergeConfigs(
    userRaw as Partial<OhMyClaudeAgentConfig>,
    projectRaw as Partial<OhMyClaudeAgentConfig>
  );

  const result = validateConfig(merged);
  if (result.success) {
    return result.data;
  }

  return getDefaultConfig();
}
