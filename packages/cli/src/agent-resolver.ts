import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadConfig } from '@oh-my-claudeagent/shared';

const __dirname = dirname(fileURLToPath(import.meta.url));

export async function resolveAgentPrompt(agentName: string): Promise<string> {
  const config = loadConfig(process.cwd());

  // Templates are in packages/plugin/agent-templates/ relative to the CLI package
  const templateDir = resolve(__dirname, '../../plugin/agent-templates');
  const templatePath = resolve(templateDir, `${agentName}.mjs`);

  try {
    const mod = await import(pathToFileURL(templatePath).href);
    if (typeof mod.default !== 'function') {
      throw new Error(`Template ${agentName}.mjs must export a default function`);
    }
    return mod.default(config);
  } catch (err) {
    throw new Error(`Failed to resolve agent "${agentName}": ${String(err)}`);
  }
}

export function getDefaultAgent(): string {
  const config = loadConfig(process.cwd());
  return config.default_agent ?? 'sisyphus';
}
