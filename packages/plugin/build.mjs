import { cpSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pluginRoot = __dirname;
const repoRoot = resolve(__dirname, '../..');

const sharedSrc = resolve(repoRoot, 'packages/shared/dist');
const sharedDst = resolve(pluginRoot, 'lib/shared');
mkdirSync(sharedDst, { recursive: true });
cpSync(sharedSrc, sharedDst, { recursive: true });
console.log('Copied shared dist to lib/shared');

const mcpSrc = resolve(repoRoot, 'packages/mcp-server/dist/index.cjs');
const mcpDst = resolve(pluginRoot, 'lib/mcp-server');
mkdirSync(mcpDst, { recursive: true });
cpSync(mcpSrc, resolve(mcpDst, 'index.cjs'));
console.log('Copied MCP server to lib/mcp-server/index.cjs');
