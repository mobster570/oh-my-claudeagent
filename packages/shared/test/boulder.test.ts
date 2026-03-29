import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import {
  createBoulderState,
  writeBoulderState,
  readBoulderState,
  clearBoulderState,
  appendSessionId,
} from '../src/boulder/storage.js';
import { getPlanProgress } from '../src/boulder/plan-progress.js';
import { readSessionState, writeSessionState } from '../src/boulder/session-state.js';
import { writeFileSync } from 'node:fs';

let testDir: string;

beforeEach(() => {
  testDir = resolve(tmpdir(), `boulder-test-${Date.now()}`);
  mkdirSync(testDir, { recursive: true });
});

afterEach(() => {
  rmSync(testDir, { recursive: true, force: true });
});

describe('Boulder Storage', () => {
  describe('#given a new boulder state', () => {
    describe('#when creating and writing', () => {
      it('#then round-trips correctly', () => {
        const state = createBoulderState('.sisyphus/plans/test.md', 'test');
        writeBoulderState(testDir, state);
        const read = readBoulderState(testDir);
        expect(read).not.toBeNull();
        expect(read?.plan_name).toBe('test');
        expect(read?.active_plan).toContain('test.md');
      });

      it('#then boulder.json exists after write', () => {
        const state = createBoulderState('.sisyphus/plans/test.md', 'test');
        writeBoulderState(testDir, state);
        expect(existsSync(resolve(testDir, '.sisyphus', 'boulder.json'))).toBe(true);
      });
    });
  });

  describe('#given no boulder state', () => {
    it('#then readBoulderState returns null', () => {
      const result = readBoulderState(testDir);
      expect(result).toBeNull();
    });
  });

  describe('#given an existing boulder state', () => {
    it('#then clearBoulderState removes it', () => {
      const state = createBoulderState('.sisyphus/plans/test.md', 'test');
      writeBoulderState(testDir, state);
      clearBoulderState(testDir);
      expect(readBoulderState(testDir)).toBeNull();
    });

    it('#then appendSessionId adds to session_ids', () => {
      const state = createBoulderState('.sisyphus/plans/test.md', 'test');
      writeBoulderState(testDir, state);
      appendSessionId(testDir, 'session-abc');
      const read = readBoulderState(testDir);
      expect(read?.session_ids).toContain('session-abc');
    });
  });
});

describe('Plan Progress', () => {
  it('#then counts unchecked and checked boxes correctly', () => {
    const planPath = resolve(testDir, 'test-plan.md');
    writeFileSync(planPath, '- [ ] Task 1\n- [x] Task 2\n- [ ] Task 3\n- [X] Task 4\n- [x] Task 5');
    const progress = getPlanProgress(planPath);
    expect(progress).not.toBeNull();
    expect(progress!.total).toBe(5);
    expect(progress!.completed).toBe(3);
    expect(progress!.isComplete).toBe(false);
  });

  it('#then isComplete is true when all checked', () => {
    const planPath = resolve(testDir, 'test-plan.md');
    writeFileSync(planPath, '- [x] Task 1\n- [x] Task 2\n- [x] Task 3');
    const progress = getPlanProgress(planPath);
    expect(progress).not.toBeNull();
    expect(progress!.total).toBe(3);
    expect(progress!.completed).toBe(3);
    expect(progress!.isComplete).toBe(true);
  });

  it('#then returns zero progress for empty plan', () => {
    const planPath = resolve(testDir, 'empty-plan.md');
    writeFileSync(planPath, '# No tasks here\nJust text.');
    const progress = getPlanProgress(planPath);
    expect(progress).not.toBeNull();
    expect(progress!.total).toBe(0);
    expect(progress!.completed).toBe(0);
    expect(progress!.isComplete).toBe(true);
  });

  it('#then returns null for non-existent plan', () => {
    const progress = getPlanProgress(resolve(testDir, 'nonexistent.md'));
    expect(progress).toBeNull();
  });
});

describe('Session State', () => {
  it('#then round-trips session state', () => {
    writeSessionState(testDir, 'session-1', { failure_count: 3, agent_type: 'explore' });
    const read = readSessionState(testDir, 'session-1');
    expect(read?.failure_count).toBe(3);
    expect(read?.agent_type).toBe('explore');
  });

  it('#then returns null for non-existent session', () => {
    const read = readSessionState(testDir, 'nonexistent');
    expect(read).toBeNull();
  });
});
