import { getBasePrompt } from './sisyphus-junior.mjs';
import { UNSPECIFIED_HIGH_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.['unspecified-high'] ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: unspecified-high
description: "Tasks that do not fit other categories, high effort required"
---
<!-- agent-routing name:sisyphus-junior category:unspecified-high -->

${basePrompt}

${UNSPECIFIED_HIGH_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
