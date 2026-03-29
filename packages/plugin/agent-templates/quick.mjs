import { getBasePrompt } from './sisyphus-junior.mjs';
import { QUICK_CATEGORY_PROMPT_APPEND } from './_category-prompts.mjs';

export default function template(config) {
  const basePrompt = getBasePrompt(config);
  const categoryConfig = config?.categories?.quick ?? {};
  const categoryAppend = categoryConfig.prompt_append ?? '';

  return `---
name: quick
description: "Trivial tasks: single-file changes, typo fixes, simple modifications"
---
<!-- agent-routing name:sisyphus-junior category:quick -->

${basePrompt}

${QUICK_CATEGORY_PROMPT_APPEND}${categoryAppend ? '\n\n' + categoryAppend : ''}`;
}
