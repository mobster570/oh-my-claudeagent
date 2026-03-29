import { getBasePrompt } from './sisyphus-junior.mjs';
import { VISUAL_ENGINEERING_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.['visual-engineering'] ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: visual-engineering
description: "Frontend, UI/UX, design, styling, animation specialist"
---
<!-- agent-routing name:sisyphus-junior category:visual-engineering -->

${basePrompt}

${VISUAL_ENGINEERING_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
