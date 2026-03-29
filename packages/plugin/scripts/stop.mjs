/**
 * Stop hook - boulder continuation with exponential backoff.
 *
 * FALLBACK BRANCH: T1 spike confirmed Stop hooks don't reliably block in headless mode.
 * Strategy: attempt exit 2 for best-effort blocking + write state for session-start re-injection.
 *
 * State machine:
 * - Plan complete: exit 0 (allow stop)
 * - No active plan: exit 0 (allow stop)
 * - Incomplete plan + failure_count < 5: exit 2 (attempt block) + write continuation state
 * - Incomplete plan + failure_count >= 5: cooldown mode, exit 0 (allow stop)
 * - After cooldown expires: reset counter, resume blocking
 */
import { readFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';

import { readStdin } from './lib/stdin.mjs';
import { getPlanProgress, readBoulder, readSessionState, writeSessionState } from './lib/boulder.mjs';

const MAX_FAILURES = 5;
const COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes

const hookData = await readStdin();
const cwd = hookData?.cwd ?? process.cwd();
const sessionId = hookData?.session_id;

// Read boulder state
const boulder = await readBoulder(cwd);

// No active plan - allow stop
if (!boulder?.active_plan) {
  process.exit(0);
}

const activePlanPath = isAbsolute(boulder.active_plan)
  ? boulder.active_plan
  : resolve(cwd, boulder.active_plan);

// Check plan progress
const progress = await getPlanProgress(activePlanPath);

// Plan complete - allow stop
if (!progress || progress.isComplete) {
  process.exit(0);
}

// Plan incomplete - check session state for failure tracking
const sessionState = sessionId ? await readSessionState(cwd, sessionId) : null;
const failureCount = sessionState?.failure_count ?? 0;
const cooldownUntil = sessionState?.cooldown_until ?? 0;

// Check if in cooldown
const now = Date.now();
if (cooldownUntil > now) {
  // Still in cooldown - allow stop
  process.exit(0);
}

// Check if failure count exceeded
if (failureCount >= MAX_FAILURES) {
  // Enter cooldown mode
  const newCooldownUntil = now + COOLDOWN_MS;
  if (sessionId) {
    await writeSessionState(cwd, sessionId, {
      ...sessionState,
      failure_count: 0, // Reset counter for post-cooldown blocking phase
      cooldown_until: newCooldownUntil,
      last_failure_at: now,
    });
  }
  process.exit(0);
}

// Build continuation prompt
const remainingTasks = [];
try {
  const planContent = readFileSync(activePlanPath, 'utf-8');
  const lines = planContent.split('\n');
  for (const line of lines) {
    if (/^\s*[-*]\s*\[\s*\]/.test(line)) {
      remainingTasks.push(line.trim());
    }
  }
} catch {
  // Ignore errors reading plan
}

const continuationPrompt = `## Boulder Continuation Required

Plan: ${boulder.plan_name}
Progress: ${progress.completed}/${progress.total} tasks complete

Remaining tasks:
${remainingTasks.slice(0, 5).map(t => `- ${t}`).join('\n')}${remainingTasks.length > 5 ? `\n... and ${remainingTasks.length - 5} more` : ''}

Continue working on the plan. Do not stop until all tasks are complete.`;

// Write continuation state for session-start re-injection (FALLBACK BRANCH)
if (sessionId) {
  await writeSessionState(cwd, sessionId, {
    ...sessionState,
    failure_count: failureCount + 1,
    last_failure_at: now,
    continuation_prompt: continuationPrompt,
    plan_name: boulder.plan_name,
    plan_progress: `${progress.completed}/${progress.total}`,
  });
}

// Attempt to block (best-effort - may not work in headless mode)
process.stderr.write(`[oh-my-claudeagent] ${continuationPrompt}\n`);
process.exit(2);
