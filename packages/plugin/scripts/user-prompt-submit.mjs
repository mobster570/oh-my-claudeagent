/**
 * UserPromptSubmit hook — keyword detection and skill suggestion.
 *
 * Consolidates: keyword-detector, auto-slash-command, category-skill-reminder
 *
 * NEVER blocks (always exit 0).
 */
import { readStdin } from './lib/stdin.mjs';
import { loadPluginConfig } from './lib/config.mjs';
import { allow } from './lib/output.mjs';

const hookData = await readStdin();
if (!hookData) {
  process.exit(0);
}

const cwd = hookData?.cwd ?? process.cwd();

// Load config and check if disabled
const config = await loadPluginConfig(cwd);
if (config.disabled_hooks?.includes('user-prompt-submit')) {
  process.exit(0);
}

// Extract prompt text from hook data
// Claude Code sends prompt in prompt field (top-level) or tool_input.prompt
const prompt = hookData?.tool_input?.prompt ?? hookData?.prompt ?? '';

// Skip system-generated prompts to prevent infinite loops
const SYSTEM_MARKERS = ['[SYSTEM DIRECTIVE]', '[SYSTEM]', '<system>', '<!-- system'];
const isSystemPrompt = SYSTEM_MARKERS.some((marker) => prompt.includes(marker));

if (isSystemPrompt || !prompt) {
  process.exit(0);
}

// Keyword detection patterns (ported from oh-my-openagent keyword-detector)
const KEYWORD_PATTERNS = [
  {
    pattern: /\b(ultrawork|ulw)\b/i,
    skill: 'ultrawork',
    message:
      'Detected "ultrawork" keyword. Load the ultrawork skill for maximum effort mode.',
  },
  {
    pattern:
      /\b(search|find|locate|lookup|look\s*up|explore|discover|scan|grep|query|browse|detect|trace|seek|track|pinpoint|hunt)\b|where\s+is|show\s+me|list\s+all/i,
    skill: 'search',
    message:
      'Detected search keyword. Load the search skill for comprehensive search mode.',
  },
  {
    pattern:
      /\b(analyze|analyse|investigate|examine|research|study|deep[\s-]?dive|inspect|audit|evaluate|assess|review|diagnose|scrutinize|dissect|debug|comprehend|interpret|breakdown|understand)\b|why\s+is|how\s+does|how\s+to/i,
    skill: 'analyze',
    message:
      'Detected analysis keyword. Load the analyze skill for deep analysis mode.',
  },
];

// Check for keyword matches — only suggest the first match per prompt
for (const { pattern, skill, message } of KEYWORD_PATTERNS) {
  if (pattern.test(prompt)) {
    allow(
      `## Skill Suggestion\n${message}\n\nTo load: \`/oh-my-claudeagent:${skill}\``,
    );
    break; // allow() exits, but break for clarity
  }
}

process.exit(0);
