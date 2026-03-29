import { dirname, extname, join, resolve } from 'node:path';
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { LSPClient } from './client.js';
import { lspManager } from './server.js';
import { findServerForExtension } from './server-resolution.js';
import type { ServerLookupResult } from './types.js';

export function isDirectoryPath(filePath: string): boolean {
  return existsSync(filePath) && statSync(filePath).isDirectory();
}

export function uriToPath(uri: string): string {
  return fileURLToPath(uri);
}

export function findWorkspaceRoot(filePath: string): string {
  let dir = resolve(filePath);
  if (!existsSync(dir) || !isDirectoryPath(dir)) {
    dir = dirname(dir);
  }

  const markers = ['.git', 'package.json', 'pyproject.toml', 'Cargo.toml', 'go.mod', 'pom.xml', 'build.gradle'];
  let prevDir = '';
  while (dir !== prevDir) {
    for (const marker of markers) {
      if (existsSync(join(dir, marker))) {
        return dir;
      }
    }
    prevDir = dir;
    dir = dirname(dir);
  }
  return dirname(resolve(filePath));
}

export function formatServerLookupError(result: Exclude<ServerLookupResult, { status: 'found' }>): string {
  if (result.status === 'not_installed') {
    const { server, installHint } = result;
    return [
      `LSP server '${server.id}' is configured but NOT INSTALLED.`,
      '',
      `Command not found: ${server.command[0]}`,
      '',
      'To install:',
      `  ${installHint}`,
      '',
      `Supported extensions: ${server.extensions.join(', ')}`,
      '',
      'After installation, the server will be available automatically.',
    ].join('\n');
  }

  return [
    `No LSP server configured for extension: ${result.extension}`,
    '',
    `Available servers: ${result.availableServers.slice(0, 10).join(', ')}${result.availableServers.length > 10 ? '...' : ''}`,
  ].join('\n');
}

export async function withLspClient<T>(filePath: string, fn: (client: LSPClient) => Promise<T>): Promise<T> {
  const absPath = resolve(filePath);
  if (isDirectoryPath(absPath)) {
    throw new Error('Directory paths are not supported by this LSP tool. Use directory diagnostics per extension.');
  }

  const result = findServerForExtension(extname(absPath));
  if (result.status !== 'found') {
    throw new Error(formatServerLookupError(result));
  }

  const root = findWorkspaceRoot(absPath);
  const client = await lspManager.getClient(root, result.server);

  try {
    return await fn(client);
  } catch (error) {
    if (error instanceof Error && error.message.includes('timeout') && lspManager.isServerInitializing(root, result.server.id)) {
      throw new Error(`LSP server is still initializing. Please retry in a few seconds. Original error: ${error.message}`);
    }
    throw error;
  } finally {
    lspManager.releaseClient(root, result.server.id);
  }
}
