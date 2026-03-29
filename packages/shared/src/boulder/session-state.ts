import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import type { SessionState } from './types.js';
import { STATE_DIR } from './constants.js';

function getSessionStatePath(cwd: string, sessionId: string): string {
  return resolve(cwd, STATE_DIR, `session-${sessionId}.json`);
}

export function readSessionState(cwd: string, sessionId: string): SessionState | null {
  const statePath = getSessionStatePath(cwd, sessionId);
  if (!existsSync(statePath)) {
    return null;
  }
  try {
    const content = readFileSync(statePath, 'utf-8');
    return JSON.parse(content) as SessionState;
  } catch {
    return null;
  }
}

export function writeSessionState(cwd: string, sessionId: string, state: SessionState): void {
  const stateDir = resolve(cwd, STATE_DIR);
  mkdirSync(stateDir, { recursive: true });
  const statePath = getSessionStatePath(cwd, sessionId);
  const tempPath = `${statePath}.tmp`;
  writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf-8');
  renameSync(tempPath, statePath);
}
