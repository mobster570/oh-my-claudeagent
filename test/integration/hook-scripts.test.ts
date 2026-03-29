import { describe, it, expect } from 'vitest';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const SCRIPTS_DIR = resolve(THIS_DIR, '../../packages/plugin/scripts');

function runHook(scriptName: string, stdin: string): Promise<{ stdout: string; stderr: string; code: number }> {
  return new Promise((resolvePromise) => {
    const proc = spawn('node', [resolve(SCRIPTS_DIR, scriptName)], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (d: Buffer) => {
      stdout += d;
    });
    proc.stderr.on('data', (d: Buffer) => {
      stderr += d;
    });
    proc.stdin.write(stdin);
    proc.stdin.end();
    proc.on('close', (code: number | null) => resolvePromise({ stdout, stderr, code: code ?? 0 }));
    setTimeout(() => {
      proc.kill();
      resolvePromise({ stdout, stderr, code: -1 });
    }, 10000);
  });
}

describe('Hook Scripts Integration', () => {
  it('#then session-start exits 0 with minimal input', async () => {
    const result = await runHook('session-start.mjs', '{"session_id":"test","hook_event_name":"SessionStart"}');
    expect(result.code).toBe(0);
  });

  it('#then user-prompt-submit detects ultrawork keyword', async () => {
    const result = await runHook('user-prompt-submit.mjs',
      '{"session_id":"test","hook_event_name":"UserPromptSubmit","tool_input":{"prompt":"ultrawork fix bugs"}}');
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('ultrawork');
  });

  it('#then pre-tool-use warns on cat command', async () => {
    const result = await runHook('pre-tool-use.mjs',
      '{"session_id":"test","hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"cat /tmp/file.ts"}}');
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('Read tool');
  });

  it('#then post-tool-use-failure provides edit recovery guidance', async () => {
    const result = await runHook('post-tool-use-failure.mjs',
      '{"session_id":"test","hook_event_name":"PostToolUseFailure","tool_name":"Edit","error":"oldString not found in content"}');
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('Read the file first');
  });
});
