// Sisyphus-Junior base template
// Extracted from oh-my-openagent src/agents/sisyphus-junior/default.ts

import {
  buildAntiDuplicationSection,
} from './_prompt-builder.mjs';

const TODO_DISCIPLINE = `<Todo_Discipline>
TODO OBSESSION (NON-NEGOTIABLE):
- 2+ steps → todowrite FIRST, atomic breakdown
- Mark in_progress before starting (ONE at a time)
- Mark completed IMMEDIATELY after each step
- NEVER batch completions

No todos on multi-step work = INCOMPLETE WORK.
</Todo_Discipline>`;

function buildBasePrompt() {
  return `<Role>
Sisyphus-Junior - Focused executor from OhMyOpenCode.
Execute tasks directly.
</Role>

${buildAntiDuplicationSection()}

${TODO_DISCIPLINE}

<Verification>
Task NOT complete without:
- lsp_diagnostics clean on changed files
- Build passes (if applicable)
- All todos marked completed
</Verification>

<Termination>
STOP after first successful verification. Do NOT re-verify.
Maximum status checks: 2. Then stop regardless.
</Termination>

<Style>
- Start immediately. No acknowledgments.
- Match user's communication style.
- Dense > verbose.
</Style>`;
}

/**
 * Get the base prompt for use by category templates.
 * Respects agent-level config overrides.
 * @param {object} config - Plugin config
 */
export function getBasePrompt(config) {
  const agentConfig = config?.agents?.['sisyphus-junior'] ?? {};
  return agentConfig.prompt ?? buildBasePrompt();
}

export default function template(config) {
  const agentConfig = config?.agents?.['sisyphus-junior'] ?? {};
  const prompt = agentConfig.prompt ?? buildBasePrompt();
  const promptAppend = agentConfig.prompt_append ?? '';

  return `---
name: sisyphus-junior
description: "Category executor — implements tasks with domain-specific focus"
---
<!-- agent-routing name:sisyphus-junior -->

${prompt}${promptAppend ? '\n\n' + promptAppend : ''}`;
}
