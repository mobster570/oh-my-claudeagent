import { readFileSync, existsSync } from 'node:fs';
import type { PlanProgress } from './types.js';

export function getPlanProgress(planPath: string): PlanProgress | null {
  if (!existsSync(planPath)) {
    return null;
  }
  try {
    const content = readFileSync(planPath, 'utf-8');
    const lines = content.split('\n');
    let total = 0;
    let completed = 0;
    for (const line of lines) {
      if (/^\s*[-*]\s*\[\s*\]/.test(line)) {
        total++;
      } else if (/^\s*[-*]\s*\[[xX]\]/.test(line)) {
        total++;
        completed++;
      }
    }
    return {
      total,
      completed,
      isComplete: total === 0 || completed === total,
    };
  } catch {
    return null;
  }
}
