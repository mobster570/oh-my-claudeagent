/**
 * SessionStart hook — injects boulder context and agent info.
 *
 * Consolidates: non-interactive-env, task-resume-info, primary agent injection
 */
import { readStdin } from './lib/stdin.mjs';
import { loadPluginConfig } from './lib/config.mjs';
import { readBoulder, getPlanProgress } from './lib/boulder.mjs';
import { allow } from './lib/output.mjs';

const hookData = await readStdin();
const cwd = hookData?.cwd ?? process.cwd();

// Detect CI environment
const isCI = !!(
  process.env.CI ||
  process.env.GITHUB_ACTIONS ||
  process.env.CONTINUOUS_INTEGRATION
);

// Load config
const config = await loadPluginConfig(cwd);

// Check if this hook is disabled
if (config.disabled_hooks?.includes('session-start')) {
  process.exit(0);
}

// Read boulder state
const boulder = await readBoulder(cwd);

const contextParts = [];

if (isCI) {
  contextParts.push(
    '## Non-Interactive Environment\nYou are running in a CI/automated environment. Do not ask for user input. Complete tasks autonomously.',
  );
}

if (boulder?.active_plan) {
  const progress = await getPlanProgress(boulder.active_plan);
  if (progress && !progress.isComplete) {
    contextParts.push(
      `## Active Work Session\nPlan: ${boulder.plan_name}\nProgress: ${progress.completed}/${progress.total} tasks complete\nContinue working on the plan at: ${boulder.active_plan}`,
    );
  }
}

if (contextParts.length > 0) {
  allow(contextParts.join('\n\n'));
} else {
  process.exit(0);
}
