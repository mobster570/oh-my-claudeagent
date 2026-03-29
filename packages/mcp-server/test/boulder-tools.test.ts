import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { boulderReadSchema } from '../src/tools/boulder/boulder-read.js';
import { boulderWriteSchema } from '../src/tools/boulder/boulder-write.js';
import { boulderClearSchema } from '../src/tools/boulder/boulder-clear.js';
import { planProgressSchema } from '../src/tools/boulder/plan-progress.js';
import { planListSchema } from '../src/tools/boulder/plan-list.js';
import { notepadReadSchema } from '../src/tools/notepad/notepad-read.js';
import { notepadWriteSchema } from '../src/tools/notepad/notepad-write.js';
import { boulderRead } from '../src/tools/boulder/boulder-read.js';
import { boulderWrite } from '../src/tools/boulder/boulder-write.js';
import { boulderClear } from '../src/tools/boulder/boulder-clear.js';
import { planList } from '../src/tools/boulder/plan-list.js';
import { notepadRead } from '../src/tools/notepad/notepad-read.js';
import { notepadWrite } from '../src/tools/notepad/notepad-write.js';

describe('Boulder Tool Schemas', () => {
  it('#then boulder-read schema validates empty input', () => {
    const result = boulderReadSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('#then boulder-write schema validates state input', () => {
    const result = boulderWriteSchema.safeParse({
      state: {
        active_plan: '.sisyphus/plans/test.md',
        plan_name: 'test',
        started_at: new Date().toISOString(),
        session_ids: [],
      },
    });
    expect(result.success).toBe(true);
  });

  it('#then boulder-write schema rejects missing required fields', () => {
    const result = boulderWriteSchema.safeParse({
      state: {
        active_plan: '.sisyphus/plans/test.md',
      },
    });
    expect(result.success).toBe(false);
  });

  it('#then boulder-clear schema validates empty input', () => {
    const result = boulderClearSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('#then plan-progress schema validates planPath', () => {
    const result = planProgressSchema.safeParse({
      planPath: '.sisyphus/plans/test.md',
    });
    expect(result.success).toBe(true);
  });

  it('#then plan-progress schema rejects missing planPath', () => {
    const result = planProgressSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it('#then plan-list schema validates empty input', () => {
    const result = planListSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('#then notepad-read schema validates planName and filename', () => {
    const result = notepadReadSchema.safeParse({
      planName: 'my-plan',
      filename: 'notes.md',
    });
    expect(result.success).toBe(true);
  });

  it('#then notepad-write schema validates all required fields', () => {
    const result = notepadWriteSchema.safeParse({
      planName: 'my-plan',
      filename: 'notes.md',
      content: 'some content',
    });
    expect(result.success).toBe(true);
  });

  it('#then notepad-write schema rejects missing content', () => {
    const result = notepadWriteSchema.safeParse({
      planName: 'my-plan',
      filename: 'notes.md',
    });
    expect(result.success).toBe(false);
  });
});

describe('Boulder Tool Runtime', () => {
  let tmpDir: string;
  let origCwd: string;

  beforeEach(() => {
    tmpDir = resolve(tmpdir(), `boulder-test-${Date.now()}`);
    mkdirSync(tmpDir, { recursive: true });
    origCwd = process.cwd();
    process.chdir(tmpDir);
  });

  afterEach(() => {
    process.chdir(origCwd);
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('#then boulder-read returns null when no state file', async () => {
    const result = await boulderRead({});
    expect(JSON.parse(result)).toBe(null);
  });

  it('#then boulder-write creates state and boulder-read retrieves it', async () => {
    const state = {
      active_plan: '.sisyphus/plans/test.md',
      plan_name: 'test',
      started_at: '2026-01-01T00:00:00.000Z',
      session_ids: ['abc123'],
    };
    await boulderWrite({ state });
    const readResult = await boulderRead({});
    const parsed = JSON.parse(readResult);
    expect(parsed.plan_name).toBe('test');
    expect(parsed.session_ids).toEqual(['abc123']);
  });

  it('#then boulder-clear removes state file', async () => {
    const state = {
      active_plan: '.sisyphus/plans/test.md',
      plan_name: 'test',
      started_at: '2026-01-01T00:00:00.000Z',
      session_ids: [],
    };
    await boulderWrite({ state });
    await boulderClear({});
    const result = await boulderRead({});
    expect(JSON.parse(result)).toBe(null);
  });

  it('#then plan-list returns empty array when no plans dir', async () => {
    const result = await planList({});
    expect(JSON.parse(result)).toEqual([]);
  });

  it('#then plan-list returns plan filenames', async () => {
    const plansDir = resolve(tmpDir, '.sisyphus', 'plans');
    mkdirSync(plansDir, { recursive: true });
    writeFileSync(resolve(plansDir, 'plan-a.md'), '# Plan A');
    writeFileSync(resolve(plansDir, 'plan-b.md'), '# Plan B');
    writeFileSync(resolve(plansDir, 'not-a-plan.txt'), 'ignored');
    const result = await planList({});
    const files = JSON.parse(result) as string[];
    expect(files).toContain('plan-a.md');
    expect(files).toContain('plan-b.md');
    expect(files).not.toContain('not-a-plan.txt');
  });
});

describe('Notepad Path Traversal Protection', () => {
  let tmpDir: string;
  let origCwd: string;

  beforeEach(() => {
    tmpDir = resolve(tmpdir(), `notepad-test-${Date.now()}`);
    mkdirSync(tmpDir, { recursive: true });
    origCwd = process.cwd();
    process.chdir(tmpDir);
  });

  afterEach(() => {
    process.chdir(origCwd);
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('#then notepad-write and notepad-read work for valid paths', async () => {
    await notepadWrite({ planName: 'my-plan', filename: 'notes.md', content: 'hello world' });
    const result = await notepadRead({ planName: 'my-plan', filename: 'notes.md' });
    expect(result).toBe('hello world');
  });

  it('#then notepad-read returns null for nonexistent file', async () => {
    const result = await notepadRead({ planName: 'my-plan', filename: 'missing.md' });
    expect(JSON.parse(result)).toBe(null);
  });

  it('#then notepad-write strips path traversal from planName', async () => {
    await notepadWrite({ planName: '../../../etc', filename: 'passwd', content: 'evil' });
    const escapedPath = resolve(tmpDir, '..', '..', '..', 'etc', 'passwd');
    expect(existsSync(escapedPath)).toBe(false);
  });

  it('#then notepad-write strips path traversal from filename', async () => {
    await notepadWrite({ planName: 'my-plan', filename: '../../evil.txt', content: 'evil' });
    const escapedPath = resolve(tmpDir, '.sisyphus', 'notepads', '..', '..', 'evil.txt');
    expect(existsSync(escapedPath)).toBe(false);
  });

  it('#then notepad-write schema accepts path traversal input (runtime rejects)', () => {
    const result = notepadWriteSchema.safeParse({
      planName: '../../../etc',
      filename: 'passwd',
      content: 'evil',
    });
    expect(result.success).toBe(true);
  });
});
