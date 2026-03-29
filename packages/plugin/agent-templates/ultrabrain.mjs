import { getBasePrompt } from './sisyphus-junior.mjs';
import { ULTRABRAIN_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.ultrabrain ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: ultrabrain
description: "Deep logical reasoning, complex architecture, hard logic-heavy tasks"
---
<!-- agent-routing name:sisyphus-junior category:ultrabrain -->

${basePrompt}

${ULTRABRAIN_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
