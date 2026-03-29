import { describe, it, expect } from 'vitest';
import { spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LIB_DIR = resolve(__dirname, '../scripts/lib');

function toFileUrl(p) {
  return pathToFileURL(p).href;
}

describe('stdin.mjs', () => {
  it('#then parses valid JSON from stdin', async () => {
    const stdinUrl = toFileUrl(resolve(LIB_DIR, 'stdin.mjs'));
    const proc = spawn('node', ['--input-type=module', '-e', `
import {readStdin} from '${stdinUrl}';
const d = await readStdin();
process.stdout.write(d.session_id + ' ' + d.tool_name);
`], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    proc.stdout.on('data', (d) => { stdout += d; });
    proc.stdin.write('{"session_id":"test-123","tool_name":"Write"}');
    proc.stdin.end();

    await new Promise((r) => proc.on('close', r));
    expect(stdout).toContain('test-123');
    expect(stdout).toContain('Write');
  });

  it('#then returns null for malformed JSON', async () => {
    const stdinUrl = toFileUrl(resolve(LIB_DIR, 'stdin.mjs'));
    const proc = spawn('node', ['--input-type=module', '-e', `
import {readStdin} from '${stdinUrl}';
const d = await readStdin();
process.stdout.write(d === null ? 'null' : 'parsed');
`], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let exitCode = 0;
    proc.stdout.on('data', (d) => { stdout += d; });
    proc.stdin.write('not json');
    proc.stdin.end();

    await new Promise((r) => proc.on('close', (code) => { exitCode = code; r(); }));
    expect(stdout).toBe('null');
    expect(exitCode).toBe(0);
  });

  it('#then returns null for empty stdin', async () => {
    const stdinUrl = toFileUrl(resolve(LIB_DIR, 'stdin.mjs'));
    const proc = spawn('node', ['--input-type=module', '-e', `
import {readStdin} from '${stdinUrl}';
const d = await readStdin();
process.stdout.write(d === null ? 'null' : 'parsed');
`], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    proc.stdout.on('data', (d) => { stdout += d; });
    proc.stdin.end();

    await new Promise((r) => proc.on('close', r));
    expect(stdout).toBe('null');
  });
});

describe('output.mjs', () => {
  it('#then block() exits with code 2 and writes to stderr', async () => {
    const outputUrl = toFileUrl(resolve(LIB_DIR, 'output.mjs'));
    const proc = spawn('node', ['--input-type=module', '-e', `
import {block} from '${outputUrl}';
block('forbidden');
`], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stderr = '';
    let exitCode = 0;
    proc.stderr.on('data', (d) => { stderr += d; });

    await new Promise((r) => proc.on('close', (code) => { exitCode = code; r(); }));
    expect(exitCode).toBe(2);
    expect(stderr).toContain('forbidden');
  });

  it('#then allow() exits with code 0', async () => {
    const outputUrl = toFileUrl(resolve(LIB_DIR, 'output.mjs'));
    const proc = spawn('node', ['--input-type=module', '-e', `
import {allow} from '${outputUrl}';
allow();
`], { stdio: ['pipe', 'pipe', 'pipe'] });

    let exitCode = -1;
    await new Promise((r) => proc.on('close', (code) => { exitCode = code; r(); }));
    expect(exitCode).toBe(0);
  });

  it('#then allow() with context writes JSON to stdout', async () => {
    const outputUrl = toFileUrl(resolve(LIB_DIR, 'output.mjs'));
    const proc = spawn('node', ['--input-type=module', '-e', `
import {allow} from '${outputUrl}';
allow('extra context here');
`], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let exitCode = -1;
    proc.stdout.on('data', (d) => { stdout += d; });

    await new Promise((r) => proc.on('close', (code) => { exitCode = code; r(); }));
    expect(exitCode).toBe(0);
    const parsed = JSON.parse(stdout.trim());
    expect(parsed.context).toBe('extra context here');
  });

  it('#then addContext() exits with code 0 and writes JSON to stdout', async () => {
    const outputUrl = toFileUrl(resolve(LIB_DIR, 'output.mjs'));
    const proc = spawn('node', ['--input-type=module', '-e', `
import {addContext} from '${outputUrl}';
addContext('injected text');
`], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let exitCode = -1;
    proc.stdout.on('data', (d) => { stdout += d; });

    await new Promise((r) => proc.on('close', (code) => { exitCode = code; r(); }));
    expect(exitCode).toBe(0);
    const parsed = JSON.parse(stdout.trim());
    expect(parsed.context).toBe('injected text');
  });
});
