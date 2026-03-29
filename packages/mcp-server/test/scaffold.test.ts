import { afterAll, describe, expect, it } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MCP_SERVER_PATH = resolve(__dirname, '../dist/index.cjs');

function sendMessage(proc: ChildProcess, message: object): void {
  proc.stdin?.write(`${JSON.stringify(message)}\n`);
}

function readMessage(proc: ChildProcess): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const timeout = setTimeout(() => {
      proc.stdout?.off('data', handler);
      reject(new Error('Timeout waiting for MCP response'));
    }, 5000);

    const handler = (chunk: Buffer) => {
      buffer += chunk.toString('utf8');

      const newlineIndex = buffer.indexOf('\n');
      if (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex).replace(/\r$/, '');
        buffer = buffer.slice(newlineIndex + 1);
        proc.stdout?.off('data', handler);
        clearTimeout(timeout);
        try {
          resolve(JSON.parse(line) as Record<string, unknown>);
        } catch (error) {
          reject(error);
        }
      }
    };

    proc.stdout?.on('data', handler);
  });
}

describe('MCP server scaffold', () => {
  let proc: ChildProcess | undefined;

  afterAll(() => {
    proc?.kill();
  });

  it('lists 15 tools after handshake', async () => {
    proc = spawn('node', [MCP_SERVER_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });

    sendMessage(proc, {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'test', version: '0.1.0' },
      },
    });

    const initResponse = await readMessage(proc);
    expect(initResponse.result).toBeDefined();

    sendMessage(proc, {
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    });

    sendMessage(proc, {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
    });

    const toolsResponse = await readMessage(proc);
    const result = toolsResponse.result as { tools?: Array<{ name: string }> };

    expect(result.tools).toHaveLength(15);
    expect(result.tools?.map((tool) => tool.name)).toEqual(
      expect.arrayContaining([
        'lsp_goto_definition',
        'ast_grep_search',
        'boulder_read',
        'notepad_write',
      ]),
    );
  });
});
