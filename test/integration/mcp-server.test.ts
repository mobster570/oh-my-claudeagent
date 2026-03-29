import { describe, it, expect, afterAll } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const MCP_SERVER_PATH = resolve(THIS_DIR, '../../packages/mcp-server/dist/index.cjs');

function sendMessage(proc: ChildProcess, message: object): void {
  proc.stdin!.write(`${JSON.stringify(message)}\n`);
}

function readMessage(proc: ChildProcess): Promise<object> {
  return new Promise((resolvePromise, reject) => {
    let buffer = '';
    const handler = (data: Buffer) => {
      buffer += data.toString();
      const newlineIndex = buffer.indexOf('\n');
      if (newlineIndex === -1) return;
      const line = buffer.slice(0, newlineIndex).trim();
      buffer = buffer.slice(newlineIndex + 1);
      if (line.length > 0) {
        proc.stdout!.removeListener('data', handler);
        try {
          resolvePromise(JSON.parse(line));
        } catch (e) {
          reject(e);
        }
      }
    };
    proc.stdout!.on('data', handler);
    setTimeout(() => reject(new Error('Timeout')), 10000);
  });
}

describe('MCP Server Integration', () => {
  let proc: ChildProcess;

  it('#then lists all 15 tools after handshake', async () => {
    proc = spawn('node', [MCP_SERVER_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });

    sendMessage(proc, {
      jsonrpc: '2.0', id: 1, method: 'initialize',
      params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '0.1.0' } },
    });

    await readMessage(proc);
    sendMessage(proc, { jsonrpc: '2.0', method: 'notifications/initialized' });
    sendMessage(proc, { jsonrpc: '2.0', id: 2, method: 'tools/list' });

    const response = await readMessage(proc) as {
      result?: { tools?: Array<{ name: string }> };
    };
    expect(response.result?.tools).toHaveLength(15);

    const toolNames = (response.result?.tools ?? []).map((t) => t.name);
    expect(toolNames).toContain('lsp_goto_definition');
    expect(toolNames).toContain('ast_grep_search');
    expect(toolNames).toContain('boulder_read');
    expect(toolNames).toContain('notepad_write');
  }, 15000);

  afterAll(() => { proc?.kill(); });
});
