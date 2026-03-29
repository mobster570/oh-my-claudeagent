import { getBasePrompt } from './sisyphus-junior.mjs';
import { ARTISTRY_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.artistry ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: artistry
description: "Complex problem-solving with unconventional, creative approaches beyond standard patterns"
---
<!-- agent-routing name:sisyphus-junior category:artistry -->

${basePrompt}

${ARTISTRY_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
