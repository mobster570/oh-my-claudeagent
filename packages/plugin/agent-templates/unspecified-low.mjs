import { getBasePrompt } from './sisyphus-junior.mjs';
import { UNSPECIFIED_LOW_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.['unspecified-low'] ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: unspecified-low
description: "Tasks that do not fit other categories, low effort required"
---
<!-- agent-routing name:sisyphus-junior category:unspecified-low -->

${basePrompt}

${UNSPECIFIED_LOW_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
