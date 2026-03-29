import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import {
  createBoulderState, writeBoulderState, readBoulderState, clearBoulderState,
} from '../../packages/shared/src/boulder/storage.js';
import { getPlanProgress } from '../../packages/shared/src/boulder/plan-progress.js';

let testDir: string;

beforeEach(() => {
  testDir = resolve(tmpdir(), `integration-test-${Date.now()}`);
  mkdirSync(testDir, { recursive: true });
});

afterEach(() => {
  rmSync(testDir, { recursive: true, force: true });
});

describe('Boulder Lifecycle Integration', () => {
  it('#then full lifecycle: create -> activate -> check progress -> clear', () => {
    // Create plan
    const planPath = resolve(testDir, '.sisyphus/plans/test.md');
    mkdirSync(resolve(testDir, '.sisyphus/plans'), { recursive: true });
    writeFileSync(planPath, '- [ ] Task 1\n- [x] Task 2\n- [ ] Task 3');

    // Activate boulder
    const state = createBoulderState(planPath, 'test');
    writeBoulderState(testDir, state);

    // Check progress
    const progress = getPlanProgress(planPath);
    expect(progress?.total).toBe(3);
    expect(progress?.completed).toBe(1);
    expect(progress?.isComplete).toBe(false);

    // Read boulder
    const boulder = readBoulderState(testDir);
    expect(boulder?.plan_name).toBe('test');

    // Complete all tasks
    writeFileSync(planPath, '- [x] Task 1\n- [x] Task 2\n- [x] Task 3');
    const completedProgress = getPlanProgress(planPath);
    expect(completedProgress?.isComplete).toBe(true);

    // Clear boulder
    clearBoulderState(testDir);
    expect(readBoulderState(testDir)).toBeNull();
  });
});
