import { getBasePrompt } from './sisyphus-junior.mjs';
import { WRITING_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.writing ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: writing
description: "Documentation, prose, technical writing"
---
<!-- agent-routing name:sisyphus-junior category:writing -->

${basePrompt}

${WRITING_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
