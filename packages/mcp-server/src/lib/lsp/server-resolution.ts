import { extname } from 'node:path';
import { spawnSync } from 'node:child_process';

import { BUILTIN_SERVERS, LSP_INSTALL_HINTS } from './server-definitions.js';
import { getLanguageId } from './language-mappings.js';
import type { ResolvedServer, ServerLookupResult } from './types.js';

function isCommandInstalled(command: string[]): boolean {
  const [binary] = command;
  if (!binary) return false;
  const result = spawnSync(binary, ['--version'], {
    stdio: 'ignore',
    shell: process.platform === 'win32',
    timeout: 2000,
  });
  if (!result.error) return true;
  if ((result.error as NodeJS.ErrnoException).code === 'ENOENT') return false;
  return true;
}

function toResolvedServer(id: string, priority = 0): ResolvedServer {
  const server = BUILTIN_SERVERS[id];
  const primaryExtension = server.extensions[0] ?? '';
  return {
    id,
    language: getLanguageId(primaryExtension),
    command: [...server.command],
    extensions: [...server.extensions],
    priority,
    env: server.env,
    initialization: server.initialization,
  };
}

export function findServerForExtension(extension: string): ServerLookupResult {
  const ext = extension.toLowerCase();
  const candidates = Object.entries(BUILTIN_SERVERS).filter(([, server]) => server.extensions.includes(ext));

  for (let i = 0; i < candidates.length; i += 1) {
    const [id, server] = candidates[i];
    if (isCommandInstalled(server.command)) {
      return { status: 'found', server: toResolvedServer(id, candidates.length - i) };
    }
  }

  if (candidates.length > 0) {
    const [id, server] = candidates[0];
    return {
      status: 'not_installed',
      server: { id, command: [...server.command], extensions: [...server.extensions] },
      installHint: LSP_INSTALL_HINTS[id] ?? `Install '${server.command[0]}' and ensure it is in your PATH`,
    };
  }

  return {
    status: 'not_configured',
    extension: ext,
    availableServers: Object.keys(BUILTIN_SERVERS),
  };
}

export function resolveServerForFile(filePath: string): ResolvedServer | null {
  const result = findServerForExtension(extname(filePath));
  return result.status === 'found' ? result.server : null;
}

export function getAllServers(): Array<{
  id: string;
  installed: boolean;
  extensions: string[];
  disabled: boolean;
  source: string;
  priority: number;
}> {
  return Object.entries(BUILTIN_SERVERS).map(([id, server]) => ({
    id,
    installed: isCommandInstalled(server.command),
    extensions: [...server.extensions],
    disabled: false,
    source: 'builtin',
    priority: 0,
  }));
}
