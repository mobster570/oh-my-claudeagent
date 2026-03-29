/**
 * PreCompact hook — preserves state before context compaction.
 *
 * Consolidates: compaction-context-injector, compaction-todo-preserver
 */
import { readStdin } from './lib/stdin.mjs';
import { loadPluginConfig } from './lib/config.mjs';
import { readBoulder, getPlanProgress } from './lib/boulder.mjs';
import { allow } from './lib/output.mjs';

const hookData = await readStdin();
const cwd = hookData?.cwd ?? process.cwd();

// Load config
const config = await loadPluginConfig(cwd);

// Check if this hook is disabled
if (config.disabled_hooks?.includes('pre-compact')) {
  process.exit(0);
}

// Read boulder state
const boulder = await readBoulder(cwd);

const contextParts = [];

if (boulder?.active_plan) {
  const progress = await getPlanProgress(boulder.active_plan);
  contextParts.push(
    `## Boulder State (preserved through compaction)\nPlan: ${boulder.plan_name}\nProgress: ${progress?.completed ?? 0}/${progress?.total ?? 0} tasks\nActive plan: ${boulder.active_plan}`,
  );
}

if (contextParts.length > 0) {
  allow(contextParts.join('\n\n'));
} else {
  process.exit(0);
}
