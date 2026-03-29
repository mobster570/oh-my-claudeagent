import { getBasePrompt } from './sisyphus-junior.mjs';
import { DEEP_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.deep ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: deep
description: "Goal-oriented autonomous problem-solving, thorough research before action"
---
<!-- agent-routing name:sisyphus-junior category:deep -->

${basePrompt}

${DEEP_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
