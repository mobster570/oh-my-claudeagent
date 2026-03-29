import { describe, it, expect } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve, dirname } from 'node:path';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const THIS_DIR = dirname(fileURLToPath(import.meta.url));
const RENDER_SCRIPT = resolve(THIS_DIR, '../../packages/plugin/agent-templates/_render.mjs');
const AGENTS_DIR = resolve(THIS_DIR, '../../packages/plugin/agents');

describe('Agent Generation Integration', () => {
  it('#then renders all 20 agents without errors', async () => {
    const { stdout } = await execFileAsync('node', [RENDER_SCRIPT, '--all'], {
      timeout: 30000,
    });
    expect(stdout).toContain('Done: 20 rendered, 0 failed');
  }, 30000);

  it('#then all 20 agent .md files exist', () => {
    const expectedAgents = [
      'sisyphus', 'hephaestus', 'oracle', 'librarian', 'explore',
      'multimodal-looker', 'metis', 'momus', 'atlas', 'prometheus', 'sisyphus-junior',
      'visual-engineering', 'ultrabrain', 'deep', 'artistry',
      'quick', 'unspecified-low', 'unspecified-high', 'writing',
      'test-agent',
    ];

    for (const agent of expectedAgents) {
      const agentPath = resolve(AGENTS_DIR, `${agent}.md`);
      expect(existsSync(agentPath), `${agent}.md should exist`).toBe(true);
    }
  });

  it('#then all agents have proxy routing tags', () => {
    const agentFiles = readdirSync(AGENTS_DIR).filter((f) => f.endsWith('.md'));
    for (const file of agentFiles) {
      const content = readFileSync(resolve(AGENTS_DIR, file), 'utf-8');
      expect(content, `${file} should have routing tag`).toContain('agent-routing');
    }
  });

  it('#then no agent has AGENTS.md references', () => {
    const agentFiles = readdirSync(AGENTS_DIR).filter((f) => f.endsWith('.md'));
    for (const file of agentFiles) {
      const content = readFileSync(resolve(AGENTS_DIR, file), 'utf-8');
      expect(content, `${file} should not reference AGENTS.md`).not.toContain('AGENTS.md');
    }
  });
});
