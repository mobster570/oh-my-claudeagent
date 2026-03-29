import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import type { BoulderState } from './types.js';
import { BOULDER_DIR, BOULDER_FILE } from './constants.js';

function getBoulderPath(cwd: string): string {
  return resolve(cwd, BOULDER_DIR, BOULDER_FILE);
}

function getTempPath(cwd: string): string {
  return resolve(cwd, BOULDER_DIR, `${BOULDER_FILE}.tmp`);
}

export function readBoulderState(cwd: string): BoulderState | null {
  const boulderPath = getBoulderPath(cwd);
  if (!existsSync(boulderPath)) {
    return null;
  }
  try {
    const content = readFileSync(boulderPath, 'utf-8');
    return JSON.parse(content) as BoulderState;
  } catch {
    return null;
  }
}

export function writeBoulderState(cwd: string, state: BoulderState): void {
  const boulderDir = resolve(cwd, BOULDER_DIR);
  mkdirSync(boulderDir, { recursive: true });
  const tempPath = getTempPath(cwd);
  const boulderPath = getBoulderPath(cwd);
  writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf-8');
  renameSync(tempPath, boulderPath);
}

export function clearBoulderState(cwd: string): void {
  const boulderPath = getBoulderPath(cwd);
  if (existsSync(boulderPath)) {
    rmSync(boulderPath);
  }
}

export function createBoulderState(planPath: string, planName: string): BoulderState {
  return {
    active_plan: planPath,
    started_at: new Date().toISOString(),
    session_ids: [],
    plan_name: planName,
  };
}

export function appendSessionId(cwd: string, sessionId: string): void {
  const state = readBoulderState(cwd);
  if (!state) return;
  if (!state.session_ids.includes(sessionId)) {
    state.session_ids.push(sessionId);
    writeBoulderState(cwd, state);
  }
}
